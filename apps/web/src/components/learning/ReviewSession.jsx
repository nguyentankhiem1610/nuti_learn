import { previewInterval, ratings } from '@nuti/shared'
import { useNuti } from '@nuti/shared/react'
import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { cn } from '../../utils/cn.js'
import { Button, Card, EmptyState, IconButton, Progress, toneClasses } from '../ui/index.js'
import { FlipCard } from './FlipCard.jsx'

/** Thẻ được chấm "Lại" quay về cuối hàng cho đến khi nhớ được. */
export function ReviewSession({ cards, onExit }) {
  const { study } = useNuti()
  const { busy, run } = useAction()
  const [queue, setQueue] = useState(cards)
  const [flipped, setFlipped] = useState(false)
  const [tally, setTally] = useState({ again: 0, hard: 0, good: 0, easy: 0 })
  const startedAt = useRef(0)
  const rateRef = useRef(null)
  const card = queue[0]
  const done = cards.length - queue.length
  const total = Object.values(tally).reduce((sum, value) => sum + value, 0)

  useEffect(() => { startedAt.current = Date.now() }, [])

  const rate = async (rating) => {
    if (!flipped || busy) return
    const { ok, result } = await run(() => study.reviewCard(card, rating))
    if (!ok) return
    const rest = queue.slice(1)
    const next = rating === 'again' ? [...rest, result] : rest
    const counts = { ...tally, [rating]: tally[rating] + 1 }
    setTally(counts)
    setFlipped(false)
    setQueue(next)
    if (!next.length) await run(() => study.finishReview({ startedAt: startedAt.current, count: cards.length }))
  }
  const exit = async () => {
    if (done > 0) await run(() => study.finishReview({ startedAt: startedAt.current, count: done }))
    onExit()
  }
  useEffect(() => { rateRef.current = rate })

  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest('input, textarea, select, dialog') || event.repeat) return
      if (event.code === 'Space') {
        event.preventDefault()
        setFlipped((value) => !value)
      }
      const rating = ratings[Number(event.key) - 1]
      if (rating) rateRef.current(rating.key)
    }
    // Chặn phím cách kích hoạt thêm lần nữa nút đang giữ tiêu điểm.
    const onKeyUp = (event) => { if (event.code === 'Space' && !event.target.closest('input, textarea, dialog')) event.preventDefault() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  if (!card) {
    return (
      <Card className="mx-auto max-w-xl">
        <EmptyState mood="celebrate" title={`Xong ${cards.length} thẻ!`} description="Nuti đã xếp lịch ôn tiếp theo cho từng từ." className="pb-6" />
        <dl className="mx-6 grid grid-cols-4 gap-2 border-t-2 border-line pt-5 text-center">{ratings.map(({ key, label }) => <div key={key}><dd className="text-2xl font-bold text-ink">{tally[key]}</dd><dt className="text-sm text-muted">{label}</dt></div>)}</dl>
        <p className="mt-4 text-center text-[15px]">Nhớ ngay {total ? Math.round(((tally.good + tally.easy) / total) * 100) : 0}% số lần xem</p>
        <div className="flex justify-center gap-2 p-6"><Button variant="secondary" to="/app">Về trang học</Button><Button onClick={onExit}>Ôn tiếp</Button></div>
      </Card>
    )
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-5 flex items-center gap-4"><IconButton icon={X} label="Kết thúc phiên ôn" onClick={exit} /><Progress value={Math.round((done / cards.length) * 100)} label="Tiến độ phiên ôn" tone="accent" className="flex-1" /><span className="tabular text-sm font-semibold text-ink">{done}/{cards.length}</span></div>
      <FlipCard key={`${card.id}-${total}`} card={card} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
      {flipped ? (
        <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
          {ratings.map(({ key, label, tone }) => (
            <button key={key} type="button" disabled={busy} onClick={() => rate(key)} className={cn('press rounded-control border-2 border-current/20 py-3 [--edge:color-mix(in_srgb,currentColor_30%,transparent)] hover:brightness-[0.97] disabled:opacity-60', toneClasses[tone])}><span className="block font-bold">{label}</span><span className="block text-sm">{previewInterval(card, key)}</span></button>
          ))}
        </div>
      ) : <Button size="lg" variant="success" className="mt-6 w-full" onClick={() => setFlipped(true)}>Xem nghĩa</Button>}
      <p className="mt-4 hidden text-center text-sm text-muted lg:block">Phím cách để lật thẻ, phím 1 đến 4 để đánh giá</p>
    </div>
  )
}
