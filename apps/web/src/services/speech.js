import { ACCENT_KEY, baseLanguage, missingVoiceMessage, pickVoice, speechChunks, validAccent } from '@nuti/shared'

const synth = window.speechSynthesis

export const canSpeak = Boolean(synth && window.SpeechSynthesisUtterance)

export const getAccent = () => validAccent(localStorage.getItem(ACCENT_KEY))
export const saveAccent = (accent) => localStorage.setItem(ACCENT_KEY, accent)

const wantedLang = (lang) => (baseLanguage(lang) === 'en' ? getAccent() : lang)
const voiceFor = (voices, lang) => pickVoice(voices, lang, { online: navigator.onLine })

// Chrome và Edge tải danh sách giọng sau khi trang mở, nên gọi sớm một lần để lúc bấm nghe là có sẵn.
if (canSpeak) synth.getVoices()

/** Chờ danh sách giọng, tối đa một giây; vài trình duyệt không bao giờ công bố danh sách. */
function whenVoicesReady() {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      synth.removeEventListener?.('voiceschanged', finish)
      resolve(synth.getVoices())
    }
    const timer = setTimeout(finish, 1000)
    synth.addEventListener?.('voiceschanged', finish)
  })
}

/** Giọng sẽ dùng cho ngôn ngữ này trên máy đang mở, hoặc null. */
export async function findVoice(lang) {
  if (!canSpeak) return null
  const ready = synth.getVoices()
  return voiceFor(ready.length ? ready : await whenVoicesReady(), wantedLang(lang))
}

let turn = 0
let queue = [] // Giữ tham chiếu: Chrome có thể dọn mất lượt đọc và không báo khi đọc xong.

/** Đọc văn bản bằng giọng tự nhiên nhất đúng ngôn ngữ mà máy có. */
export function speak(text, { lang = 'en-US', rate = 0.95, onEnd, onError } = {}) {
  const mine = ++turn
  synth.cancel()
  const target = wantedLang(lang)
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    onEnd?.()
  }

  const start = (voices) => {
    if (mine !== turn) return end()
    const voice = voiceFor(voices, target)
    if (voices.length && !voice) {
      end()
      onError?.(missingVoiceMessage(target))
      return
    }
    queue = speechChunks(text).map((chunk) => {
      const utterance = new SpeechSynthesisUtterance(chunk)
      utterance.lang = voice?.lang.replace('_', '-') ?? target
      utterance.rate = rate
      if (voice) utterance.voice = voice
      utterance.onerror = end
      return utterance
    })
    if (!queue.length) return end()
    queue.at(-1).onend = end
    for (const utterance of queue) synth.speak(utterance)
  }

  // Safari trên iPhone chỉ cho đọc ngay trong lượt chạm, nên có danh sách rồi thì không chờ.
  const ready = synth.getVoices()
  if (ready.length) start(ready)
  else whenVoicesReady().then(start)
}

export function stopSpeaking() {
  turn += 1
  synth?.cancel()
}
