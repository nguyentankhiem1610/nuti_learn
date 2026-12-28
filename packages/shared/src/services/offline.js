import { openDictionary } from '../logic/offlineDictionary.js'
import { accentDistance } from '../logic/accents.js'
import { hasAccent } from '../utils/text.js'
import { matchCase, termKey } from '../logic/terms.js'

const APPROVED_KEY = 'nuti:v1:offline:approved'
const WORDS_KEY = 'nuti:v1:offline:words'
const REFRESH_AFTER = 10 * 60 * 1000

/**
 * Phần nằm trên máy: hai bộ từ điển nén, các bản đã duyệt và từ do quản trị viên soạn.
 * Chiều Việt → Anh và trang Từ điển luôn đọc từ đây; chiều Anh → Việt chỉ dùng khi mất mạng.
 * `dictionary` là phần riêng của từng ứng dụng: { prepare(), open(from) }, open() trả về hàm đọc tệp.
 */
export function createOffline({ storage, api, dictionary }) {
  const opened = {}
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

  /** Mở một lần rồi giữ lại. Lỗi (thường là chưa tải xong) thì lần sau mở lại. */
  const open = (from) => {
    if (!dictionary) return Promise.reject(new Error('Bản này không có từ điển trên máy.'))
    opened[from] ??= dictionary.open(from).then(openDictionary).catch((error) => {
      delete opened[from]
      throw error
    })
    return opened[from]
  }

  /** `others` là các từ khác cũng có thể đúng khi người dùng gõ thiếu dấu. */
  const find = async (text, from) => {
    try {
      const source = await open(from)
      const entry = await source.find(text)
      // Gõ không dấu như "ban" thì có thể là "bạn" hay "bàn", nên vẫn gợi ý thêm dù đã có đúng từ đó.
      const guesses = from === 'vi' && (!entry || !hasAccent(text)) ? await source.guess(text) : []
      const best = entry ?? guesses[0] ?? null
      return { ready: true, entry: best, others: guesses.filter((guess) => guess !== best).slice(0, 5).map((guess) => guess._id) }
    } catch {
      return { ready: false, entry: null, others: [] }
    }
  }

  return {
    /** Cùng dạng kết quả và cùng thứ tự ưu tiên với lookup trên máy chủ. */
    async lookup({ text, from }) {
      const [approved, words, { ready, entry, others }] = await Promise.all([
        readJson(APPROVED_KEY, {}),
        from === 'en' ? readJson(WORDS_KEY, []) : [],
        find(text, from),
      ])
      const key = termKey(text)
      const id = `${from}:${key}`
      // Khác null khi từ đã gõ được hiểu là một từ khác, ví dụ "đăng nhâp" là "đăng nhập".
      const understood = from === 'vi' && entry && termKey(entry._id) !== key && accentDistance(text, entry._id) > 0 ? entry._id : null
      const meant = understood && `${from}:${termKey(understood)}`
      const published = words.find((word) => word.status === 'published' && termKey(word.word) === key)
      const details = {
        offline: true,
        ready,
        ipa: published?.ipa || entry?.ipa || '',
        entries: entry?.entries ?? [],
        form: entry?.form ?? null,
        understood,
        others,
      }
      const answer = (source, result) => ({ ...details, source, text: result })
      if (Object.hasOwn(approved, id)) return { ...answer('approved', approved[id]), understood: null, others: [] }
      if (meant && Object.hasOwn(approved, meant)) return answer('approved', approved[meant])
      if (published?.meanings?.[0]) return answer('approved', matchCase(text, published.meanings[0]))
      const meaning = entry?.meaning ?? entry?.entries?.[0]?.meanings?.[0]
      if (meaning) return answer('dictionary', matchCase(text, meaning))
      return { ...details, source: null, text: null }
    },

    /** Tìm trong cả bộ từ điển, xem search trong logic/offlineDictionary.js. */
    search: async (from, query, options) => {
      const source = await open(from)
      return { total: source.total, ...(await source.search(query, options)) }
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
