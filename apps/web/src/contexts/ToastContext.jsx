import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)
const icons = { success: CircleCheck, error: CircleAlert, info: Info }
const iconColors = { success: 'text-accent-ink', error: 'text-danger-ink', info: 'text-primary-ink' }
let nextId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => setToasts((list) => list.filter((item) => item.id !== id)), [])
  const show = useCallback((type, message) => {
    const id = ++nextId
    setToasts((list) => [...list.slice(-2), { id, type, message }])
    setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3500)
  }, [dismiss])
  const value = useMemo(() => ({
    success: (message) => show('success', message),
    error: (message) => show('error', message),
    info: (message) => show('info', message),
  }), [show])

  return (
    <ToastContext value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-28 z-50 flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end lg:bottom-6">
        {toasts.map(({ id, type, message }) => {
          const Icon = icons[type]
          return (
            <div key={id} className="animate-enter pointer-events-auto flex max-w-sm items-center gap-3 rounded-control border-2 border-line bg-surface py-2.5 pl-4 pr-2 text-sm font-medium text-ink shadow-raised">
              <Icon className={`size-5 shrink-0 ${iconColors[type]}`} aria-hidden />
              <span>{message}</span>
              <button type="button" onClick={() => dismiss(id)} className="rounded-lg p-1.5 text-muted hover:bg-sunken" aria-label="Đóng thông báo">
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext>
  )
}

export const useToast = () => useContext(ToastContext)
