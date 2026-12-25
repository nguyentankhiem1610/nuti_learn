import AsyncStorage from '@react-native-async-storage/async-storage'
import { createNuti } from '@nuti/shared'

export const nuti = createNuti({
  storage: AsyncStorage,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  authOptions: { detectSessionInUrl: false },
})
