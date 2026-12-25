import { animations, mascot, toDataUri } from '@nuti/assets'
import { RotateCw } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { cn } from '../../utils/cn.js'
import { Button } from './Button.jsx'

const keyframes = {
  scale: ([offset, value]) => ({ offset, transform: `scale(${value})` }),
  translateY: ([offset, value]) => ({ offset, transform: `translateY(${value}px)` }),
}

/** `animation` là tên chuyển động trong @nuti/assets. Đứng yên khi máy bật giảm chuyển động. */
export function Sticker({ mood, className, animation }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!animation || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { duration, loop, ...tracks } = animations[animation]
    const running = Object.entries(tracks).map(([name, frames]) =>
      ref.current.animate(frames.map(keyframes[name]), { duration, iterations: loop ? Infinity : 1, easing: loop ? 'linear' : 'ease-out' }))
    return () => running.forEach((item) => item.cancel())
  }, [animation])
  return <img ref={ref} src={toDataUri(mascot(mood))} alt="" className={cn('size-28', className)} />
}

export const Skeleton = ({ className }) => <div className={cn('animate-pulse rounded-control bg-sunken', className)} />

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Đang tải" className="space-y-5">
      <Skeleton className="h-9 w-56" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[0, 1, 2].map((key) => <Skeleton key={key} className="h-28" />)}</div>
      <Skeleton className="h-72" />
    </div>
  )
}

export function EmptyState({ mood = 'think', title, description, children, className }) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      <Sticker mood={mood} animation="pop" />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-[15px] text-muted">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

/** Hiển thị khung tải hoặc lỗi trước khi vẽ nội dung cần dữ liệu. */
export function QueryBoundary({ query, skeleton = <PageSkeleton />, children }) {
  if (query.error) {
    return (
      <EmptyState mood="sleep" title="Chưa tải được dữ liệu" description={query.error.message}>
        <Button icon={RotateCw} onClick={query.retry}>Thử lại</Button>
      </EmptyState>
    )
  }
  return query.loading ? skeleton : children()
}
