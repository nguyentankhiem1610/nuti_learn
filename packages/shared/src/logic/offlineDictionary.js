import { inflateSync, strFromU8 } from 'fflate'
import { fold } from '../utils/text.js'
import { accentDistance } from './accents.js'
import { termKey } from './terms.js'

/**
 * Bộ từ điển nén để dùng khi mất mạng: "NUTI", độ dài mục lục (4 byte), mục lục, rồi các khối đã nén.
 * Mỗi lần tra chỉ đọc và giải nén một khối nhỏ, nên điện thoại không phải giữ cả bộ trong bộ nhớ.
 */
const MAGIC = 'NUTI'
const HEADER = 8
const MAX_CACHED = 8
const CLASSIFIER = /^(?:con|cái|chiếc|quả|trái)\s+(.+)$/iu

/** Từ tiếng Việt xếp theo dạng bỏ dấu, để "đăng nhâp" và "dang nhap" nằm cạnh "đăng nhập". */
const keyOf = { en: termKey, vi: (text) => fold(termKey(text)) }

/** Các cách viết có thể khớp, ưu tiên đúng cách viết hoa đã gõ ("Polish" khác "polish"). */
export function dictionarySpellings(text) {
  const raw = text.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim()
  const typed = raw.replace(/[\s.!…]+$/, '')
  const lower = typed.toLowerCase()
  return [...new Set([raw, typed, lower, lower.charAt(0).toUpperCase() + lower.slice(1), lower.toUpperCase()])]
}

/**
 * Đóng gói các mục từ. `deflate` do nơi gọi đưa vào vì chỉ script trên máy tính cần nén.
 * `popular` là các từ thông dụng, xếp từ thông dụng nhất, để gợi ý "apple" trước "appal".
 */
export function packDictionary(entries, deflate, { from = 'en', popular = [], blockSize = 48 * 1024 } = {}) {
  const groups = new Map()
  for (const entry of entries) {
    const key = keyOf[from](entry._id)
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
  // Mọi cách viết của cùng một khóa nằm chung một khối.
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

  const index = deflate(encoder.encode(JSON.stringify({
    from,
    total: entries.length,
    popular,
    blocks: blocks.map(({ first: key, data }) => [key, data.length]),
  })))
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
  const parsed = JSON.parse(strFromU8(inflateSync(await read(HEADER, indexLength))))
  // Tệp tải về từ bản cũ chỉ có danh sách khối.
  const index = Array.isArray(parsed) ? { from: 'en', total: 0, popular: [], blocks: parsed } : parsed
  const toKey = keyOf[index.from]
  const popular = index.popular.map((word) => ({ word, key: toKey(word) }))
  const rank = new Map(index.popular.map((word, position) => [word, position]))
  let offset = HEADER + indexLength
  const blocks = index.blocks.map(([first, length]) => {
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

  /** Khối cuối cùng bắt đầu bằng khóa không lớn hơn `key`, tức là khối có thể chứa khóa đó. */
  const locate = (key) => {
    let low = 0
    let high = blocks.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if (blocks[middle].first <= key) low = middle
      else high = middle - 1
    }
    return low
  }

  const find = async (text) => {
    const key = toKey(text)
    if (!key || !blocks.length) return null
    const entries = await load(locate(key))
    return dictionarySpellings(text).map((spelling) => entries.get(spelling)).find(Boolean) ?? null
  }

  const popularity = (word) => rank.get(word) ?? popular.length

  return {
    from: index.from,
    total: index.total,
    find,

    /**
     * Tìm từ tiếng Việt gõ thiếu hoặc sai dấu nhẹ. Trả về các từ có thể đúng, hợp nhất trước.
     * Mảng rỗng nghĩa là không đủ chắc chắn, nên để máy dịch làm.
     */
    async guess(text) {
      const key = toKey(text)
      if (index.from !== 'vi' || !key || !blocks.length) return []
      const close = [...(await load(locate(key))).values()]
        .filter((entry) => toKey(entry._id) === key)
        .map((entry) => ({ entry, distance: accentDistance(text, entry._id) }))
        .filter(({ distance }) => distance < Infinity)
        .sort((a, b) => a.distance - b.distance || popularity(a.entry._id) - popularity(b.entry._id))
        .map(({ entry }) => entry)
      if (close.length) return close
      // "con mèo", "quả táo": bộ từ điển thường chỉ có "mèo", "táo".
      const noun = text.trim().match(CLASSIFIER)?.[1]
      const entry = noun && await find(noun)
      return entry?.entries[0]?.pos === 'noun' ? [entry] : []
    },

    /**
     * Liệt kê các từ bắt đầu bằng `query`: đúng từ đó, các từ thông dụng, rồi theo thứ tự chữ cái.
     * Không có `query` thì liệt kê từ chữ "a". `cursor` là giá trị `next` của lần gọi trước, `next` là null khi đã hết.
     */
    async search(query, { limit = 30, cursor = null, accept = () => true } = {}) {
      const prefix = toKey(query)
      const typed = query.trim()
      const matchesAccent = (word) => index.from !== 'vi' || !prefix || startsLike(typed, word)
      const items = []
      const leading = prefix ? popular.filter(({ word, key }) => key.startsWith(prefix) && matchesAccent(word)).slice(0, 12).map(({ word }) => word) : []
      const exact = prefix ? await find(query) : null
      const shown = new Set(leading)
      if (exact) shown.add(exact._id)

      if (!cursor) {
        if (exact && accept(exact)) items.push(exact)
        for (const word of leading) {
          if (word === exact?._id) continue
          const entry = (await load(locate(toKey(word)))).get(word)
          if (entry && accept(entry)) items.push(entry)
        }
      }

      const start = cursor ?? { block: locate(prefix || 'a'), skip: 0 }
      for (let block = start.block; block < blocks.length; block += 1) {
        if (prefix && blocks[block].first > prefix && !blocks[block].first.startsWith(prefix)) break
        const entries = [...(await load(block)).values()]
        for (let position = block === start.block ? start.skip : 0; position < entries.length; position += 1) {
          if (items.length >= limit) return { items, next: { block, skip: position } }
          const entry = entries[position]
          const key = toKey(entry._id)
          if (prefix ? !key.startsWith(prefix) : key < 'a') continue
          if (shown.has(entry._id) || !matchesAccent(entry._id) || !accept(entry)) continue
          items.push(entry)
        }
      }
      return { items, next: null }
    },
  }
}

/** Phần đầu của từ có khớp với những dấu người dùng đã gõ không: "bà" khớp "bàn" nhưng không khớp "bạn". */
const startsLike = (typed, word) => accentDistance(typed, [...word].slice(0, [...typed.normalize('NFC')].length).join(''), { partial: true }) < Infinity
