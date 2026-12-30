/** Giọng tiếng Anh người học chọn được; giá trị đầu là mặc định. */
export const accentOptions = [{ value: 'en-US', label: 'Anh Mỹ' }, { value: 'en-GB', label: 'Anh Anh' }]
export const ACCENT_KEY = 'nuti:accent'
export const validAccent = (value) => (accentOptions.some((item) => item.value === value) ? value : accentOptions[0].value)

const languageNames = { en: 'tiếng Anh', vi: 'tiếng Việt' }
export const baseLanguage = (code = '') => code.toLowerCase().split(/[-_]/)[0]
export const missingVoiceMessage = (lang) =>
  `Máy này chưa có giọng đọc ${languageNames[baseLanguage(lang)] ?? 'cho ngôn ngữ này'}. Hãy thêm giọng trong cài đặt giọng nói của máy rồi mở lại Nuti.`

const region = (code = '') => code.toLowerCase().replaceAll('_', '-').split('-').find((part, index) => index > 0 && /^([a-z]{2}|\d{3})$/.test(part)) ?? ''

// Giọng đùa vui và giọng tổng hợp kiểu cũ của macOS, iOS: đọc được nhưng không dùng để học phát âm.
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe organ|fred|junior|kathy|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b|eloquence|speech\.synthesis\.voice\.(?!compact|enhanced|premium)/i

function naturalness({ name = '', identifier = '', voiceURI = '', quality, localService, default: isDefault }, online) {
  const id = `${name} ${identifier} ${voiceURI}`
  // "-network" là giọng Android và localService === false là giọng trình duyệt cần có mạng.
  const needsNetwork = localService === false || /-network\b/i.test(id)
  let score = 0
  if (NOVELTY.test(id)) score -= 100
  if (needsNetwork && !online) score -= 2000 // Chắc chắn im lặng, nên giọng vùng khác vẫn hơn.
  if (/\b(natural|neural|premium)\b/i.test(id)) score += 40
  else if (/\bgoogle\b/i.test(name) || /\b(enhanced|siri)\b/i.test(id) || quality === 'Enhanced') score += 30
  // Android: "en-us-x-iol-local" chạy không cần mạng; "en-US-language" là giọng mặc định của máy cho ngôn ngữ đó.
  if (/-language$/i.test(identifier)) score += 4
  else if (/-network$/i.test(identifier)) score -= 4
  if (/\b(samantha|daniel)\b/i.test(name)) score += 2
  if (isDefault) score += 1
  return score
}

/**
 * Chọn giọng tự nhiên nhất đúng ngôn ngữ, ưu tiên đúng vùng (Mỹ hay Anh).
 * Trả về null khi máy không có giọng của ngôn ngữ đó: đọc bằng giọng tiếng khác là dạy sai phát âm.
 */
export function pickVoice(voices, lang, { online = true } = {}) {
  const wanted = region(lang)
  const regionScore = (code) => {
    if (region(code) === wanted) return 1000
    // Không có đúng vùng thì lấy Anh Mỹ hoặc Anh Anh trước các vùng khác.
    return ['us', 'gb'].includes(region(code)) ? 200 : 0
  }
  let best = null
  let bestScore = -Infinity
  for (const voice of voices) {
    const code = voice.lang ?? voice.language
    if (baseLanguage(code) !== baseLanguage(lang)) continue
    const score = regionScore(code) + naturalness(voice, online)
    if (score > bestScore) [best, bestScore] = [voice, score]
  }
  return best
}

/** Giọng tìm được có đúng vùng đã chọn không, để báo khi phải dùng tạm giọng vùng khác. */
export const sameRegion = (voice, lang) => region(voice?.lang ?? voice?.language) === region(lang)

/** Cắt văn bản dài theo câu: vài giọng của Chrome tự ngừng khi một lượt đọc kéo dài quá khoảng 15 giây. */
export function speechChunks(text, max = 180) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean ? [clean] : []
  const pieces = clean.split(/(?<=[.!?…;:]["”’)]?) /).flatMap((sentence) => {
    const parts = []
    let rest = sentence
    while (rest.length > max) {
      const head = rest.slice(0, max)
      const at = Math.max(head.lastIndexOf(', ') + 1, 0) || head.lastIndexOf(' ')
      const cut = at > 0 ? at : max
      parts.push(rest.slice(0, cut).trim())
      rest = rest.slice(cut).trim()
    }
    return rest ? [...parts, rest] : parts
  })
  // Gộp các câu ngắn để không ngắt nhịp sau "Mr." hay "3."
  return pieces.reduce((chunks, piece) => {
    const last = chunks.at(-1)
    if (last && last.length + piece.length < max) chunks[chunks.length - 1] = `${last} ${piece}`
    else chunks.push(piece)
    return chunks
  }, [])
}
