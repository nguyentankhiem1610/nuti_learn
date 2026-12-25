import { cn } from '../../utils/cn.js'

export const toneClasses = {
  neutral: 'bg-sunken text-body', primary: 'bg-primary-soft text-primary-ink', secondary: 'bg-secondary-soft text-secondary-ink',
  accent: 'bg-accent-soft text-accent-ink', warning: 'bg-warning-soft text-warning-ink', danger: 'bg-danger-soft text-danger-ink',
}

export const Card = ({ as: Tag = 'div', className, ...props }) =>
  <Tag className={cn('rounded-card border border-line bg-surface shadow-card', className)} {...props} />

export const CardHeader = ({ title, description, action, className }) => (
  <div className={cn('flex items-start justify-between gap-4', className)}>
    <div className="min-w-0">
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>
)

export const Badge = ({ tone = 'neutral', className, ...props }) =>
  <span className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', toneClasses[tone], className)} {...props} />

export const IconTile = ({ icon: Icon, tone = 'primary', className }) => (
  <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-control', toneClasses[tone], className)}><Icon className="size-5" aria-hidden /></span>
)

export function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function StatTile({ icon, tone, label, value, note }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <IconTile icon={icon} tone={tone} className="size-11" />
      <div className="min-w-0">
        <div className="text-sm text-muted">{label}</div>
        <div className="text-xl font-bold text-ink">{value}</div>
        {note && <div className="text-xs text-muted">{note}</div>}
      </div>
    </Card>
  )
}

export function Progress({ value, label, tone = 'primary', className }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={cn('h-2 overflow-hidden rounded-full bg-sunken', className)}>
      <div className={cn('h-full rounded-full transition-[width] duration-300', tone === 'accent' ? 'bg-accent' : 'bg-primary')} style={{ width: `${value}%` }} />
    </div>
  )
}
