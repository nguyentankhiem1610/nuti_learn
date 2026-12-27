import { createId, dictionarySpellings, isShareableTerm, matchCase, termKey } from '@nuti/shared'
import { collections } from '@nuti/shared/schema'

/** Từ điển nền, kho bản dịch dùng chung và các báo cáo dịch sai. Không nằm trong /api/collections. */
export const DICTIONARY = 'dictionary'
export const MEMORY = 'translation_memory'
export const REPORTS = 'translation_reports'

const MAX_TEXT = 5000
const MAX_NOTE = 500
const MAX_PENDING = 50
const MAX_MACHINE = 100_000
const MAX_LISTED = 300
const MAX_APPROVED = 20_000

const memoryId = (from, text) => `${from}:${termKey(text)}`
const now = () => new Date().toISOString()

export function createTerms({ db, translateUrl, fetchImpl = globalThis.fetch, HttpError }) {
  const memory = db.collection(MEMORY)
  const reports = db.collection(REPORTS)

  const readText = (value, label, max = MAX_TEXT) => {
    const text = typeof value === 'string' ? value.trim() : ''
    if (!text) throw new HttpError(400, `Nhập ${label}.`)
    if (text.length > max) throw new HttpError(400, `${label[0].toUpperCase()}${label.slice(1)} dài tối đa ${max} ký tự.`)
    return text
  }

  /** Ưu tiên đúng cách viết hoa ("Polish" khác "polish"), rồi đến dạng chữ thường. */
  const findInDictionary = async (text) => {
    const spellings = dictionarySpellings(text)
    const docs = await db.collection(DICTIONARY).find({ _id: { $in: spellings } }).toArray()
    return spellings.map((spelling) => docs.find((doc) => doc._id === spelling)).find(Boolean) ?? null
  }

  const findPublished = async (text) => {
    const key = termKey(text)
    const spellings = [...new Set([text.trim(), key, key.charAt(0).toUpperCase() + key.slice(1)])]
    return db.collection(collections.words).findOne({ status: 'published', word: { $in: spellings } })
  }

  const lookup = async ({ text, from }) => {
    const english = from === 'en' && isShareableLength(text)
    const [saved, published, entry] = await Promise.all([
      memory.findOne({ _id: memoryId(from, text) }),
      english ? findPublished(text) : null,
      english ? findInDictionary(text) : null,
    ])
    const details = {
      ipa: published?.ipa || entry?.ipa || '',
      entries: entry?.entries ?? [],
      form: entry?.form ?? null,
    }
    const answer = (source, result) => ({ ...details, source, text: result })
    if (saved?.status === 'approved') return answer('approved', saved.text)
    if (published?.meanings?.[0]) return answer('approved', matchCase(text, published.meanings[0]))
    if (entry?.meaning) return answer('dictionary', matchCase(text, entry.meaning))
    if (saved?.text) return answer('machine', matchCase(text, saved.text))
    return { ...details, source: null, text: null }
  }

  /** Tự hỏi máy dịch bằng token của người dùng rồi lưu, không nhận bản dịch do ứng dụng gửi lên. */
  const remember = async ({ text, from, authorization }) => {
    if (!translateUrl || !isShareableTerm(text) || (await lookup({ text, from })).text) return { saved: false }
    if ((await memory.estimatedDocumentCount()) >= MAX_MACHINE) return { saved: false }
    let result
    try {
      const response = await fetchImpl(`${translateUrl}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
        body: JSON.stringify({ text, from, to: from === 'en' ? 'vi' : 'en' }),
        signal: AbortSignal.timeout(50_000),
      })
      if (!response.ok) return { saved: false }
      result = String((await response.json()).text ?? '').trim()
    } catch {
      return { saved: false }
    }
    // Máy giữ nguyên từ gốc nghĩa là chưa dịch được, không lưu để lần sau thử lại.
    if (!result || result.length > 200 || termKey(result) === termKey(text)) return { saved: false }
    // $setOnInsert để không bao giờ đè lên bản đã duyệt.
    await memory.updateOne(
      { _id: memoryId(from, text) },
      { $setOnInsert: { from, source: text.trim(), text: result, status: 'machine', createdAt: now() } },
      { upsert: true },
    )
    return { saved: true }
  }

  const report = async ({ user, body, from }) => {
    const source = readText(body.text, 'câu gốc')
    const suggestion = readText(body.suggestion, 'bản dịch đúng')
    const result = typeof body.result === 'string' ? body.result.trim().slice(0, MAX_TEXT * 2) : ''
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, MAX_NOTE) : ''
    if (suggestion === result) throw new HttpError(400, 'Bản dịch đúng đang giống hệt bản bị báo sai.')
    const key = memoryId(from, source)
    const pending = await reports.find({ userId: user.id, status: 'pending' }).toArray()
    const same = pending.find((item) => item.key === key)
    if (same) {
      await reports.updateOne({ id: same.id }, { $set: { source, result, suggestion, note, createdAt: now() } })
      return { id: same.id }
    }
    if (pending.length >= MAX_PENDING) throw new HttpError(429, `Bạn đang có ${MAX_PENDING} báo cáo chờ duyệt. Hãy đợi quản trị viên xem bớt rồi gửi tiếp.`)
    const doc = { id: createId(), userId: user.id, userName: user.name, key, from, source, result, suggestion, note, status: 'pending', createdAt: now() }
    await reports.insertOne({ ...doc })
    return { id: doc.id }
  }

  /**
   * Bản đã duyệt để ứng dụng giữ trên máy, dùng khi mất mạng: [["en:fast", "nhanh"], ...].
   * Chỉ gồm từ và cụm ngắn. Câu dài có thể là văn bản riêng của người báo nên không đưa vào danh sách.
   */
  const listApproved = async () => {
    const docs = await memory.find({ status: 'approved' }).sort({ createdAt: -1 }).limit(MAX_APPROVED).toArray()
    return { items: docs.filter((doc) => isShareableTerm(doc.source)).map((doc) => [doc._id, doc.text]) }
  }

  const listReports = async () => {
    const docs = await reports.find({}).sort({ createdAt: -1 }).limit(MAX_LISTED).toArray()
    return docs.map(({ _id, userId: _userId, key: _key, ...item }) => item)
  }

  /** Duyệt thì thay bản dịch cho mọi người. Bỏ duyệt thì gỡ đúng bản mà báo cáo này đã đưa vào. */
  const review = async ({ id, body, admin }) => {
    const item = await reports.findOne({ id })
    if (!item) throw new HttpError(404, 'Báo cáo này không còn tồn tại.')
    if (!['approved', 'rejected'].includes(body.status)) throw new HttpError(400, 'Trạng thái không hợp lệ.')
    const patch = { status: body.status, reviewedBy: admin.id, reviewedAt: now() }
    if (body.status === 'approved') {
      patch.suggestion = readText(body.suggestion ?? item.suggestion, 'bản dịch đúng')
      await memory.replaceOne(
        { _id: item.key },
        { _id: item.key, from: item.from, source: item.source, text: patch.suggestion, status: 'approved', reportId: id, createdAt: patch.reviewedAt },
        { upsert: true },
      )
    } else {
      await memory.deleteOne({ _id: item.key, reportId: id })
    }
    await reports.updateOne({ id }, { $set: patch })
    const { _id, userId: _userId, key: _key, ...result } = { ...item, ...patch }
    return result
  }

  return { lookup, remember, report, listApproved, listReports, review, readText }
}

const isShareableLength = (text) => text.length <= 80 && !text.includes('\n')
