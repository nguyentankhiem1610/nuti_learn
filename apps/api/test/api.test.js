import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import { deflateRawSync } from 'node:zlib'
import { createNuti, getAssistantReply, packDictionary } from '@nuti/shared'
import * as sampleData from '@nuti/shared/data'
import { createApiHandler } from '../src/app.js'
import { loadConfig } from '../src/config.js'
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
          let max = Infinity
          const api = {
            sort(spec) {
              sortSpec = spec
              return api
            },
            limit(count) {
              max = count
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
              return matched.slice(0, max)
            },
          }
          return api
        },
        async estimatedDocumentCount() {
          return getDocs(name).length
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
        async findOneAndUpdate(filter, update) {
          const docs = getDocs(name)
          let hit = docs.find((doc) => matchesFilter(doc, filter))
          if (!hit) docs.push(hit = { ...filter, ...update.$setOnInsert })
          for (const [key, by] of Object.entries(update.$inc)) hit[key] = (hit[key] ?? 0) + by
          return { ...hit }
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
            return { matchedCount: 1, modifiedCount: update.$set ? 1 : 0, upsertedCount: 0 }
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

async function startTestServer(options = {}) {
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
    ...options,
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
  assert.deepEqual(health, { ok: true, database: 'mongodb', translator: false, assistant: false })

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

/** Máy dịch giả: trả lời theo bảng cho trước và ghi lại các câu đã được hỏi. */
async function startTranslateServer(answers) {
  const asked = []
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const { text } = JSON.parse(raw)
    asked.push({ text, authorization: req.headers.authorization })
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ text: answers[text] ?? text }))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { asked, url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((resolve) => server.close(resolve)) }
}

const until = async (check) => {
  for (let turn = 0; turn < 100; turn += 1) {
    if (await check()) return
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  assert.fail('Đợi quá lâu')
}

test('tra từ điển trước, thiếu mới hỏi máy dịch rồi lưu lại, báo sai cần quản trị viên duyệt', async (t) => {
  const long = 'My phone number is on the second page of this document.'
  const translator = await startTranslateServer({ 'snow globe': 'quả cầu tuyết', [long]: 'Câu dài.', 'call Minh': 'gọi Minh' })
  t.after(() => translator.close())
  const env = await startTestServer({ translateUrl: translator.url })
  t.after(() => env.close())
  await env.db.collection('dictionary').insertOne({ _id: 'fast', meaning: 'nhanh', ipa: '/fæst/', entries: [{ pos: 'adj', meanings: ['nhanh', 'chắc chắn'] }] })
  await env.db.collection('dictionary').insertOne({ _id: 'Polish', meaning: 'tiếng Ba Lan', entries: [{ pos: 'name', meanings: ['tiếng Ba Lan'] }] })
  await env.db.collection('dictionary').insertOne({ _id: 'polish', meaning: 'đánh bóng', entries: [{ pos: 'verb', meanings: ['đánh bóng'] }] })

  const join = async (name, email) => {
    const nuti = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl, translateUrl: translator.url })
    await nuti.auth.init()
    await nuti.auth.signUp({ name, email, password: 'Password123' })
    return nuti
  }
  const [lan, huy, admin] = [await join('Lan', 'lan@nuti.test'), await join('Huy', 'huy@nuti.test'), await join('Sếp', 'boss@nuti.test')]
  const en = (nuti, text) => nuti.translate({ text, from: 'en', to: 'vi' })
  const memory = env.db.collection('translation_memory')

  // Từ có trong từ điển: không gọi máy dịch, kèm mọi nghĩa, phân biệt cách viết hoa
  const fast = await en(lan, 'Fast.')
  assert.deepEqual([fast.result, fast.source, fast.entries[0].meanings.length], ['Nhanh', 'dictionary', 2])
  assert.equal((await en(lan, 'Polish')).result, 'Tiếng Ba Lan')
  assert.equal((await en(lan, 'polish')).result, 'đánh bóng')
  assert.equal(translator.asked.length, 0)

  // Từ mới: máy dịch, lưu lại, người khác dùng luôn bản đã lưu
  assert.equal((await en(lan, 'snow globe')).source, 'machine')
  await until(() => memory.findOne({ _id: 'en:snow globe' }))
  assert.ok(translator.asked.every((item) => item.authorization?.startsWith('Bearer ')))
  const before = translator.asked.length
  assert.deepEqual([(await en(huy, 'Snow  globe')).result, translator.asked.length], ['Quả cầu tuyết', before])

  assert.deepEqual([(await en(huy, 'snow globe')).source, (await (await fetch(`${env.apiUrl}/api/health`)).json()).translator], ['saved', true])

  // Câu dài đã dịch thì lấy lại từ lịch sử của chính người đó, người khác không thấy
  const first = await en(huy, long)
  await huy.study.saveTranslation({ from: 'en', to: 'vi', source: long, result: first.result })
  const sent = translator.asked.length
  const again = await en(huy, ` ${long}  `)
  assert.deepEqual([again.result, again.source, Boolean(again.historyId), translator.asked.length], [first.result, 'history', true, sent])
  assert.equal((await en(lan, long)).source, 'machine')

  // Câu dài và cụm có tên riêng không được lưu chung, kể cả khi gọi thẳng API
  await en(lan, long)
  await en(lan, 'call Minh')
  const headers = { 'Content-Type': 'application/json', Authorization: translator.asked[0].authorization }
  for (const text of [long, 'call Minh', 'a@b.vn', '0901 234 567']) {
    const response = await fetch(`${env.apiUrl}/api/functions/remember`, { method: 'POST', headers, body: JSON.stringify({ text, from: 'en' }) })
    assert.deepEqual(await response.json(), { saved: false })
  }
  assert.equal(await memory.estimatedDocumentCount(), 1)

  // Báo sai: chưa duyệt thì chưa đổi, người học không xem hay duyệt được
  const { id } = await huy.reports.send({ text: 'fast', from: 'en', result: 'nhanh', suggestion: 'mau lẹ' })
  await huy.reports.send({ text: 'fast', from: 'en', result: 'nhanh', suggestion: 'nhanh chóng' })
  await assert.rejects(huy.reports.send({ text: 'fast', from: 'en', result: 'nhanh', suggestion: 'nhanh' }), /giống hệt/)
  assert.equal((await en(lan, 'fast')).result, 'nhanh')
  await assert.rejects(huy.reports.list(), /quản trị viên/)
  await assert.rejects(huy.reports.review(id, { status: 'approved' }), /quản trị viên/)
  const [report, ...others] = await admin.reports.list()
  assert.deepEqual([report.suggestion, report.userName, others.length, 'userId' in report], ['nhanh chóng', 'Huy', 0, false])

  // Duyệt thì mọi người thấy, gỡ thì trở lại từ điển
  await admin.reports.review(id, { status: 'approved', suggestion: 'nhanh, mau' })
  const fixed = await en(lan, 'fast')
  assert.deepEqual([fixed.result, fixed.source, fixed.entries.length], ['nhanh, mau', 'approved', 1])
  await admin.reports.review(id, { status: 'rejected' })
  assert.equal((await en(lan, 'fast')).source, 'dictionary')

  // Câu dài đã duyệt cũng được dùng lại mà không hỏi máy dịch
  const sentence = await huy.reports.send({ text: long, from: 'en', result: 'Câu dài.', suggestion: 'Số điện thoại của tôi ở trang hai của tài liệu này.' })
  await admin.reports.review(sentence.id, { status: 'approved' })
  const count = translator.asked.length
  assert.match((await en(lan, long)).result, /trang hai/)
  assert.equal(translator.asked.length, count)
})

test('mất mạng: vẫn mở phiên đã đăng nhập, tra từ điển và bản đã duyệt trên máy', async (t) => {
  const env = await startTestServer()
  t.after(() => env.close())
  const entries = [
    { _id: 'fast', meaning: 'nhanh', entries: [{ pos: 'adj', meanings: ['nhanh', 'chắc chắn'] }] },
    { _id: 'Polish', meaning: 'tiếng Ba Lan', entries: [] },
    { _id: 'polish', meaning: 'đánh bóng', entries: [] },
    { _id: 'a.m.', meaning: 'sáng', entries: [] },
    ...Array.from({ length: 300 }, (_, index) => ({ _id: `word ${index}`, meaning: `từ ${index}`, entries: [] })),
  ]
  const packed = packDictionary(entries, deflateRawSync, { blockSize: 1000 })
  const vietnamese = packDictionary([{ _id: 'mèo', meaning: 'cat', entries: [{ pos: 'noun', meanings: ['cat'] }] }], deflateRawSync, { from: 'vi' })
  let online = true
  const storage = memoryStorage()
  const open = () => createNuti({
    storage,
    apiUrl: env.apiUrl,
    translateUrl: 'http://127.0.0.1:9',
    fetchImpl: (...args) => (online ? fetch(...args) : Promise.reject(new TypeError('Failed to fetch'))),
    offlineDictionary: { prepare: async () => {}, open: async (from) => (offset, length) => (from === 'vi' ? vietnamese : packed).subarray(offset, offset + length) },
  })
  const en = (nuti, text) => nuti.translate({ text, from: 'en', to: 'vi' })

  const first = open()
  await first.auth.init()
  await first.auth.signUp({ name: 'Lan', email: 'offline@nuti.test', password: 'Password123' })
  const long = 'My phone number is on the second page.'
  const approved = [
    { _id: 'en:snow globe', from: 'en', source: 'snow globe', text: 'quả cầu tuyết', status: 'approved', createdAt: '2026-01-01' },
    { _id: 'en:machine word', from: 'en', source: 'machine word', text: 'từ máy', status: 'machine', createdAt: '2026-01-01' },
    { _id: `en:${long.toLowerCase()}`, from: 'en', source: long, text: 'riêng tư', status: 'approved', createdAt: '2026-01-01' },
  ]
  for (const doc of approved) await env.db.collection('translation_memory').insertOne(doc)
  await first.reconnect({ force: true }) // đợi lần đồng bộ lúc đăng ký
  await first.reconnect({ force: true })
  await until(async () => (await storage.getItem('nuti:v1:offline:approved'))?.includes('snow globe'))
  await until(() => storage.getItem('nuti:v1:offline:words'))
  assert.doesNotMatch(await storage.getItem('nuti:v1:offline:approved'), /riêng tư|từ máy/)

  // Mở lại ứng dụng khi không có mạng
  online = false
  const nuti = open()
  await nuti.auth.init()
  assert.equal(nuti.auth.getSnapshot().user.name, 'Lan')
  const fast = await en(nuti, 'Fast')
  assert.deepEqual([fast.result, fast.source, fast.offline, fast.entries[0].meanings.length], ['Nhanh', 'dictionary', true, 2])
  assert.deepEqual([(await en(nuti, 'Polish')).result, (await en(nuti, 'polish')).result, (await en(nuti, 'a.m.')).result], ['Tiếng Ba Lan', 'đánh bóng', 'sáng'])
  assert.equal((await en(nuti, 'word 123')).result, 'từ 123')
  assert.deepEqual([(await en(nuti, 'snow globe')).result, (await en(nuti, 'snow globe')).source], ['quả cầu tuyết', 'approved'])
  await assert.rejects(en(nuti, 'zebra'), /Không có mạng/)
  const cat = await nuti.translate({ text: 'Con mèo', from: 'vi', to: 'en' })
  assert.deepEqual([cat.result, cat.source, cat.offline], ['Cat', 'dictionary', true])
  await assert.rejects(en(nuti, long), /cần có mạng/)
  await nuti.collections.words.load()
  assert.equal(nuti.collections.words.getSnapshot().status, 'ready')

  // Có mạng lại: bản đã duyệt mới về máy, bản đã gỡ thì mất
  await env.db.collection('translation_memory').updateOne({ _id: 'en:snow globe' }, { $set: { text: 'cầu tuyết' } })
  online = true
  await nuti.reconnect({ force: true })
  online = false
  assert.equal((await en(nuti, 'snow globe')).result, 'cầu tuyết')
})

/** Google và Facebook giả. `people` ghép mã trả về với hồ sơ của người đăng nhập. */
function fakeProviders(people) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const nonces = new Map()
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })
  const fetchImpl = async (url, options) => {
    const { host, pathname, searchParams } = new URL(url)
    if (host === 'oauth2.googleapis.com') {
      const form = options.body
      const person = people[form.get('code')]
      if (!person || form.get('client_secret') !== 'google-secret') return reply({ error: 'invalid_grant' }, 400)
      const claims = { iss: 'https://accounts.google.com', aud: 'google-id', exp: Date.now() / 1000 + 60, nonce: nonces.get(form.get('code')), ...person }
      return reply({ id_token: `x.${encode(claims)}.x` })
    }
    if (pathname.endsWith('/oauth/access_token')) return reply({ access_token: searchParams.get('code') })
    assert.ok(searchParams.get('appsecret_proof'))
    return reply(people[searchParams.get('access_token')])
  }
  return { fetchImpl, nonces }
}

const oauthCredentials = {
  google: { clientId: 'google-id', clientSecret: 'google-secret' },
  facebook: { clientId: 'facebook-id', clientSecret: 'facebook-secret' },
}

test('đăng nhập Google và Facebook: tạo mới, nối tài khoản an toàn, mã chỉ dùng một lần', async (t) => {
  const gmail = (sub, name) => ({ sub, name, email: `${name}@gmail.com`, email_verified: true })
  const people = {
    lan: gmail('g-lan', 'lan'),
    boss: { sub: 'g-boss', name: 'Sếp', email: 'boss@nuti.test', email_verified: true, hd: 'nuti.test' },
    huy: gmail('g-huy', 'huy'),
    thief: { ...gmail('g-thief', 'huy'), email_verified: false },
    outside: { sub: 'g-outside', name: 'Ngoài', email: 'ngoai@yahoo.com', email_verified: true },
    wrongAudience: { ...gmail('g-x', 'x'), aud: 'app-khac' },
    fbHuy: { id: 'f-huy', name: 'Huy', email: 'huy@gmail.com' },
    fbBoss: { id: 'f-boss', name: 'Giả sếp', email: 'boss@nuti.test' },
    fbMai: { id: 'f-mai', name: 'Mai', email: 'mai@gmail.com' },
    fbNoEmail: { id: 'f-none', name: 'Không email' },
    mai: gmail('g-mai', 'mai'),
  }
  const { fetchImpl, nonces } = fakeProviders(people)
  const env = await startTestServer({ fetchImpl, oauthCredentials, apiOrigin: 'https://nuti.test' })
  t.after(() => env.close())
  const open = async () => {
    const nuti = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
    await nuti.auth.init()
    return nuti
  }
  /** Đi hết phần của trình duyệt, trả về tham số mà ứng dụng nhận lại. */
  const visit = async (url, person) => {
    const { searchParams } = new URL(url)
    const provider = url.includes('google') ? 'google' : 'facebook'
    assert.equal(searchParams.get('redirect_uri'), `https://nuti.test/api/auth/${provider}/callback`)
    nonces.set(person, searchParams.get('nonce'))
    const response = await fetch(`${env.apiUrl}/api/auth/${provider}/callback?${new URLSearchParams({ state: searchParams.get('state'), code: person })}`, { redirect: 'manual' })
    const target = new URL(response.headers.get('location') ?? (await response.text()).match(/href="(nuti:[^"]+)"/)[1].replaceAll('&amp;', '&'))
    return { target, code: target.searchParams.get('oauth_code'), error: target.searchParams.get('oauth_error') }
  }
  const login = async (nuti, provider, person, client = 'web') => nuti.auth.finishOAuth(await visit(await nuti.auth.startOAuth(provider, client), person))

  // Lần đầu tạo tài khoản, lần sau vào đúng tài khoản đó kể cả khi đổi email bên Google
  const lan = await open()
  assert.deepEqual(await lan.auth.listProviders(), ['google', 'facebook'])
  const { user } = await login(lan, 'google', 'lan')
  assert.deepEqual([user.email, user.role, user.hasPassword, 'sessionsFrom' in user], ['lan@gmail.com', 'learner', false, false])
  await lan.collections.folders.load()
  assert.equal(lan.collections.folders.getSnapshot().items.length, 1)
  people.lan.email = 'lanmoi@gmail.com'
  assert.equal((await login(await open(), 'google', 'lan')).user.id, user.id)
  await assert.rejects(lan.auth.signIn({ email: 'lan@gmail.com', password: '' }), /chưa đúng/)
  await lan.auth.updatePassword('Password123')
  assert.equal(lan.auth.getSnapshot().user.hasPassword, true)

  // Ba ứng dụng nhận kết quả ở ba nơi khác nhau
  const nuti = await open()
  for (const [client, prefix] of [['web', 'http://localhost:5173/login?'], ['mobile', 'nuti://oauth?'], ['desktop', 'nuti://oauth?']]) {
    assert.ok((await visit(await nuti.auth.startOAuth('google', client), 'lan')).target.href.startsWith(prefix))
  }

  // Mã không dùng được ở máy khác, không dùng được lần hai, state không dùng lại được
  const stolen = await visit(await nuti.auth.startOAuth('google', 'web'), 'lan')
  await assert.rejects((await open()).auth.finishOAuth(stolen), /hết hạn/)
  await assert.rejects(nuti.auth.finishOAuth(stolen), /hết hạn/)
  const url = await nuti.auth.startOAuth('google', 'web')
  await visit(url, 'lan')
  assert.equal((await visit(url, 'lan')).error, 'expired')
  await assert.rejects(login(nuti, 'google', 'wrongAudience'), /Chưa đăng nhập được/)

  // Email trùng tài khoản có mật khẩu: phải nhập đúng mật khẩu mới nối
  const huy = await open()
  await huy.auth.signUp({ name: 'Huy', email: 'huy@gmail.com', password: 'Password123' })
  const huyId = huy.auth.getSnapshot().user.id
  const facebook = await open()
  const { confirm } = await login(facebook, 'facebook', 'fbHuy')
  assert.deepEqual([confirm.hasPassword, confirm.canReset, facebook.auth.getSnapshot().user], [true, false, null])
  await assert.rejects(facebook.auth.confirmOAuth({ ticket: confirm.ticket, reset: true }), /chưa đúng/)
  await assert.rejects(facebook.auth.confirmOAuth({ ticket: confirm.ticket, password: 'sai' }), /chưa đúng/)
  assert.equal((await facebook.auth.confirmOAuth({ ticket: confirm.ticket, password: 'Password123' })).user.id, huyId)
  assert.equal((await login(await open(), 'facebook', 'fbHuy')).user.id, huyId)

  // Email Google chưa xác minh, hoặc của hãng khác, không được gỡ mật khẩu cũ
  assert.equal((await login(await open(), 'google', 'thief')).confirm.canReset, false)
  await (await open()).auth.signUp({ name: 'Ngoài', email: 'ngoai@yahoo.com', password: 'Password123' })
  assert.equal((await login(await open(), 'google', 'outside')).confirm.canReset, false)

  // Google bảo đảm email: lấy lại tài khoản, mật khẩu, phiên và Facebook cũ đều hết tác dụng
  await env.db.collection('users').updateOne({ id: huyId }, { $set: { createdAt: 'x' } })
  await new Promise((resolve) => setTimeout(resolve, 1100))
  const owner = await open()
  const pending = (await login(owner, 'google', 'huy')).confirm
  assert.equal(pending.canReset, true)
  assert.equal((await owner.auth.confirmOAuth({ ticket: pending.ticket, reset: true })).user.id, huyId)
  await assert.rejects(huy.auth.updateName('Kẻ cũ'), /hết hạn/)
  await assert.rejects(huy.auth.signIn({ email: 'huy@gmail.com', password: 'Password123' }), /chưa đúng/)
  await assert.rejects(login(await open(), 'facebook', 'fbHuy'), /cách đăng nhập khác/)
  await owner.auth.updateName('Huy')

  // Tạo bằng Facebook rồi Google cùng email: cần xác nhận vì Facebook không cam kết email
  await login(await open(), 'facebook', 'fbMai')
  const mai = (await login(await open(), 'google', 'mai')).confirm
  assert.deepEqual([mai.hasPassword, mai.canReset], [false, true])
  await assert.rejects(login(await open(), 'facebook', 'fbNoEmail'), /email/)

  // Sai mật khẩu 5 lần thì phải làm lại từ đầu
  const guess = await open()
  const { ticket } = (await login(guess, 'google', 'outside')).confirm
  for (let turn = 1; turn <= 5; turn += 1) {
    await assert.rejects(guess.auth.confirmOAuth({ ticket, password: 'sai' }), turn < 5 ? /chưa đúng/ : /quá nhiều/)
  }
  await assert.rejects(guess.auth.confirmOAuth({ ticket, password: 'Password123' }), /hết hạn/)

  // Quyền admin chỉ cấp khi email được bảo đảm; khóa và xóa tài khoản cũng chặn đăng nhập Google
  const fakeBoss = await login(await open(), 'facebook', 'fbBoss')
  assert.equal(fakeBoss.user.role, 'learner')
  await env.db.collection('users').deleteOne({ id: fakeBoss.user.id })
  const admin = await open()
  assert.equal((await login(admin, 'google', 'boss')).user.role, 'admin')
  await admin.collections.users.update(huyId, { status: 'suspended' })
  await assert.rejects(login(await open(), 'google', 'huy'), /tạm khóa/)
  await admin.collections.users.remove(huyId)
  assert.notEqual((await login(await open(), 'google', 'huy')).user.id, huyId)
})

test('chưa có khóa Google và Facebook thì ẩn nút, các phần khác vẫn chạy', async (t) => {
  const env = await startTestServer()
  t.after(() => env.close())
  const nuti = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  await nuti.auth.init()
  assert.deepEqual(await nuti.auth.listProviders(), [])
  await assert.rejects(nuti.auth.startOAuth('google', 'web'), /chưa được bật/)
  await nuti.auth.signUp({ name: 'Lan', email: 'lan@nuti.test', password: 'Password123' })
  assert.equal(nuti.auth.getSnapshot().user.hasPassword, true)

  const base = { NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) }
  const vercel = loadConfig({ ...base, VERCEL: '1', VERCEL_PROJECT_PRODUCTION_URL: 'nutilearn.vercel.app' })
  assert.deepEqual([vercel.webOrigin, vercel.apiOrigin], ['https://nutilearn.vercel.app', 'https://nutilearn.vercel.app'])
  assert.equal(loadConfig({}).apiOrigin, 'http://localhost:4000')
})

test('Việt → Anh: dùng từ điển trên máy, bản đã duyệt đứng trước, chỉ gọi máy dịch khi không chắc', async (t) => {
  const translator = await startTranslateServer({ 'từ lạ': 'strange word' })
  t.after(() => translator.close())
  const env = await startTestServer({ translateUrl: translator.url })
  t.after(() => env.close())
  const vietnamese = packDictionary([
    { _id: 'đăng nhập', meaning: 'log in', entries: [{ pos: 'verb', meanings: ['to log in'] }] },
    { _id: 'bạn', meaning: 'friend', entries: [{ pos: 'noun', meanings: ['friend'] }] },
    { _id: 'bàn', meaning: 'table', entries: [{ pos: 'noun', meanings: ['table'] }] },
  ], deflateRawSync, { from: 'vi', popular: ['bạn', 'bàn', 'đăng nhập'] })
  const nuti = createNuti({
    storage: memoryStorage(),
    apiUrl: env.apiUrl,
    translateUrl: translator.url,
    offlineDictionary: { prepare: async () => {}, open: async () => (offset, length) => vietnamese.subarray(offset, offset + length) },
  })
  await nuti.auth.init()
  await nuti.auth.signUp({ name: 'Lan', email: 'vi@nuti.test', password: 'Password123' })
  const vi = (text) => nuti.translate({ text, from: 'vi', to: 'en' })

  const typo = await vi('Đăng nhâp')
  assert.deepEqual([typo.result, typo.source, typo.understood, typo.offline], ['Log in', 'dictionary', 'đăng nhập', false])
  const exact = await vi('đăng nhập')
  assert.deepEqual([exact.result, exact.understood, exact.others], ['log in', null, []])
  const bare = await vi('ban')
  assert.deepEqual([bare.result, bare.understood, bare.others], ['friend', 'bạn', ['bàn']])
  assert.equal(translator.asked.length, 0)

  // "bán" không phải "bạn" hay "bàn" gõ thiếu dấu, nên để máy dịch làm
  await vi('bán')
  assert.ok(translator.asked.some((item) => item.text === 'bán'))
  assert.equal((await vi('từ lạ')).source, 'machine')

  await env.db.collection('translation_memory').insertOne({ _id: 'vi:đăng nhập', from: 'vi', source: 'đăng nhập', text: 'sign in', status: 'approved', createdAt: '2026-01-01' })
  assert.deepEqual([(await vi('đăng nhập')).result, (await vi('đăng nhập')).source], ['sign in', 'approved'])
  await nuti.reconnect({ force: true })
  await nuti.reconnect({ force: true })
  assert.deepEqual([(await vi('đăng nhâp')).result, (await vi('đăng nhâp')).understood], ['sign in', 'đăng nhập'])
})

test('bài nháp trong khóa đã xuất bản, bài tập đi kèm, và quên mật khẩu khi chưa có email', async (t) => {
  const db = createMemoryMongoDb()
  await ensureIndexes(db)
  const server = createServer(createApiHandler({ db, jwtSecret: 'test-secret-test-secret-test-secret', adminEmail: 'admin@example.com' }))
  await new Promise((resolve) => { server.listen(0, resolve) })
  t.after(() => server.close())
  const apiUrl = `http://localhost:${server.address().port}`
  const signUp = async (email) => {
    const nuti = createNuti({ storage: memoryStorage(), apiUrl })
    await nuti.auth.signUp({ name: 'Người thử', email, password: 'mat-khau-1' })
    return nuti
  }
  const admin = await signUp('admin@example.com')
  const learner = await signUp('hocvien@example.com')
  const { courses, lessons, exercises, questions } = admin.collections

  await courses.create({ id: 'c1', title: 'Khóa', status: 'draft' })
  await exercises.create({ id: 'e1', title: 'Có câu hỏi', status: 'draft' })
  await exercises.create({ id: 'e2', title: 'Chưa có câu hỏi', status: 'draft' })
  await questions.create({ id: 'q1', exerciseId: 'e1', answer: 'a' })
  // Bài cũ không có trạng thái thì học viên vẫn phải thấy.
  await lessons.create({ id: 'cu', courseId: 'c1', exerciseId: 'e1', title: 'Bài cũ', position: 1, phrases: [] })
  await lessons.create({ id: 'rong', courseId: 'c1', exerciseId: 'e2', title: 'Bài thiếu câu hỏi', position: 2, phrases: [] })
  await lessons.create({ id: 'nhap', courseId: 'c1', title: 'Bài nháp', status: 'draft', position: 3, phrases: [{ en: 'Secret line.', vi: 'Câu bí mật.' }] })

  assert.deepEqual(await admin.content.setStatus('courses', courses.getSnapshot().items[0], 'published'), { exercises: 1 })
  const statuses = Object.fromEntries(exercises.getSnapshot().items.map((item) => [item.id, item.status]))
  assert.deepEqual(statuses, { e1: 'published', e2: 'draft' })

  const seen = async () => {
    await learner.collections.lessons.load()
    return learner.collections.lessons.getSnapshot().items.map((item) => item.id).sort()
  }
  assert.deepEqual(await seen(), ['cu', 'rong'])
  assert.doesNotMatch((await learner.translate({ text: 'Secret line.', from: 'en', to: 'vi' })).result ?? '', /bí mật/)
  await admin.content.setStatus('lessons', lessons.getSnapshot().items.find((item) => item.id === 'nhap'), 'published')
  assert.deepEqual(await seen(), ['cu', 'nhap', 'rong'])

  t.mock.method(console, 'log', () => {})
  for (const email of ['hocvien@example.com', 'khong-co@example.com']) {
    await assert.rejects(learner.auth.requestPasswordReset(email), (error) => error.status === 503 && /chưa gửi được email/.test(error.message))
  }
  assert.equal((await fetch(`${apiUrl}/api/collections/%E0%A4%A`)).status, 400)
})

test('trợ lý hỏi Gemini ở máy chủ, giữ kín khóa và vẫn trả lời khi Gemini hỏng', async (t) => {
  const calls = []
  let reply = { status: 200, data: { status: 'completed', steps: [
    { type: 'thought', signature: 'abc' },
    { type: 'model_output', content: [{ type: 'text', text: '**Since** đi với mốc thời gian.' }] },
  ] } }
  const fetchImpl = async (url, options) => {
    calls.push({ url, headers: options.headers, body: JSON.parse(options.body) })
    return Response.json(reply.data, { status: reply.status })
  }
  const env = await startTestServer({ fetchImpl, gemini: { apiKey: 'khoa-thu', model: 'gemini-helium' } })
  t.after(() => env.close())
  const health = await fetch(`${env.apiUrl}/api/health`).then((res) => res.json())
  assert.equal(health.assistant, true)
  assert.ok(!JSON.stringify(health).includes('khoa-thu'))

  const anonymous = await fetch(`${env.apiUrl}/api/functions/assistant`, { method: 'POST', body: '{"text":"hi"}' })
  assert.equal(anonymous.status, 401)

  const nuti = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  await nuti.auth.init()
  await nuti.auth.signUp({ name: 'Minh Anh', email: 'minhanh@nuti.test', password: 'Password123' })

  const history = [{ role: 'user', text: 'for là gì?' }, { role: 'assistant', text: 'for đi với khoảng thời gian.' }]
  assert.deepEqual(await getAssistantReply('Còn since thì sao?', nuti, history), { text: 'Since đi với mốc thời gian.' })
  const [{ url, headers, body }] = calls
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/interactions')
  assert.equal(headers['x-goog-api-key'], 'khoa-thu')
  assert.equal(body.model, 'gemini-helium')
  assert.equal(body.store, false)
  assert.match(body.input, /for là gì\?[\s\S]*Câu hỏi mới:\nCòn since thì sao\?$/)
  assert.ok(!JSON.stringify(body).includes('minhanh'))

  // Từ có sẵn và yêu cầu mở trang không tốn lượt Gemini
  const word = (await nuti.collections.words.load(), nuti.collections.words.getSnapshot().items[0].word)
  assert.ok((await getAssistantReply(`tra từ ${word}`, nuti)).text.startsWith(word))
  assert.equal((await getAssistantReply('Cách ôn flashcard', nuti)).link.to, '/app/flashcards')
  assert.equal(calls.length, 1)

  // Khóa sai được Gemini trả về trong một mảng: báo sự cố, không lộ chi tiết
  reply = { status: 400, data: [{ error: { code: 400, message: 'API key not valid.' } }] }
  assert.match((await getAssistantReply('Vì sao trời xanh?', nuti)).text, /gặp sự cố/)
  assert.equal((await getAssistantReply('dịch I am grateful for your support.', nuti)).text, 'Tôi biết ơn sự hỗ trợ của bạn.')
  reply = { status: 429, data: { error: { code: 'quota_exceeded', message: 'x' } } }
  assert.match((await getAssistantReply('Vì sao trời xanh?', nuti)).text, /quá nhiều câu hỏi/)
  reply = { status: 400, data: { error: { code: 'safety', message: 'x' } } }
  assert.match((await getAssistantReply('Câu bị chặn', nuti)).text, /theo cách khác/)
  reply = { status: 200, data: { status: 'incomplete', steps: [{ type: 'thought' }] } }
  assert.match((await getAssistantReply('Câu bị cắt', nuti)).text, /chưa trả lời được/)

  // Hết lượt trong ngày thì không gọi Gemini nữa
  const usage = env.db.collection('assistant_usage')
  const { _id } = await usage.findOne({})
  await usage.updateOne({ _id }, { $set: { count: 100 } })
  const before = calls.length
  assert.match((await getAssistantReply('Thêm câu nữa', nuti)).text, /đủ 100 câu/)
  assert.equal(calls.length, before)
})

test('chưa có khóa Gemini thì trợ lý trả lời theo mẫu như cũ', async (t) => {
  const env = await startTestServer()
  t.after(() => env.close())
  const nuti = createNuti({ storage: memoryStorage(), apiUrl: env.apiUrl })
  await nuti.auth.init()
  await nuti.auth.signUp({ name: 'Minh Anh', email: 'minhanh@nuti.test', password: 'Password123' })
  assert.match((await getAssistantReply('Vì sao trời xanh?', nuti)).text, /tra từ hello/)
})
