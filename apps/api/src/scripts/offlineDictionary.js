// Đóng gói từ điển để web và app mobile tra khi mất mạng. Chỉ chạy lại khi apps/api/data/en-vi.jsonl.gz thay đổi.
// Chạy: npm run dictionary:offline
import { writeFile } from 'node:fs/promises'
import { deflateRawSync } from 'node:zlib'
import { packDictionary } from '@nuti/shared'
import { readDictionary } from './dictionary.js'

// Đuôi .db để Metro và Vite đều nhận là tệp dữ liệu mà không cần cấu hình thêm. Đây không phải tệp SQLite.
const FILE = new URL('../../../../packages/assets/data/en-vi.db', import.meta.url)

const entries = await readDictionary()
const packed = packDictionary(entries, (bytes) => deflateRawSync(bytes, { level: 9 }))
await writeFile(FILE, packed)
console.log(`[Nuti] Đã đóng gói ${entries.length} mục từ, ${(packed.length / 1024 / 1024).toFixed(1)} MB.`)
