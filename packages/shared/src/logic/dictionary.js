import { fold, matches } from '../utils/text.js'

export const partsOfSpeech = {
  noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ', 'phrasal verb': 'cụm động từ',
}

/** Tên từ loại trong bộ từ điển lớn, ứng với bộ lọc của trang Từ điển. */
export const dictionaryClass = (pos) => ({ adjective: 'adj', adverb: 'adv' }[pos] ?? pos)

/** Từ bắt đầu bằng cụm tìm kiếm xếp trước, sau đó đến nghĩa tiếng Việt. */
export function searchWords(words, query, { pos, level, topic } = {}) {
  const needle = fold(query)
  const rank = (word) => {
    const key = fold(word.word)
    if (key === needle) return 0
    if (key.startsWith(needle)) return 1
    return key.includes(needle) ? 2 : 3
  }
  return words
    .filter((word) => (!pos || word.pos === pos) && (!level || word.level === level) && (!topic || word.topic === topic))
    .filter((word) => matches(query, word.word, ...word.meanings, ...word.synonyms))
    .sort((a, b) => (needle ? rank(a) - rank(b) : 0) || a.word.localeCompare(b.word))
}

export const relatedWords = (words, word, limit = 4) =>
  words.filter((item) => item.id !== word.id && item.topic === word.topic).slice(0, limit)
