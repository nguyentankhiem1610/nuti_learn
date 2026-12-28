import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'

/** Bảng nổi gắn với nút mở. Đóng khi bấm ra ngoài, nhấn Esc hoặc chọn mục. */
export function Popover({ trigger, children, className, align = 'right' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => { if (!ref.current.contains(event.target)) setOpen(false) }
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      {trigger({ 'aria-expanded': open, onClick: () => setOpen(!open) })}
      {open && (
        <div className={cn('animate-enter absolute top-full z-30 mt-2 rounded-card border-2 border-line bg-surface shadow-raised', align === 'right' ? 'right-0' : 'left-0', className)}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

export const menuItem = 'flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-[15px] font-semibold text-body hover:bg-sunken hover:text-ink'
