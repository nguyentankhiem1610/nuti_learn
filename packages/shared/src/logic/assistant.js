import { fold } from '../utils/text.js'
import { searchWords } from './dictionary.js'

const destinations = [
  { terms: ['flashcard', 'the tu', 'on tap'], label: 'Mở Flashcard', to: '/app/flashcards' },
  { terms: ['khoa hoc', 'bai hoc'], label: 'Mở Khóa học', to: '/app/courses' },
  { terms: ['bai tap', 'luyen tap'], label: 'Mở Bài tập', to: '/app/exercises' },
  { terms: ['tu dien', 'tra tu'], label: 'Mở Từ điển', to: '/app/dictionary' },
  { terms: ['dich'], label: 'Mở Dịch thuật', to: '/app/translate' },
]

export const assistantSuggestions = ['Tra từ hello', 'Cách ôn flashcard', 'Dịch Hello']

export const assistantNotice = 'Câu hỏi được gửi tới Gemini của Google. AI có thể sai, đừng nhập thông tin riêng tư.'

/** Người dùng muốn tới một trang, chứ không phải hỏi kiến thức có nhắc tới tên trang. */
const wantsPage = (normalized) => /^(mo|vao|toi|den|cach on|cach mo)\s|\bo dau\b/.test(normalized)

/**
 * `history` là các tin nhắn trước đó dạng { role, text }.
 * Từ có đúng trong từ điển và yêu cầu mở trang thì trả lời ngay trên máy, còn lại hỏi trợ lý thông minh.
 * Không hỏi được thì quay về cách trả lời theo mẫu.
 */
export async function getAssistantReply(input, nuti, history = []) {
  const { askAssistant } = nuti
  if (!askAssistant) return (await getSampleReply(input, nuti)) ?? help

  const text = input.trim()
  const normalized = fold(text)
  const local = (/^tra\s+từ\s/iu.test(text) && await findExactWord(text, nuti).catch(() => null))
    || (wantsPage(normalized) && openPage(normalized))
  if (local) return local
  try {
    return { text: await askAssistant({ text, history: history.slice(-8).map(({ role, text: said }) => ({ role, text: said })) }) }
  } catch (error) {
    const sample = await getSampleReply(input, nuti).catch(() => null)
    if (sample) return sample
    // 503: máy chủ chưa có khóa Gemini, trợ lý chỉ biết trả lời theo mẫu.
    return error.status === 503 ? help : { text: error.message }
  }
}

const help = { text: 'Bạn có thể nhập “tra từ hello”, “dịch Hello” hoặc hỏi cách mở Flashcard, Khóa học và Bài tập.' }

const describe = (word) => `${word.word} ${word.ipa ?? ''} · ${word.meanings.join(', ')}`

async function findWords(query, collections) {
  if (collections.words.getSnapshot().status !== 'ready') await collections.words.load()
  const state = collections.words.getSnapshot()
  if (state.error) throw new Error('Không tải được từ điển.')
  return searchWords(state.items, query)
}

async function findExactWord(text, { collections }) {
  const query = text.replace(/^tra\s+từ\s*[:：]?\s*/iu, '')
  const word = (await findWords(query, collections)).find((item) => fold(item.word) === fold(query))
  return word ? { text: describe(word), link: destinations[3] } : null
}

function openPage(normalized) {
  const destination = destinations.find((item) => item.terms.some((term) => normalized.includes(term)))
  if (!destination) return null
  const text = destination.to === '/app/flashcards'
    ? 'Mở Flashcard, xem từng thẻ rồi chọn mức độ bạn nhớ để Nuti lên lịch ôn tiếp.'
    : 'Bạn có thể mở trang này để tiếp tục.'
  return { text, link: destination }
}

/** Trả lời theo mẫu, không cần trợ lý thông minh. Trả về null khi không hiểu câu hỏi. */
async function getSampleReply(input, { collections, translate }) {
  const text = input.trim()
  const normalized = fold(text)
  if (/^(xin chao|chao|hello|hi)[!. ]*$/.test(normalized)) {
    return { text: 'Chào bạn! Mình có thể giúp tra từ, dịch Anh Việt và mở các trang học.' }
  }

  const translation = text.match(/^dịch(?:\s+(?:sang\s+)?(?:tiếng\s+)?(?:anh|việt))?\s*[:：]?\s+(.+)$/iu)
  if (translation) {
    const source = translation[1].trim()
    const from = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/iu.test(source) ? 'vi' : 'en'
    const result = await translate({ text: source, from, to: from === 'en' ? 'vi' : 'en' })
    if (result.quality === 'none') return { text: 'Bộ dịch hiện chưa có câu này. Bạn có thể thử một từ trong từ điển.', link: destinations[4] }
    return { text: result.quality === 'partial' ? `Bản dịch một phần ${result.result}` : result.result }
  }

  const lookup = text.match(/^(?:tra\s+từ|nghĩa\s+của|từ\s+vựng)\s*[:：]?\s+(.+)$/iu)
  if (lookup) {
    const matches = (await findWords(lookup[1], collections)).slice(0, 3)
    if (!matches.length) return { text: 'Mình chưa tìm thấy từ này trong từ điển.', link: destinations[3] }
    return { text: matches.map(describe).join('\n'), link: destinations[3] }
  }

  return openPage(normalized)
}
