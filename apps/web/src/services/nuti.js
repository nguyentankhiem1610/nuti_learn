import { createNuti } from '@nuti/shared'

export const nuti = createNuti({
  storage: window.localStorage,
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  redirectUrl: (path) => `${window.location.origin}${path}`,
})
