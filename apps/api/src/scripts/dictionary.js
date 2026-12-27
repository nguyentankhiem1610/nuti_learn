// Nạp từ điển Anh – Việt vào MongoDB. Chạy: npm run dictionary
// Dữ liệu lấy từ Wiktionary, giấy phép CC BY-SA 4.0. Xem apps/api/data/README.md.
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { loadConfig } from '../config.js'
import { connectMongo } from '../db.js'
import { DICTIONARY } from '../terms.js'

const FILE = new URL('../../data/en-vi.jsonl.gz', import.meta.url)
const BATCH = 1000

export async function readDictionary() {
  return gunzipSync(await readFile(FILE)).toString('utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))
}

/** Chạy lại nhiều lần vẫn an toàn: chỉ ghi vào tập "dictionary", không đụng tới bản đã duyệt. */
export async function loadDictionary(db, entries, onProgress = () => {}) {
  const col = db.collection(DICTIONARY)
  const empty = (await col.estimatedDocumentCount()) === 0
  for (let index = 0; index < entries.length; index += BATCH) {
    const batch = entries.slice(index, index + BATCH)
    if (empty) await col.insertMany(batch, { ordered: false })
    else await col.bulkWrite(batch.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } })), { ordered: false })
    onProgress(Math.min(index + BATCH, entries.length), entries.length)
  }
  return entries.length
}

if (process.argv[1]?.endsWith('dictionary.js')) {
  const config = loadConfig()
  const host = config.mongoUri.replace(/^mongodb(\+srv)?:\/\//, '').replace(/^[^/]*@/, '').split(/[/?]/)[0]
  console.log(`[Nuti] Nạp từ điển vào "${config.mongoDbName}" tại ${host}`)
  const { client, db } = await connectMongo(config)
  try {
    const total = await loadDictionary(db, await readDictionary(), (done, all) => {
      if (done % 20_000 === 0 || done === all) console.log(`  ${done}/${all} mục từ`)
    })
    const [stats] = await db.collection(DICTIONARY).aggregate([{ $collStats: { storageStats: {} } }]).toArray()
    const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1)
    console.log(`[Nuti] Xong ${total} mục từ. Dữ liệu ${mb(stats.storageStats.size)} MB, chỉ mục ${mb(stats.storageStats.totalIndexSize)} MB.`)
  } finally {
    await client.close()
  }
}
