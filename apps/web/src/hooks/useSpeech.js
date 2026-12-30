import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../contexts/ToastContext.jsx'
import { canSpeak, speak, stopSpeaking } from '../services/speech.js'

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const toast = useToast()
  useEffect(() => stopSpeaking, [])

  const toggle = useCallback((text, options) => {
    if (!canSpeak) return toast.error('Trình duyệt này chưa hỗ trợ đọc văn bản.')
    if (speaking) {
      stopSpeaking()
      return setSpeaking(false)
    }
    setSpeaking(true)
    speak(text, { ...options, onEnd: () => setSpeaking(false), onError: toast.error })
  }, [speaking, toast])

  return { speaking, toggle }
}
