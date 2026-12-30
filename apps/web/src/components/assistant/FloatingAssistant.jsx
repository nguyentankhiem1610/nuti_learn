import { useNuti } from '@nuti/shared/react'
import { assistantNotice, assistantSuggestions, getAssistantReply } from '@nuti/shared'
import { Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

const SIZE = 76
const GAP = 8
/** Phần còn thấy khi linh vật nép vào mép màn hình. */
const PEEK = 24
const CONTROLS = 'button, a[href], input, select, [role="button"]'
const STORAGE_KEY = 'nuti:assistant-position'

const clamp = (value, min, max) => Math.max(min, Math.min(value, Math.max(min, max)))
const fitPosition = ({ x, y }) => ({
  x: clamp(x, GAP, window.innerWidth - SIZE - GAP),
  y: clamp(y, GAP, window.innerHeight - SIZE - GAP),
})

function initialPosition() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) return fitPosition(saved)
  } catch { /* Trình duyệt có thể chặn lưu trữ. */ }
  return fitPosition({ x: window.innerWidth - SIZE - 20, y: window.innerHeight - SIZE - (window.innerWidth < 1024 ? 124 : 24) })
}

function savePosition(position) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(position)) } catch { /* Tiếp tục dùng vị trí trong phiên. */ }
}

/** Linh vật có đang che một phần đáng kể của nút nào không. Thẻ lớn chỉ bị che một góc thì không tính. */
function coversControl({ x, y }, launcher) {
  return [...document.querySelectorAll(CONTROLS)].some((control) => {
    if (control === launcher) return false
    const box = control.getBoundingClientRect()
    const width = Math.min(x + SIZE, box.right) - Math.max(x, box.left)
    const height = Math.min(y + SIZE, box.bottom) - Math.max(y, box.top)
    return width > 0 && height > 0 && width * height > box.width * box.height * 0.02 && box.width * box.height < 60000
      && control.checkVisibility({ visibilityProperty: true })
  })
}

/** Theo dõi khi cuộn, đổi cỡ cửa sổ hoặc trang thay đổi, để linh vật nép sang mép thay vì che nút. */
function useCovering(position, launcher, enabled) {
  const [covering, setCovering] = useState(false)
  useEffect(() => {
    if (!enabled) return undefined
    let timer = null
    const check = () => {
      timer = null
      setCovering(coversControl(position, launcher.current))
    }
    const schedule = () => { timer ??= setTimeout(check, 120) }
    schedule()
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
    }
  }, [position, launcher, enabled])
  return enabled && covering
}

function panelBounds(position, viewport) {
  const gap = 12
  const width = Math.min(360, viewport.width - gap * 2)
  const height = Math.min(460, viewport.height - gap * 2)
  const above = position.y - gap * 2
  const below = viewport.height - position.y - SIZE - gap * 2
  const left = position.x - gap * 2
  const right = viewport.width - position.x - SIZE - gap * 2
  const x = clamp(position.x + SIZE - width, gap, viewport.width - width - gap)

  if (Math.max(above, below) >= Math.min(height, 220)) {
    const useAbove = above >= height || (below < height && above >= below)
    const actualHeight = Math.min(height, useAbove ? above : below)
    return { left: x, top: useAbove ? position.y - gap - actualHeight : position.y + SIZE + gap, width, height: actualHeight }
  }
  const useLeft = left >= right
  const actualWidth = Math.min(width, useLeft ? left : right)
  if (actualWidth >= 180) {
    return {
      left: useLeft ? position.x - gap - actualWidth : position.x + SIZE + gap,
      top: clamp(position.y, gap, viewport.height - height - gap),
      width: actualWidth, height,
    }
  }
  return { left: gap, top: gap, width, height, hideLauncher: true }
}

export function FloatingAssistant() {
  const nuti = useNuti()
  const [position, setPosition] = useState(initialPosition)
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))
  const [open, setOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Chào bạn! Mình giúp bạn tra từ và luyện tiếng Anh nhé.' }])
  const positionRef = useRef(position)
  const drag = useRef(null)
  const moved = useRef(false)
  const launcher = useRef(null)
  const input = useRef(null)
  const end = useRef(null)
  const sending = useRef(false)

  const moveTo = (next) => {
    const fitted = fitPosition(next)
    positionRef.current = fitted
    setPosition(fitted)
    return fitted
  }

  useEffect(() => {
    const resize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
      const next = fitPosition(positionRef.current)
      positionRef.current = next
      setPosition(next)
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useEffect(() => { if (open) input.current?.focus() }, [open])
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy, open])

  const close = () => {
    setOpen(false)
    launcher.current?.focus()
  }

  const pointerDown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: positionRef.current }
    moved.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const pointerMove = (event) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (Math.hypot(dx, dy) > 5 && !moved.current) {
      moved.current = true
      setDragging(true)
    }
    if (moved.current) moveTo({ x: current.origin.x + dx, y: current.origin.y + dy })
  }

  const pointerEnd = (event) => {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    if (moved.current) savePosition(positionRef.current)
  }

  const launcherKeyDown = (event) => {
    const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const offset = offsets[event.key]
    if (offset) {
      event.preventDefault()
      const step = event.shiftKey ? 40 : 12
      savePosition(moveTo({ x: positionRef.current.x + offset[0] * step, y: positionRef.current.y + offset[1] * step }))
    } else if (event.key === 'Escape') close()
  }

  const send = async (value) => {
    const text = value.trim()
    if (!text || sending.current) return
    sending.current = true
    setDraft('')
    setMessages((items) => [...items, { role: 'user', text }])
    setBusy(true)
    try {
      const reply = await getAssistantReply(text, nuti, messages.slice(1))
      setMessages((items) => [...items, { role: 'assistant', ...reply }])
    } catch {
      setMessages((items) => [...items, { role: 'assistant', text: 'Mình chưa kết nối được dữ liệu. Bạn thử lại nhé.' }])
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  const { hideLauncher, ...bounds } = panelBounds(position, viewport)
  const tucked = useCovering(position, launcher, !open && !dragging)
  const tuckedLeft = position.x + SIZE / 2 < viewport.width / 2 ? PEEK - SIZE : viewport.width - PEEK

  return (
    <>
      {open && (
        <section
          role="dialog" aria-label="Trợ lý Nuti"
          onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); close() } }}
          className="fixed z-[60] flex flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-ink shadow-overlay"
          style={bounds}
        >
          <header className="flex shrink-0 items-center gap-3 border-b-2 border-line px-4 py-3">
            <img src={`${import.meta.env.BASE_URL}nuti-assistant.png`} alt="" className="size-9 object-contain" />
            <h2 className="flex-1 font-semibold">Trợ lý Nuti</h2>
            <button type="button" onClick={close} aria-label="Đóng trợ lý" className="rounded-lg p-2 hover:bg-sunken"><X size={18} /></button>
          </header>
          <div role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? 'ml-8 rounded-2xl bg-primary px-3 py-2 text-on-primary' : 'mr-8 rounded-2xl bg-sunken px-3 py-2'}>
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                {message.link && <Link to={message.link.to} onClick={close} className="mt-2 inline-block font-medium text-primary underline">{message.link.label}</Link>}
              </div>
            ))}
            {messages.length === 1 && <div className="flex flex-wrap gap-2">
              {assistantSuggestions.map((item) => <button key={item} type="button" onClick={() => send(item)} className="rounded-control border-2 border-line px-3 py-1.5 font-semibold text-left hover:bg-sunken">{item}</button>)}
            </div>}
            {messages.length === 1 && nuti.askAssistant && <p className="text-xs text-muted">{assistantNotice}</p>}
            {busy && <p className="text-muted">Đang suy nghĩ…</p>}
            <div ref={end} />
          </div>
          <form className="flex shrink-0 gap-2 border-t-2 border-line p-3" onSubmit={(event) => { event.preventDefault(); send(draft) }}>
            <input ref={input} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} placeholder="Nhập câu hỏi…" aria-label="Câu hỏi cho trợ lý" className="control min-w-0 flex-1 py-2" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Gửi" className="press rounded-control bg-primary px-3 text-on-primary [--edge:var(--nuti-primary-edge)] disabled:opacity-50"><Send size={18} /></button>
          </form>
        </section>
      )}
      {!(open && hideLauncher) && <button
        ref={launcher} type="button" aria-label="Trợ lý Nuti. Nhấn để mở, kéo hoặc dùng phím mũi tên để di chuyển."
        aria-expanded={open} onPointerDown={pointerDown} onPointerMove={pointerMove}
        onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
        onKeyDown={launcherKeyDown}
        onClick={(event) => {
          if (event.detail && moved.current) { moved.current = false; return }
          if (open) close()
          else setOpen(true)
        }}
        className={cn('fixed z-[61] touch-none select-none rounded-full cursor-grab active:cursor-grabbing', !dragging && 'transition-[left] duration-200')}
        style={{ left: tucked ? tuckedLeft : position.x, top: position.y, width: SIZE, height: SIZE }}
      >
        <img src={`${import.meta.env.BASE_URL}nuti-assistant.png`} alt="" draggable={false} className="pointer-events-none size-full object-contain drop-shadow-lg" />
      </button>}
    </>
  )
}
