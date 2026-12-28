// Đóng gói hai bộ từ điển để web và app mobile tra trên máy. Chỉ chạy lại khi dữ liệu trong apps/api/data thay đổi.
// Chạy: npm run dictionary:offline
import { readFile, writeFile } from 'node:fs/promises'
import { deflateRawSync, gunzipSync } from 'node:zlib'
import { packDictionary } from '@nuti/shared'

const DATA = new URL('../../data/', import.meta.url)
// Đuôi .db để Metro và Vite đều nhận là tệp dữ liệu mà không cần cấu hình thêm. Đây không phải tệp SQLite.
const OUTPUT = new URL('../../../../packages/assets/data/', import.meta.url)
const MAX_POPULAR = 15_000

const readEntries = async (name) => gunzipSync(await readFile(new URL(name, DATA))).toString('utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))

async function pack(from, source, target, readPopular) {
  const entries = await readEntries(source)
  const known = new Set(entries.map((entry) => entry._id))
  const popular = (await readPopular(entries)).filter((word) => known.has(word)).slice(0, MAX_POPULAR)
  const packed = packDictionary(entries, (bytes) => deflateRawSync(bytes, { level: 9 }), { from, popular })
  await writeFile(new URL(target, OUTPUT), packed)
  console.log(`[Nuti] ${target}: ${entries.length} mục từ, ${(packed.length / 1024 / 1024).toFixed(1)} MB.`)
}

await pack('en', 'en-vi.jsonl.gz', 'en-vi.db', async () => (await readFile(new URL('en-popular.txt', DATA), 'utf8')).split(/\r?\n/))
// Tệp Việt → Anh đã xếp sẵn từ thông dụng lên đầu.
await pack('vi', 'vi-en.jsonl.gz', 'vi-en.db', (entries) => entries.map((entry) => entry._id))
