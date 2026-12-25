import { useStats } from '@nuti/shared/react'
import { Flame } from 'lucide-react'
import { Progress } from '../ui/index.js'

export function StreakCard() {
  const { stats, loading, error } = useStats()
  if (loading || error) return null
  return (
    <div className="rounded-card border border-line bg-canvas p-4">
      <div className="flex items-center gap-2 font-semibold text-ink"><Flame className="size-5 fill-warning text-warning" aria-hidden />Chuỗi {stats.streak} ngày</div>
      <p className="mb-3 mt-1 text-sm text-muted">{stats.minutesLeft ? `Còn ${stats.minutesLeft} phút nữa là đạt mục tiêu.` : 'Đã đạt mục tiêu hôm nay.'}</p>
      <Progress value={stats.goalPercent} label="Mục tiêu hôm nay" tone="accent" />
    </div>
  )
}
