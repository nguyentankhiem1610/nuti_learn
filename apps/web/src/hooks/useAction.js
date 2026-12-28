import { useCallback, useState } from 'react'
import { useToast } from '../contexts/ToastContext.jsx'

/** Chạy thao tác bất đồng bộ, khóa nút khi đang chạy và báo kết quả. `success` là câu báo, hoặc hàm nhận kết quả. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const run = useCallback(async (task, success) => {
    setBusy(true)
    try {
      const result = await task()
      if (success) toast.success(typeof success === 'function' ? success(result) : success)
      return { ok: true, result }
    } catch (error) {
      toast.error(error.message || 'Có lỗi xảy ra. Hãy thử lại.')
      return { ok: false }
    } finally {
      setBusy(false)
    }
  }, [toast])
  return { busy, run }
}
