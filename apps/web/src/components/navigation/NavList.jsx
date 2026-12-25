import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

export function NavList({ items, onNavigate, label }) {
  return (
    <nav aria-label={label} className="space-y-1">
      {items.map(({ to, label: text, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => cn('flex h-11 items-center gap-3 rounded-control px-3 text-[15px] transition-colors',
            isActive ? 'bg-primary-soft font-semibold text-primary-ink' : 'font-medium text-body hover:bg-sunken hover:text-ink')}>
          <Icon className="size-[19px] shrink-0" aria-hidden />{text}
        </NavLink>
      ))}
    </nav>
  )
}
