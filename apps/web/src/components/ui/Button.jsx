import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-sunken',
  soft: 'bg-primary-soft text-primary-ink hover:bg-primary-line/60',
  ghost: 'text-body hover:bg-sunken',
  danger: 'bg-danger text-white hover:brightness-90',
  inverse: 'bg-white text-[#1d4ed8] hover:bg-white/90',
}
const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-[15px]', lg: 'h-12 px-6 text-base' }

/** Thành liên kết khi có `to`, nút bấm trong các trường hợp còn lại. */
export function Button({ ref, variant = 'primary', size = 'md', icon: Icon, iconEnd: IconEnd, loading, to, className, children, disabled, ...props }) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
    variants[variant], sizes[size], className,
  )
  const content = (
    <>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : Icon && <Icon className="size-4" aria-hidden />}
      {children}
      {IconEnd && <IconEnd className="size-4" aria-hidden />}
    </>
  )
  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>
  return <button ref={ref} type="button" className={classes} disabled={disabled || loading} {...props}>{content}</button>
}

export function IconButton({ icon: Icon, label, active, className, ...props }) {
  return (
    <button
      type="button" aria-label={label} title={label}
      className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-control transition-colors disabled:opacity-40',
        active ? 'bg-primary-soft text-primary-ink' : 'text-muted hover:bg-sunken hover:text-ink', className)}
      {...props}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  )
}
