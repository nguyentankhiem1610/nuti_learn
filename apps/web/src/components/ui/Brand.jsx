import { logoMark, toDataUri } from '@nuti/assets'
import { initials } from '@nuti/shared'
import { cn } from '../../utils/cn.js'

const logoUri = toDataUri(logoMark)

export const Logo = ({ className }) => (
  <span className={cn('inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-ink', className)}>
    <img src={logoUri} alt="" className="size-9" />Nuti
  </span>
)

export const Avatar = ({ name, className }) => (
  <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-sm font-bold text-secondary-ink', className)}>{initials(name)}</span>
)
