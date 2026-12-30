import AsyncStorage from '@react-native-async-storage/async-storage'
import { ACCENT_KEY, baseLanguage, missingVoiceMessage, pickVoice, sameRegion, validAccent } from '@nuti/shared'
import * as Speech from 'expo-speech'
import { Platform } from 'react-native'
import { notify } from './feedback.js'

export const getAccent = async () => validAccent(await AsyncStorage.getItem(ACCENT_KEY).catch(() => null))
export const saveAccent = (accent) => AsyncStorage.setItem(ACCENT_KEY, accent)

const wantedLang = async (language) => (baseLanguage(language) === 'en' ? getAccent() : language)

let known = []
/** Tìm trong danh sách đã nhớ trước; không có đúng giọng thì hỏi lại máy, vì người dùng có thể vừa cài thêm giọng. */
async function voiceFor(lang) {
  const cached = pickVoice(known, lang)
  if (cached && sameRegion(cached, lang)) return cached
  known = await Speech.getAvailableVoicesAsync().catch(() => [])
  return pickVoice(known, lang)
}

/** Giọng sẽ dùng cho ngôn ngữ này trên máy, hoặc null. */
export const findVoice = async (language) => voiceFor(await wantedLang(language))

// expo-speech trên Android chỉ nhận mã ngôn ngữ trần ("en"). Đưa "en-US" thì nó báo lỗi ngầm
// và đọc bằng ngôn ngữ của máy, tức là đọc từ tiếng Anh bằng giọng Việt. Vùng do `voice` quyết định.
const languageOption = (lang) => (Platform.OS === 'android' ? baseLanguage(lang) : lang)

let turn = 0
export async function speak(text, language = 'en-US') {
  const mine = ++turn
  await Speech.stop()
  const lang = await wantedLang(language)
  const voice = await voiceFor(lang)
  if (mine !== turn) return
  if (known.length && !voice) return notify(missingVoiceMessage(lang))
  Speech.speak(text.slice(0, Speech.maxSpeechInputLength), {
    language: languageOption(voice?.language ?? lang),
    voice: voice?.identifier,
    rate: 0.92,
    onError: () => notify('Chưa đọc được. Hãy kiểm tra giọng đọc trong cài đặt của máy.'),
  })
}
