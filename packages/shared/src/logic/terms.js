const MAX_WORDS = 5
const MAX_LENGTH = 60

/** Khóa tra chung: không phân biệt hoa thường, khoảng trắng thừa và dấu kết câu. */
export const termKey = (text = '') =>
  text.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().replace(/[\s.!…]+$/, '')

/**
 * Chỉ từ và cụm từ ngắn mới được lưu dùng chung.
 * Câu dài, số, email, địa chỉ web và cụm có chữ hoa ở giữa (thường là tên riêng) có thể là thông tin riêng tư.
 */
export function isShareableTerm(text = '') {
  const value = text.normalize('NFC').trim()
  return value.length > 0 && value.length <= MAX_LENGTH
    && value.split(/\s+/).length <= MAX_WORDS
    && /^\p{L}[\p{L}\p{M}\s'’-]*[.!…]*$/u.test(value)
    && !/\n/.test(value)
    && !/\p{Lu}/u.test(value.slice(1))
}

/** Viết hoa chữ đầu của nghĩa khi người dùng cũng viết hoa. */
export const matchCase = (source, text) =>
  (/^\p{Lu}/u.test(source.trim()) ? text.charAt(0).toUpperCase() + text.slice(1) : text)

export const translationSources = {
  approved: { label: 'Đã duyệt', tone: 'accent' },
  dictionary: { label: 'Từ điển', tone: 'secondary' },
  machine: { label: 'Máy dịch', tone: 'neutral' },
  saved: { label: 'Máy dịch, đã lưu sẵn', tone: 'neutral' },
  history: { label: 'Lấy từ lịch sử của bạn', tone: 'neutral' },
}

export const wordClasses = {
  noun: 'danh từ', verb: 'động từ', adj: 'tính từ', adv: 'trạng từ', prep: 'giới từ', conj: 'liên từ', pron: 'đại từ', intj: 'thán từ',
  name: 'tên riêng', num: 'số từ', det: 'từ hạn định', article: 'mạo từ', phrase: 'cụm từ', proverb: 'tục ngữ', abbrev: 'viết tắt',
  contraction: 'dạng rút gọn', particle: 'tiểu từ', adjective: 'tính từ', adverb: 'trạng từ', 'phrasal verb': 'cụm động từ',
}

export const dictionaryCredit = { label: 'Nguồn: Wiktionary, giấy phép CC BY-SA 4.0', url: 'https://vi.wiktionary.org' }
/** Nhãn từ loại của một mục từ, ví dụ "danh từ, động từ". */
export const classesOf = (entry) => [...new Set(entry.entries.map((item) => wordClasses[item.pos]).filter(Boolean))].join(', ')
export const meaningOf = (entry) => entry.meaning ?? entry.entries[0]?.meanings[0] ?? ''

export const offlineHint = 'Đang không có mạng. Kết quả lấy từ từ điển trên máy.'
export const offlineEmpty = ({ ready }) => (ready
  ? 'Từ này chưa có trong từ điển trên máy. Hãy kết nối mạng để tìm thêm.'
  : 'Không có mạng và từ điển chưa kịp tải về máy. Hãy kết nối mạng rồi thử lại.')

export const reportStatuses = {
  pending: { label: 'Chờ duyệt', tone: 'warning' }, approved: { label: 'Đã duyệt', tone: 'accent' }, rejected: { label: 'Không dùng', tone: 'neutral' },
}
