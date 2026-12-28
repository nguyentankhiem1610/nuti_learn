// Nạp khóa "Tiếng Anh cho người mới bắt đầu" vào MongoDB. Chạy: npm run lessons
// Chỉ thêm mục chưa có. Không sửa, không xóa bài cũ, tài khoản hay tiến độ học, nên chạy lại vẫn an toàn.
import { collections } from '@nuti/shared/schema'
import { loadConfig } from '../config.js'
import * as beginner from '../content/beginner.js'
import { connectMongo } from '../db.js'

// Khóa học nằm cuối: lỡ mất mạng giữa chừng thì học viên chưa thấy khóa thiếu bài.
const ORDER = ['words', 'wordSets', 'questions', 'exercises', 'chapters', 'lessons', 'courses']

/** Thêm những mục chưa có vào một collection, trả về số mục mới. */
export async function addMissing(col, items, now = Date.now()) {
  let added = 0
  for (const [index, item] of items.entries()) {
    // Danh sách xếp mới nhất trước, nên giãn từng giây để giữ đúng thứ tự soạn.
    const createdAt = new Date(now - index * 1000).toISOString()
    const doc = { ...item, createdAt, ...('status' in item && { updatedAt: createdAt }) }
    const { upsertedCount } = await col.updateOne({ id: item.id }, { $setOnInsert: doc }, { upsert: true })
    added += upsertedCount
  }
  return added
}

/** Thêm khóa cơ bản, trả về số mục mới của từng loại. */
export async function loadLessons(db, content = beginner, now = Date.now()) {
  const added = {}
  for (const name of ORDER) {
    const col = db.collection(collections[name])
    let items = content[name]
    if (name === 'words') {
      // Quản trị viên có thể đã tự thêm từ này với mã khác.
      const existing = new Set((await col.find({ word: { $in: items.map((item) => item.word) } }).toArray()).map((item) => item.word))
      items = items.filter((item) => !existing.has(item.word))
    }
    added[name] = await addMissing(col, items, now)
  }
  return added
}

const hostOf = (uri) => uri.replace(/^mongodb(\+srv)?:\/\//, '').replace(/^[^/]*@/, '').split(/[/?]/)[0]
const isLocal = (host) => /^(localhost|127\.|\[::1\])/.test(host)

/** Mở database để nạp nội dung. Từ chối database trên máy trừ khi có --local, vì rất dễ nạp nhầm chỗ. */
export async function openTarget(command) {
  const config = loadConfig()
  const host = hostOf(config.mongoUri)
  if (isLocal(host) && !process.argv.includes('--local')) {
    console.error(`[Nuti] Dừng lại, chưa ghi gì: đang trỏ vào database trên máy (${host}), không phải Atlas.`)
    console.error('  Muốn đưa bài lên web thật: đặt $env:MONGODB_URI trong đúng cửa sổ PowerShell này rồi chạy lại.')
    console.error(`  Muốn nạp vào database trên máy: npm.cmd run ${command} -- --local`)
    process.exit(1)
  }
  return { ...(await connectMongo(config)), place: `"${config.mongoDbName}" tại ${host}` }
}

if (process.argv[1]?.endsWith('lessons.js')) {
  const { client, db, place } = await openTarget('lessons')
  try {
    const [courses, users] = await Promise.all([db.collection('courses').countDocuments(), db.collection('users').countDocuments()])
    console.log(`[Nuti] Nạp bài học vào ${place} (đang có ${courses} khóa học, ${users} tài khoản)`)
    const added = await loadLessons(db)
    console.log(`[Nuti] Đã thêm ${added.courses} khóa, ${added.chapters} chương, ${added.lessons} bài học, ${added.exercises} bộ bài tập, ${added.questions} câu hỏi, ${added.words} từ, ${added.wordSets} bộ từ.`)
    if (!Object.values(added).some(Boolean)) console.log('  Mọi mục đã có sẵn từ trước, không thay đổi gì.')
  } finally {
    await client.close()
  }
}
