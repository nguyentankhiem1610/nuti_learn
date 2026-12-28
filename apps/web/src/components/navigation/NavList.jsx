import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

export function NavList({ items, onNavigate, label }) {
  return (
    <nav aria-label={label} className="space-y-1.5">
      {items.map(({ to, label: text, icon: Icon, end, color = 'text-primary' }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => cn('flex h-[52px] items-center gap-4 rounded-control border-2 px-3.5 text-sm font-bold uppercase tracking-wide transition-colors',
            isActive ? 'border-primary-line bg-primary-soft text-primary-ink' : 'border-transparent text-muted hover:bg-sunken hover:text-ink')}>
          <Icon className={cn('size-[26px] shrink-0', color)} strokeWidth={2.4} aria-hidden />{text}
        </NavLink>
      ))}
    </nav>
  )
}
