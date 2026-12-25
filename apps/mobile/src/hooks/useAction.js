import { useCallback, useState } from 'react'
import { haptics, notify } from '../services/feedback.js'

export function useAction() {
  const [busy, setBusy] = useState(false)
  const run = useCallback(async (task, success) => {
    setBusy(true)
    try {
      const result = await task()
      if (success) notify(success)
      return { ok: true, result }
    } catch (error) {
      haptics.error()
      notify(error.message || 'Có lỗi xảy ra. Hãy thử lại.')
      return { ok: false }
    } finally {
      setBusy(false)
    }
  }, [])
  return { busy, run }
}
