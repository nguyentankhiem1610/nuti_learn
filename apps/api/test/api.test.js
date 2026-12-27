import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import { createNuti } from '@nuti/shared'
import * as sampleData from '@nuti/shared/data'
import { createApiHandler } from '../src/app.js'
import { ensureIndexes } from '../src/db.js'
import { seedContent } from '../src/scripts/seed.js'

const memoryStorage = () => {
  const map = new Map()
  return {
    getItem: async (key) => map.get(key) ?? null,
    setItem: async (key, value) => void map.set(key, value),
    removeItem: async (key) => void map.delete(key),
  }
}

/** Bản mô phỏng collection MongoDB trên bộ nhớ để chạy kiểm thử tích hợp độc lập. */
function createMemoryMongoDb() {
  const store = new Map()
  const uniqueIndexes = new Map()

  const matchesFilter = (doc, filter = {}) =>
    Object.entries(filter).every(([key, condition]) => {
      if (condition && typeof condition === 'object' && !(condition instanceof Date) && !Array.isArray(condition)) {
        if ('$in' in condition) return condition.$in.includes(doc[key])
        return false
      }
      return doc[key] === condition
    })

  const checkUnique = (colName, docs, candidate, ignoreDoc = null) => {
    for (const keys of uniqueIndexes.get(colName) ?? []) {
      const conflict = docs.find(
        (existing) => existing !== ignoreDoc && keys.every((field) => existing[field] === candidate[field]),
      )
      if (conflict) {
        const err = new Error(`E11000 duplicate key error collection: ${colName}`)
        err.code = 11000
        throw err
      }
    }
  }

  const getDocs = (name) => {
    if (!store.has(name)) store.set(name, [])
    return store.get(name)
  }

  return {
    async command() {
      return { ok: 1 }
    },
    collection(name) {
      return {
        async createIndexes(specs) {
          const list = uniqueIndexes.get(name) ?? []
          for (const spec of specs) {
            if (spec.unique) list.push(Object.keys(spec.key))
          }
          uniqueIndexes.set(name, list)
        },
        find(filter = {}) {
          let sortSpec = null
          const api = {
            sort(spec) {
              sortSpec = spec
              return api
            },
            async toArray() {
              const matched = getDocs(name).filter((doc) => matchesFilter(doc, filter)).map((doc) => ({ ...doc }))
              if (sortSpec) {
                const entries = Object.entries(sortSpec)
                matched.sort((a, b) => {
                  for (const [field, dir] of entries) {
                    if (a[field] === b[field]) continue
                    return (a[field] < b[field] ? -1 : 1) * dir
                  }
                  return 0
                })
              }
              return matched
            },
          }
          return api
        },
        async findOne(filter = {}) {
          const hit = getDocs(name).find((doc) => matchesFilter(doc, filter))
          return hit ? { ...hit } : null
        },
        async insertOne(doc) {
          const docs = getDocs(name)
          const copy = { _id: `oid-${docs.length + 1}`, ...doc }
          checkUnique(name, docs, copy)
          docs.push(copy)
          return { insertedId: copy._id }
        },
        async updateOne(filter, update, options = {}) {
          const docs = getDocs(name)
          const hit = docs.find((doc) => matchesFilter(doc, filter))
          if (hit) {
            if (update.$set) {
              const next = { ...hit, ...update.$set }
              checkUnique(name, docs, next, hit)
              Object.assign(hit, update.$set)
            }
            return { matchedCount: 1, modifiedCount: update.$set ? 1 : 0 }
          }
          if (options.upsert) {
            const base = { _id: `oid-${docs.length + 1}`, ...filter, ...update.$setOnInsert, ...update.$set }
            checkUnique(name, docs, base)
            docs.push(base)
            return { matchedCount: 0, upsertedCount: 1 }
          }
          return { matchedCount: 0, modifiedCount: 0 }
        },
        async updateMany(filter, update) {
          const docs = getDocs(name)
          let count = 0
          for (const doc of docs) {
            if (matchesFilter(doc, filter) && update.$set) {
              Object.assign(doc, update.$set)
              count += 1
            }
          }
          return { modifiedCount: count }
        },
        async replaceOne(filter, replacement, options = {}) {
          const docs = getDocs(name)
          const idx = docs.findIndex((doc) => matchesFilter(doc, filter))
          if (idx >= 0) {
            const next = { _id: docs[idx]._id, ...replacement }
            checkUnique(name, docs, next, docs[idx])
            docs[idx] = next
            return { matchedCount: 1, modifiedCount: 1 }
          }
          if (options.upsert) {
            const next = { _id: `oid-${docs.length + 1}`, ...replacement }
            checkUnique(name, docs, next)
            docs.push(next)
            return { matchedCount: 0, upsertedCount: 1 }
          }
          return { matchedCount: 0, modifiedCount: 0 }
        },
        async deleteOne(filter) {
          const docs = getDocs(name)
          const idx = docs.findIndex((doc) => matchesFilter(doc, filter))
          if (idx >= 0) {
            docs.splice(idx, 1)
            return { deletedCount: 1 }
          }
          return { deletedCount: 0 }
        },
        async deleteMany(filter) {
          const docs = getDocs(name)
          const before = docs.length
          const kept = docs.filter((doc) => !matchesFilter(doc, filter))
          store.set(name, kept)
          return { deletedCount: before - kept.length }
        },
      }
    },
  }
}

async function startTestServer() {
  const db = createMemoryMongoDb()
  await ensureIndexes(db)
  await seedContent(db)
  const resetLinks = []

  const handler = createApiHandler({
    db,
    jwtSecret: 'test-jwt-secret-with-at-least-32-characters-long',
    adminEmail: 'boss@nuti.test',
    webOrigin: 'http://localhost:5173',
    onResetLink: (info) => resetLinks.push(info),
  })

  const server = createServer(handler)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  return {
    db,
    apiUrl: `http://127.0.0.1:${port}`,
    resetLinks,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

test('luồng đầu-cuối MongoDB API: đăng ký, tách dữ liệu người học, phân quyền admin và đặt lại mật khẩu', async (t) => {
  const env = await startTestServer()
  t.after(() => env.close())

  // Kiểm tra endpoint health
  const health = await fetch(`${env.apiUrl}/api/health`).then((res) => res.json())
  assert.deepEqual(health, { ok: true, database: 'mongodb' })

  // Chạy seed lần 2 vẫn idempotent, không tạo bản ghi trùng
  await seedContent(env.db)

  // 1. Học viên 1 đăng ký, chỉ đọc được nội dung đã xuất bản và tách biệt dữ liệu học
  const learner1 = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  assert.equal(learner1.mode, 'mongodb')
  await learner1.auth.init()
  await learner1.auth.signUp({ name: 'Minh Anh', email: 'minhanh@nuti.test', password: 'Password123' })
  assert.equal(learner1.auth.getSnapshot().user.role, 'learner')

  await Promise.all([
    learner1.collections.folders.load(),
    learner1.collections.words.load(),
    learner1.collections.courses.load(),
  ])
  assert.equal(learner1.collections.folders.getSnapshot().items.length, 1)
  assert.ok(learner1.collections.words.getSnapshot().items.every((word) => word.status === 'published'))
  assert.ok(learner1.collections.courses.getSnapshot().items.every((course) => course.status === 'published'))

  // Học viên không thể sửa nội dung hệ thống
  await assert.rejects(
    () => learner1.collections.courses.create({ title: 'Khóa lậu', status: 'published' }),
    /không có quyền/,
  )

  // Học viên 1 lưu từ vựng, hoàn thành bài học và lưu cài đặt (id cố định "settings" và "progress-...")
  const firstWord = learner1.collections.words.getSnapshot().items[0]
  await learner1.study.saveWord(firstWord)
  await learner1.collections.lessons.load()
  const firstLesson = learner1.collections.lessons.getSnapshot().items[0]
  assert.equal(await learner1.study.completeLesson(firstLesson), true)
  await learner1.collections.settings.save('settings', { dailyMinutes: 45, level: 'B1' })

  // 2. Học viên 2 hoàn thành cùng bài học và lưu cùng id "settings" không đè dữ liệu Học viên 1
  const learner2 = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  await learner2.auth.init()
  await learner2.auth.signUp({ name: 'Gia Huy', email: 'giahuy@nuti.test', password: 'Password123' })
  assert.equal(await learner2.study.completeLesson(firstLesson), true)
  await learner2.collections.settings.save('settings', { dailyMinutes: 15, level: 'A2' })
  await learner2.collections.vocabulary.load()
  assert.equal(learner2.collections.vocabulary.getSnapshot().items.length, 0)

  await learner1.collections.settings.reset()
  await learner1.collections.settings.load()
  assert.equal(learner1.collections.settings.getSnapshot().items[0].dailyMinutes, 45)

  // Kiểm tra dịch thuật qua API
  const translated = await learner1.translate({ text: 'I am grateful for your support.', from: 'en', to: 'vi' })
  assert.equal(translated.result, 'Tôi biết ơn sự hỗ trợ của bạn.')

  // Xóa dữ liệu học giữ nguyên settings
  await learner1.clearLearningData()
  assert.equal(learner1.collections.vocabulary.getSnapshot().items.length, 0)
  assert.equal(learner1.collections.settings.getSnapshot().items[0].dailyMinutes, 45)

  // 3. Quản trị viên đăng ký với ADMIN_EMAIL, thấy cả bản nháp, phân quyền và khóa tài khoản
  const admin = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  await admin.auth.init()
  await admin.auth.signUp({ name: 'Quản Trị', email: 'boss@nuti.test', password: 'Password123' })
  assert.equal(admin.auth.getSnapshot().user.role, 'admin')

  await admin.collections.wordSets.load()
  assert.equal(admin.collections.wordSets.getSnapshot().items.length, sampleData.wordSets.length)
  assert.ok(admin.collections.wordSets.getSnapshot().items.some((item) => item.status === 'draft'))

  await admin.collections.users.load()
  assert.equal(admin.collections.users.getSnapshot().items.length, 3)

  // Admin không thể tự hạ quyền của chính mình
  const adminId = admin.auth.getSnapshot().user.id
  await assert.rejects(() => admin.collections.users.update(adminId, { role: 'learner' }), /chính mình/)

  // Admin khóa Học viên 2 -> Học viên 2 không thể đăng nhập lại
  const learner2Id = learner2.auth.getSnapshot().user.id
  await admin.collections.users.update(learner2Id, { status: 'suspended' })
  await learner2.auth.signOut()
  await assert.rejects(
    () => learner2.auth.signIn({ email: 'giahuy@nuti.test', password: 'Password123' }),
    /tạm khóa/,
  )

  // 4. Luồng quên mật khẩu -> nhận reset_token -> đặt mật khẩu mới -> đăng nhập bằng mật khẩu mới
  await learner1.auth.signOut()
  await learner1.auth.requestPasswordReset('minhanh@nuti.test')
  assert.equal(env.resetLinks.length, 1)
  const resetToken = env.resetLinks[0].token

  let cleared = false
  const recoveryClient = createNuti({
    storage: memoryStorage(),
    apiUrl: env.apiUrl,
    getInitialResetToken: () => resetToken,
    clearInitialResetToken: () => {
      cleared = true
    },
  })
  await recoveryClient.auth.init()
  assert.equal(cleared, true)
  assert.equal(recoveryClient.auth.getSnapshot().status, 'signed_in')
  await recoveryClient.auth.updatePassword('NewPass999')
  await recoveryClient.auth.signOut()

  await assert.rejects(
    () => recoveryClient.auth.signIn({ email: 'minhanh@nuti.test', password: 'Password123' }),
    /chưa đúng/,
  )
  const relogin = await recoveryClient.auth.signIn({ email: 'minhanh@nuti.test', password: 'NewPass999' })
  assert.equal(relogin.user.email, 'minhanh@nuti.test')
})
