import * as Speech from 'expo-speech'
import { notify } from './feedback.js'

export async function speak(text, language = 'en-US') {
  await Speech.stop()
  Speech.speak(text.slice(0, Speech.maxSpeechInputLength), {
    language, rate: 0.92, onError: () => notify('Máy chưa có giọng đọc cho ngôn ngữ này.'),
  })
}
