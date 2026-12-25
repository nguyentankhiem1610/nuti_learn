import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { cn } from '../../utils/cn.js'
import { Button, IconButton } from './Button.jsx'

/** Dùng thẻ dialog gốc: trình duyệt tự giữ tiêu điểm và đóng bằng phím Esc. */
export function Dialog({ title, description, onClose, wide, children, footer }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onMouseDown={(event) => { if (event.target === ref.current) onClose() }}
      className={cn('m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded-card border border-line bg-surface p-0 text-body shadow-overlay', wide ? 'max-w-2xl' : 'max-w-md')}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <IconButton icon={X} label="Đóng" onClick={onClose} className="-mr-2 -mt-1.5" />
        </header>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-line bg-canvas px-5 py-3.5">{footer}</footer>}
      </div>
    </dialog>
  )
}

export function ConfirmDialog({ title, description, confirmLabel = 'Xóa', success, onConfirm, onClose }) {
  const { busy, run } = useAction()
  const confirm = async () => {
    if ((await run(onConfirm, success)).ok) onClose()
  }
  return (
    <Dialog title={title} onClose={onClose} footer={(
      <>
        <Button variant="secondary" onClick={onClose}>Hủy</Button>
        <Button variant="danger" loading={busy} onClick={confirm}>{confirmLabel}</Button>
      </>
    )}>
      <p className="text-[15px]">{description}</p>
    </Dialog>
  )
}
