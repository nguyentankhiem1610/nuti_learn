import { MongoClient } from 'mongodb'
import { contentCollections, userCollections } from '@nuti/shared/schema'
import { USAGE } from './assistant.js'
import { FLOWS, IDENTITIES } from './oauth.js'
import { REPORTS } from './terms.js'

export async function connectMongo({ mongoUri, mongoDbName }) {
  const client = new MongoClient(mongoUri)
  await client.connect()
  const db = client.db(mongoDbName)
  await ensureIndexes(db)
  return { client, db }
}

/** Tạo toàn bộ chỉ mục (index) cho MongoDB, đảm bảo ràng buộc duy nhất và tốc độ truy vấn. */
export async function ensureIndexes(db) {
  await db.collection('users').createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { email: 1 }, unique: true },
    { key: { createdAt: -1, id: 1 } },
  ])

  await db.collection('password_resets').createIndexes([
    { key: { tokenHash: 1 }, unique: true },
    { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
  ])

  // Đăng nhập bằng Google và Facebook: tài khoản đã nối, và các lượt đăng nhập đang dở (tự xóa khi hết hạn).
  await db.collection(IDENTITIES).createIndexes([
    { key: { key: 1 }, unique: true },
    { key: { userId: 1 } },
  ])
  await db.collection(FLOWS).createIndexes([
    { key: { key: 1 }, unique: true },
    { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
  ])

  await db.collection(USAGE).createIndexes([{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }])

  // Từ điển và kho bản dịch dùng _id làm khóa tra nên không cần thêm chỉ mục.
  await db.collection(REPORTS).createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { createdAt: -1 } },
    { key: { userId: 1, status: 1 } },
  ])

  for (const [key, collectionName] of Object.entries(contentCollections)) {
    if (key === 'users') continue
    const specs = [
      { key: { id: 1 }, unique: true },
      { key: { createdAt: -1, id: 1 } },
    ]
    if (['words', 'wordSets', 'courses', 'exercises'].includes(key)) {
      specs.push({ key: { status: 1 } })
    }
    if (['chapters', 'lessons'].includes(key)) {
      specs.push({ key: { courseId: 1, position: 1 } })
    }
    if (key === 'lessons') {
      specs.push({ key: { chapterId: 1, position: 1 } })
    }
    if (key === 'questions') {
      specs.push({ key: { exerciseId: 1, position: 1 } })
    }
    await db.collection(collectionName).createIndexes(specs)
  }

  for (const collectionName of Object.values(userCollections)) {
    await db.collection(collectionName).createIndexes([
      { key: { userId: 1, id: 1 }, unique: true },
      { key: { userId: 1, createdAt: -1, id: 1 } },
    ])
  }
}
