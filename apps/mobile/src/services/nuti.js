import AsyncStorage from '@react-native-async-storage/async-storage'
import { createNuti } from '@nuti/shared'

export const nuti = createNuti({
  storage: AsyncStorage,
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
})
