import { openDictionary } from '../logic/offlineDictionary.js'
import { matchCase, termKey } from '../logic/terms.js'

const APPROVED_KEY = 'nuti:v1:offline:approved'
const WORDS_KEY = 'nuti:v1:offline:words'
const REFRESH_AFTER = 10 * 60 * 1000

/**
 * Những gì cần để tra từ khi mất mạng: bộ từ điển nén, các bản đã duyệt và từ do quản trị viên soạn.
 * `dictionary` là phần riêng của từng ứng dụng: { prepare(), open() }, open() trả về hàm đọc tệp.
 */
export function createOffline({ storage, api, dictionary }) {
  let opened = null
  let syncedAt = 0
  let syncing = null

  const readJson = async (key, fallback) => {
    try {
      return JSON.parse(await storage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  }
  // Máy đầy bộ nhớ thì bỏ qua: bản lưu này chỉ để dùng khi mất mạng.
  const writeJson = async (key, value) => {
    try {
      await storage.setItem(key, JSON.stringify(value))
    } catch { /* giữ bản cũ */ }
  }

  const find = async (text) => {
    if (!dictionary) return { ready: false, entry: null }
    try {
      opened ??= dictionary.open().then(openDictionary)
      return { ready: true, entry: await (await opened).find(text) }
    } catch {
      opened = null
      return { ready: false, entry: null }
    }
  }

  return {
    /** Cùng dạng kết quả và cùng thứ tự ưu tiên với lookup trên máy chủ. */
    async lookup({ text, from }) {
      const [approved, words, { ready, entry }] = await Promise.all([
        readJson(APPROVED_KEY, {}),
        from === 'en' ? readJson(WORDS_KEY, []) : [],
        from === 'en' ? find(text) : { ready: true, entry: null },
      ])
      const key = termKey(text)
      const id = `${from}:${key}`
      const published = words.find((word) => word.status === 'published' && termKey(word.word) === key)
      const details = {
        offline: true,
        ready,
        ipa: published?.ipa || entry?.ipa || '',
        entries: entry?.entries ?? [],
        form: entry?.form ?? null,
      }
      const answer = (source, result) => ({ ...details, source, text: result })
      if (Object.hasOwn(approved, id)) return answer('approved', approved[id])
      if (published?.meanings?.[0]) return answer('approved', matchCase(text, published.meanings[0]))
      const meaning = entry?.meaning ?? entry?.entries?.[0]?.meanings?.[0]
      if (meaning) return answer('dictionary', matchCase(text, meaning))
      return { ...details, source: null, text: null }
    },

    /** Tải từ điển (một lần) và danh sách bản đã duyệt mới nhất. Lỗi mạng thì lần sau thử lại. */
    sync({ force = false } = {}) {
      if (syncing) return syncing
      if (!api.getToken() || (!force && Date.now() - syncedAt < REFRESH_AFTER)) return Promise.resolve()
      syncing = Promise.all([
        api.request('/api/functions/approved', { method: 'POST', body: {} }).then(({ items }) => writeJson(APPROVED_KEY, Object.fromEntries(items))),
        dictionary?.prepare(),
      ])
        .then(() => { syncedAt = Date.now() })
        .catch(() => {})
        .finally(() => { syncing = null })
      return syncing
    },

    /** Bọc driver để danh sách từ của Nuti vẫn mở được khi mất mạng. */
    keepWords: (driver) => ({
      ...driver,
      async list(name) {
        if (name !== 'words') return driver.list(name)
        try {
          const items = await driver.list(name)
          await writeJson(WORDS_KEY, items)
          return items
        } catch (error) {
          const saved = error.offline ? await readJson(WORDS_KEY, null) : null
          if (saved) return saved
          throw error
        }
      },
    }),
  }
}
