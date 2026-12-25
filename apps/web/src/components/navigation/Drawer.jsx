import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { IconButton, Logo } from '../ui/index.js'

export function Drawer({ onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-label="Menu" onCancel={(event) => { event.preventDefault(); onClose() }}
      onMouseDown={(event) => { if (event.target === ref.current) onClose() }}
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface p-0 text-body shadow-overlay">
      <div className="flex h-full flex-col p-4">
        <div className="mb-5 flex items-center justify-between"><Logo /><IconButton icon={X} label="Đóng menu" onClick={onClose} /></div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  )
}
