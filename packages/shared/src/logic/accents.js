import { fold } from '../utils/text.js'

const TONES = '\u0300\u0301\u0303\u0309\u0323'
const SHAPES = '\u0302\u0306\u031b'

/** Tách một âm tiết thành thanh và dấu của từng chữ, để "hoà" và "hòa" được coi là một. */
function readSyllable(syllable) {
  let tone = ''
  const shapes = []
  for (const mark of syllable.normalize('NFD').toLowerCase()) {
    if (TONES.includes(mark)) tone = mark
    else if (SHAPES.includes(mark)) shapes[shapes.length - 1] = mark
    else shapes.push(mark === 'đ' ? 'đ' : '')
  }
  return { tone, shapes }
}

/**
 * Từ đã gõ cách từ đúng bao xa, chỉ xét dấu tiếng Việt. 0 là giống hệt, Infinity là khác từ.
 * Thiếu dấu tính 1. Gõ sai dấu tính 3, và chỉ chấp nhận ở một âm tiết của cụm từ hai âm tiết trở lên:
 * "đằng nhập" còn đoán được, chứ "bán" và "bạn" là hai từ khác nhau.
 */
export function accentDistance(typed, word, { partial = false } = {}) {
  if (fold(typed) !== fold(word)) return Infinity
  const typedSyllables = typed.trim().split(/[\s-]+/)
  const wordSyllables = word.trim().split(/[\s-]+/)
  if (typedSyllables.length !== wordSyllables.length) return Infinity
  let distance = 0
  let wrong = 0
  typedSyllables.forEach((syllable, position) => {
    const a = readSyllable(syllable)
    const b = readSyllable(wordSyllables[position])
    const pairs = [[a.tone, b.tone], ...a.shapes.map((shape, at) => [shape, b.shapes[at] ?? ''])]
    let conflict = false
    for (const [mine, theirs] of pairs) {
      if (mine === theirs) continue
      if (!mine) distance += 1
      else {
        distance += 3
        conflict = true
      }
    }
    if (conflict) wrong += 1
  })
  const allowed = partial || typedSyllables.length < 2 ? 0 : 1
  return wrong > allowed ? Infinity : distance
}
