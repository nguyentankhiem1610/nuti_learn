const synth = window.speechSynthesis

export const canSpeak = Boolean(synth && window.SpeechSynthesisUtterance)

/** Đọc văn bản bằng giọng có sẵn của trình duyệt. */
export function speak(text, { lang = 'en-US', rate = 0.95, onEnd } = {}) {
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = rate
  const voice = synth.getVoices().find((item) => item.lang.replace('_', '-') === lang)
  if (voice) utterance.voice = voice
  utterance.onend = onEnd
  utterance.onerror = onEnd
  synth.speak(utterance)
}

export const stopSpeaking = () => synth?.cancel()
