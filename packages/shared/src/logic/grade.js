export const questionTypes = {
  multiple_choice: 'Trắc nghiệm',
  fill_blank: 'Điền từ',
  matching: 'Nối từ',
  ordering: 'Sắp xếp câu',
  listening: 'Nghe',
  translation: 'Dịch câu',
}

const contractions = [
  [/\bi'm\b/g, 'i am'], [/\blet's\b/g, 'let us'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/'ve\b/g, ' have'],
  [/\b(he|she|it|that|what|where|how|who|there)'s\b/g, '$1 is'],
]

/** Bỏ khác biệt về hoa thường, dấu câu và dạng rút gọn trước khi so sánh. */
export function normalizeAnswer(value = '') {
  let text = String(value).toLowerCase().replace(/[’‘]/g, "'")
  for (const [pattern, replacement] of contractions) text = text.replace(pattern, replacement)
  return text.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()
}

export const acceptedAnswers = (question) => (question.answer ?? '').split('|').map((item) => item.trim()).filter(Boolean)

export function hasResponse(question, response) {
  if (question.type === 'matching') return question.pairs.every((pair) => response?.[pair.left])
  if (question.type === 'ordering') return response?.length === orderingTokens(question).length
  return Boolean(typeof response === 'string' && response.trim())
}

export function grade(question, response) {
  if (question.type === 'matching') return question.pairs.every((pair) => response?.[pair.left] === pair.right)
  const text = question.type === 'ordering' ? (response ?? []).map((token) => token.text).join(' ') : response
  return acceptedAnswers(question).some((answer) => normalizeAnswer(answer) === normalizeAnswer(text))
}

/** Bài đọc dài thì giao diện dành trọn bề ngang cho chữ. */
export const isPassage = (question) => (question.text ?? '').length > 160

/** Xáo trộn ổn định theo mã, để thứ tự không nhảy khi giao diện vẽ lại. */
export function stableShuffle(items, seed) {
  let state = [...String(seed)].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0
    const other = Math.floor((state / 2 ** 32) * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export const orderingTokens = (question) =>
  stableShuffle((acceptedAnswers(question)[0] ?? '').split(/\s+/).filter(Boolean).map((text, id) => ({ id, text })), question.id)

export const scoreMessage = (percent) => {
  if (percent === 100) return 'Hoàn hảo, bạn trả lời đúng tất cả!'
  if (percent >= 70) return 'Làm tốt lắm, giữ nhịp này nhé!'
  if (percent >= 40) return 'Khá ổn, xem lại các câu sai rồi thử lần nữa.'
  return 'Bài này hơi khó. Xem lại giải thích rồi làm lại nhé.'
}

const SCENE = /^Hình dung bức ảnh: (.+?) (Nghe bốn câu .+)$/s

/** Câu Part 1 lưu cả lời tả cảnh cho ứng dụng bản cũ. Có ảnh rồi thì tách lời tả ra khỏi yêu cầu, chỉ dùng làm chữ thay ảnh. */
export function pictureOf({ image, prompt }) {
  if (!image) return null
  const [, scene] = prompt.match(SCENE) ?? []
  return { src: image, title: scene ? 'Nhìn ảnh, nghe bốn câu và chọn câu tả đúng.' : prompt, alt: scene ?? 'Ảnh của câu hỏi' }
}

/** Lời giải thích riêng của một phương án, chuỗi rỗng nếu chưa có. */
export const noteOf = (question, option) => question.optionNotes?.find((item) => item.option === option)?.note ?? ''
