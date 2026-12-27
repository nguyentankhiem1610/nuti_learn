import { createNuti } from '@nuti/shared'

export const nuti = createNuti({
  storage: window.localStorage,
  apiUrl: import.meta.env.VITE_API_URL,
  translateUrl: import.meta.env.VITE_TRANSLATE_URL,
  getInitialResetToken: () => new URLSearchParams(window.location.search).get('reset_token'),
  clearInitialResetToken: () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('reset_token')
    window.history.replaceState({}, '', url)
  },
})
