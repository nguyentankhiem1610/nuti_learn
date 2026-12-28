import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { cn } from '../../utils/cn.js'
import { Button, IconButton } from './Button.jsx'

/**
 * Dùng thẻ dialog gốc để trình duyệt tự giữ tiêu điểm.
 * Đã gõ hay chọn gì trong khung thì bấm ra ngoài hoặc phím Esc không đóng nữa, để không mất nội dung.
 */
export function Dialog({ title, description, onClose, wide, children, footer }) {
  const ref = useRef(null)
  const edited = useRef(false)
  const titleId = useId()
  const dismiss = () => { if (!edited.current) onClose() }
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
      onInput={() => { edited.current = true }}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); dismiss() } }}
      onCancel={(event) => { event.preventDefault(); dismiss() }}
      onMouseDown={(event) => { if (event.target === ref.current) dismiss() }}
      className={cn('m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded-card border-2 border-line bg-surface p-0 text-body shadow-overlay', wide ? 'max-w-2xl' : 'max-w-md')}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b-2 border-line px-5 py-4">
          <div>
            <h2 id={titleId} className="text-xl font-bold">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <IconButton icon={X} label="Đóng" onClick={onClose} className="-mr-2 -mt-1.5" />
        </header>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t-2 border-line px-5 py-4">{footer}</footer>}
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
