import { Menu } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { learnerNav, mobileTabs } from '../../constants/navigation.js'
import { cn } from '../../utils/cn.js'

const item = 'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-control border-2 text-[11px] font-bold'

export function BottomNav({ onMore }) {
  return (
    <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex h-[70px] gap-1 p-1.5">
        {learnerNav.filter((entry) => mobileTabs.includes(entry.to)).map(({ to, label, icon: Icon, end, color }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cn(item, isActive ? 'border-primary-line bg-primary-soft text-primary-ink' : 'border-transparent text-muted')}>
            <Icon className={cn('size-[26px]', color)} strokeWidth={2.4} aria-hidden />{label}
          </NavLink>
        ))}
        <button type="button" onClick={onMore} className={cn(item, 'border-transparent text-muted')}><Menu className="size-[26px]" strokeWidth={2.4} aria-hidden />Thêm</button>
      </div>
    </nav>
  )
}
