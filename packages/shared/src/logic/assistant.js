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

export async function getAssistantReply(input, { collections, translate }) {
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
    if (collections.words.getSnapshot().status !== 'ready') await collections.words.load()
    const state = collections.words.getSnapshot()
    if (state.error) throw new Error('Không tải được từ điển.')
    const matches = searchWords(state.items, lookup[1]).slice(0, 3)
    if (!matches.length) return { text: 'Mình chưa tìm thấy từ này trong từ điển.', link: destinations[3] }
    return { text: matches.map((word) => `${word.word} ${word.ipa ?? ''} · ${word.meanings.join(', ')}`).join('\n'), link: destinations[3] }
  }

  const destination = destinations.find((item) => item.terms.some((term) => normalized.includes(term)))
  if (destination) {
    const help = destination.to === '/app/flashcards'
      ? 'Mở Flashcard, xem từng thẻ rồi chọn mức độ bạn nhớ để Nuti lên lịch ôn tiếp.'
      : 'Bạn có thể mở trang này để tiếp tục.'
    return { text: help, link: destination }
  }
  return { text: 'Bạn có thể nhập “tra từ hello”, “dịch Hello” hoặc hỏi cách mở Flashcard, Khóa học và Bài tập.' }
}
