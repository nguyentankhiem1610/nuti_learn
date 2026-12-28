import { useStats } from '@nuti/shared/react'
import { Flame, Target, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

const pill = 'flex items-center gap-1.5 rounded-control px-2 py-1.5 text-[15px] font-bold hover:bg-sunken'

/** Chuỗi ngày, điểm XP và mục tiêu hôm nay, luôn hiện trên thanh trên cùng. */
export function StatPills() {
  const { stats, loading, error } = useStats()
  if (loading || error) return null
  return (
    <div className="flex items-center">
      <Link to="/app/history" title={`Chuỗi ${stats.streak} ngày`} aria-label={`Chuỗi ${stats.streak} ngày`} className={cn(pill, stats.streak ? 'text-warning-ink' : 'text-muted')}>
        <Flame className={cn('size-6', stats.streak ? 'fill-warning text-warning' : 'text-line-strong')} aria-hidden />{stats.streak}
      </Link>
      <Link to="/app/history" title={`${stats.xp} XP`} aria-label={`${stats.xp} XP`} className={cn(pill, 'hidden text-secondary-ink sm:flex')}>
        <Zap className="size-6 fill-secondary text-secondary" aria-hidden />{stats.xp.toLocaleString('vi-VN')}
      </Link>
      <Link to="/app/settings" title="Mục tiêu hôm nay" aria-label={`Mục tiêu hôm nay: ${stats.todayMinutes} trên ${stats.goalMinutes} phút`} className={cn(pill, 'hidden text-accent-ink md:flex')}>
        <Target className="size-6 text-accent" strokeWidth={2.6} aria-hidden />{stats.todayMinutes}/{stats.goalMinutes}′
      </Link>
    </div>
  )
}
