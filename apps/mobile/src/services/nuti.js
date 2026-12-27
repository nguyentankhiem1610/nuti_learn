import AsyncStorage from '@react-native-async-storage/async-storage'
import { createNuti } from '@nuti/shared'
import { AppState } from 'react-native'
import { offlineDictionary } from './offlineDictionary.js'

export const nuti = createNuti({
  storage: AsyncStorage,
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
  translateUrl: process.env.EXPO_PUBLIC_TRANSLATE_URL,
  offlineDictionary,
})

AppState.addEventListener('change', (state) => { if (state === 'active') nuti.reconnect() })
