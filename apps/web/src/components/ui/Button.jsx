import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

const variants = {
  primary: 'press bg-primary text-on-primary [--edge:var(--nuti-primary-edge)] hover:bg-primary-hover',
  success: 'press bg-success text-white [--edge:var(--nuti-success-edge)] hover:bg-success-hover',
  secondary: 'press border-2 border-line bg-surface text-primary-ink [--edge:var(--nuti-line)] hover:bg-sunken',
  soft: 'press bg-primary-soft text-primary-ink [--edge:var(--nuti-primary-line)] hover:brightness-[0.98]',
  ghost: 'text-muted hover:bg-sunken hover:text-ink',
  danger: 'press bg-danger text-white [--edge:var(--nuti-danger-edge)] hover:brightness-105',
  inverse: 'press bg-white text-[#1f57db] [--edge:rgb(0_0_0/0.18)] hover:bg-white/95',
}
const sizes = { sm: 'h-9 px-3.5 text-[13px]', md: 'h-11 px-5 text-sm', lg: 'h-12 px-7 text-[15px]' }

/** Thành liên kết khi có `to`, nút bấm trong các trường hợp còn lại. */
export function Button({ ref, variant = 'primary', size = 'md', icon: Icon, iconEnd: IconEnd, loading, to, className, children, disabled, ...props }) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-bold uppercase tracking-wide disabled:cursor-not-allowed disabled:border-transparent disabled:bg-line disabled:text-muted disabled:[--edge:var(--nuti-line-strong)]',
    variants[variant], sizes[size], className,
  )
  const content = (
    <>
      {loading ? <LoaderCircle className="size-[18px] animate-spin" aria-hidden /> : Icon && <Icon className="size-[18px]" strokeWidth={2.5} aria-hidden />}
      {children}
      {IconEnd && <IconEnd className="size-[18px]" strokeWidth={2.5} aria-hidden />}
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
      <Icon className="size-5" strokeWidth={2.4} aria-hidden />
    </button>
  )
}
