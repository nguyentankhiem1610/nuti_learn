import { createNuti } from '@nuti/shared'
import { offlineDictionary } from './offlineDictionary.js'

export const nuti = createNuti({
  storage: window.localStorage,
  apiUrl: import.meta.env.VITE_API_URL,
  translateUrl: import.meta.env.VITE_TRANSLATE_URL,
  offlineDictionary,
  getInitialResetToken: () => new URLSearchParams(window.location.search).get('reset_token'),
  clearInitialResetToken: () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('reset_token')
    window.history.replaceState({}, '', url)
  },
})

window.addEventListener('online', () => nuti.reconnect({ force: true }))
