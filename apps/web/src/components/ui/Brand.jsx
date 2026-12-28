import { initials } from '@nuti/shared'
import { cn } from '../../utils/cn.js'

export const Logo = ({ className }) => (
  <span className={cn('inline-flex items-center gap-2.5 text-[26px] font-extrabold tracking-tight text-primary-ink', className)}>
    <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className="size-9 rounded-lg object-cover" />Nuti
  </span>
)

export const Avatar = ({ name, className }) => (
  <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-secondary/30 bg-secondary-soft text-sm font-bold text-secondary-ink', className)}>{initials(name)}</span>
)
