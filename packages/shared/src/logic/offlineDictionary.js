import { inflateSync, strFromU8 } from 'fflate'
import { termKey } from './terms.js'

/**
 * Bộ từ điển nén để dùng khi mất mạng: "NUTI", độ dài mục lục (4 byte), mục lục, rồi các khối đã nén.
 * Mỗi lần tra chỉ đọc và giải nén một khối nhỏ, nên điện thoại không phải giữ cả bộ trong bộ nhớ.
 */
const MAGIC = 'NUTI'
const HEADER = 8
const MAX_CACHED = 8

/** Các cách viết có thể khớp, ưu tiên đúng cách viết hoa đã gõ ("Polish" khác "polish"). */
export function dictionarySpellings(text) {
  const raw = text.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim()
  const typed = raw.replace(/[\s.!…]+$/, '')
  const lower = typed.toLowerCase()
  return [...new Set([raw, typed, lower, lower.charAt(0).toUpperCase() + lower.slice(1), lower.toUpperCase()])]
}

/** Đóng gói các mục từ. `deflate` do nơi gọi đưa vào vì chỉ script trên máy tính cần nén. */
export function packDictionary(entries, deflate, blockSize = 48 * 1024) {
  const groups = new Map()
  for (const entry of entries) {
    const key = termKey(entry._id)
    if (groups.has(key)) groups.get(key).push(entry)
    else groups.set(key, [entry])
  }
  const encoder = new TextEncoder()
  const blocks = []
  let lines = []
  let size = 0
  let first = ''
  const flush = () => {
    if (lines.length) blocks.push({ first, data: deflate(encoder.encode(lines.join('\n'))) })
    lines = []
    size = 0
  }
  // Mọi cách viết hoa của một từ nằm chung một khối.
  for (const key of [...groups.keys()].sort()) {
    if (!lines.length) first = key
    for (const entry of groups.get(key)) {
      const line = JSON.stringify(entry)
      lines.push(line)
      size += line.length
    }
    if (size >= blockSize) flush()
  }
  flush()

  const index = deflate(encoder.encode(JSON.stringify(blocks.map(({ first: key, data }) => [key, data.length]))))
  const output = new Uint8Array(HEADER + index.length + blocks.reduce((sum, { data }) => sum + data.length, 0))
  output.set(encoder.encode(MAGIC))
  new DataView(output.buffer).setUint32(4, index.length, true)
  output.set(index, HEADER)
  let offset = HEADER + index.length
  for (const { data } of blocks) {
    output.set(data, offset)
    offset += data.length
  }
  return output
}

/** Mở bộ từ điển. `read(offset, length)` trả về Uint8Array, có thể bất đồng bộ. */
export async function openDictionary(read) {
  const header = await read(0, HEADER)
  if (header.length < HEADER || strFromU8(header.slice(0, 4)) !== MAGIC) throw new Error('Tệp từ điển trên máy bị hỏng.')
  const indexLength = new DataView(header.buffer, header.byteOffset, HEADER).getUint32(4, true)
  let offset = HEADER + indexLength
  const blocks = JSON.parse(strFromU8(inflateSync(await read(HEADER, indexLength)))).map(([first, length]) => {
    const block = { first, offset, length }
    offset += length
    return block
  })
  const cache = new Map()

  const load = async (position) => {
    if (cache.has(position)) return cache.get(position)
    const block = blocks[position]
    const lines = strFromU8(inflateSync(await read(block.offset, block.length))).split('\n')
    const entries = new Map(lines.map((line) => JSON.parse(line)).map((entry) => [entry._id, entry]))
    if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value)
    cache.set(position, entries)
    return entries
  }

  return {
    async find(text) {
      const key = termKey(text)
      let low = 0
      let high = blocks.length - 1
      while (low < high) {
        const middle = Math.ceil((low + high) / 2)
        if (blocks[middle].first <= key) low = middle
        else high = middle - 1
      }
      if (!key || !blocks.length) return null
      const entries = await load(low)
      return dictionarySpellings(text).map((spelling) => entries.get(spelling)).find(Boolean) ?? null
    },
  }
}
