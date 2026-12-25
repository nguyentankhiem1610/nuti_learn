import { normalizeAnswer } from './grade.js'

const everyday = [
  ['Hello.', 'Xin chào.'],
  ['How are you?', 'Bạn khỏe không?'],
  ['Thank you very much.', 'Cảm ơn bạn rất nhiều.'],
  ['Every day is a new opportunity to learn.', 'Mỗi ngày là một cơ hội mới để học hỏi.'],
  ['Consistent daily practice is the most effective way to build fluency and confidence in English.', 'Luyện tập đều đặn mỗi ngày là cách hiệu quả nhất để xây dựng sự lưu loát và tự tin trong tiếng Anh.'],
  ['If you practice every day, you will improve quickly.', 'Nếu bạn luyện tập mỗi ngày, bạn sẽ tiến bộ nhanh chóng.'],
  ['I have lived in Hanoi for five years.', 'Tôi đã sống ở Hà Nội được năm năm.'],
]

export const translationSamples = {
  en: [everyday[4][0], everyday[5][0], everyday[6][0]],
  vi: [everyday[3][1], 'Lịch của tôi kín đến thứ Năm.', 'Tôi biết ơn sự hỗ trợ của bạn.'],
}

export const splitSentences = (text) => text.match(/[^.?!\n]+[.?!]*|\n/g) ?? []

/**
 * Bộ dịch mẫu cho chế độ demo: chỉ dịch những câu có trong dữ liệu học.
 * Câu chưa biết được giữ nguyên và báo lại, không bịa bản dịch.
 */
export function createSampleTranslator({ words, lessons }) {
  const pairs = [
    ...everyday,
    ...words.map((word) => [word.example, word.exampleVi]),
    ...lessons.flatMap((lesson) => lesson.phrases.map((phrase) => [phrase.en, phrase.vi])),
    ...words.map((word) => [word.word, word.meanings[0]]),
  ]
  const index = { en: new Map(), vi: new Map() }
  for (const [en, vi] of pairs) {
    if (!index.en.has(normalizeAnswer(en))) index.en.set(normalizeAnswer(en), vi)
    if (!index.vi.has(normalizeAnswer(vi))) index.vi.set(normalizeAnswer(vi), en)
  }

  return (text, from) => {
    const missing = []
    const result = splitSentences(text).map((part) => {
      if (part === '\n' || !normalizeAnswer(part)) return part
      const hit = index[from].get(normalizeAnswer(part))
      if (hit) return part.startsWith(' ') ? ` ${hit}` : hit
      missing.push(part.trim())
      return part
    }).join('')
    const total = splitSentences(text).filter((part) => normalizeAnswer(part)).length
    return { result, missing, quality: !missing.length ? 'full' : missing.length < total ? 'partial' : 'none' }
  }
}

/** Các từ trong đoạn văn có sẵn trong từ điển. */
export function findKnownWords(text, words, limit = 6) {
  const tokens = ` ${normalizeAnswer(text)} `
  return words.filter((word) => tokens.includes(` ${normalizeAnswer(word.word)} `)).slice(0, limit)
}
