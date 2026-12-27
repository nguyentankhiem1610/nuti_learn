// Nạp dữ liệu học mẫu từ @nuti/shared vào MongoDB. Chạy: npm run seed
import { chapters, courses, exercises, lessons, questions, words, wordSets } from '@nuti/shared/data'
import { collections } from '@nuti/shared/schema'
import { loadConfig } from '../config.js'
import { connectMongo } from '../db.js'

export async function seedContent(db, now = Date.now()) {
  const datasets = { words, wordSets, courses, chapters, exercises, lessons, questions }
  let insertedOrExisting = 0

  for (const [name, items] of Object.entries(datasets)) {
    const col = db.collection(collections[name])
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index]
      // Giãn createdAt từng phút để thứ tự sắp xếp mới nhất trước giữ nguyên thứ tự gốc.
      const createdAt = item.createdAt || new Date(now - index * 60_000).toISOString()
      const updatedAt = item.updatedAt || createdAt
      const doc = 'status' in item ? { ...item, createdAt, updatedAt } : { ...item, createdAt }
      await col.updateOne({ id: item.id }, { $setOnInsert: doc }, { upsert: true })
      insertedOrExisting += 1
    }
  }

  return insertedOrExisting
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seed.js')) {
  const config = loadConfig()
  const { client, db } = await connectMongo(config)
  try {
    const total = await seedContent(db)
    console.log(`[Nuti Seed] Đã đồng bộ ${total} mục dữ liệu mẫu vào database MongoDB "${config.mongoDbName}".`)
  } finally {
    await client.close()
  }
}
