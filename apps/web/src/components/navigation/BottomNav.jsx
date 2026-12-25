import { Menu } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { learnerNav, mobileTabs } from '../../constants/navigation.js'
import { cn } from '../../utils/cn.js'

const item = 'flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium'

export function BottomNav({ onMore }) {
  return (
    <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      {learnerNav.filter((entry) => mobileTabs.includes(entry.to)).map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cn(item, isActive ? 'text-primary-ink' : 'text-muted')}>
          <Icon className="size-5" aria-hidden />{label}
        </NavLink>
      ))}
      <button type="button" onClick={onMore} className={cn(item, 'text-muted')}><Menu className="size-5" aria-hidden />Thêm</button>
    </nav>
  )
}
