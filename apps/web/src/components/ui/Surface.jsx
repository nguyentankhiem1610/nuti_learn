import { cn } from '../../utils/cn.js'

export const toneClasses = {
  neutral: 'bg-sunken text-body', primary: 'bg-primary-soft text-primary-ink', secondary: 'bg-secondary-soft text-secondary-ink',
  accent: 'bg-accent-soft text-accent-ink', warning: 'bg-warning-soft text-warning-ink', danger: 'bg-danger-soft text-danger-ink',
}

/** `interactive`: thẻ bấm được, có đế nổi và lún xuống khi bấm. */
export const Card = ({ as: Tag = 'div', interactive, className, ...props }) =>
  <Tag className={cn('rounded-card border-2 border-line bg-surface', interactive && 'press [--edge:var(--nuti-line)] hover:bg-sunken', className)} {...props} />

export const CardHeader = ({ title, description, action, className }) => (
  <div className={cn('flex items-start justify-between gap-4', className)}>
    <div className="min-w-0">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>
)

export const Badge = ({ tone = 'neutral', className, ...props }) =>
  <span className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold', toneClasses[tone], className)} {...props} />

export const IconTile = ({ icon: Icon, tone = 'primary', className }) => (
  <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-control', toneClasses[tone], className)}><Icon className="size-[22px]" strokeWidth={2.4} aria-hidden /></span>
)

export function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">{title}</h1>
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

const bars = { primary: 'bg-primary', accent: 'bg-accent', warning: 'bg-warning' }

export function Progress({ value, label, tone = 'primary', className }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={cn('h-4 overflow-hidden rounded-full bg-line', className)}>
      <div className={cn('relative h-full rounded-full transition-[width] duration-500', bars[tone] ?? bars.primary)} style={{ width: `${value}%` }}>
        {value > 6 && <span className="absolute inset-x-2 top-[3px] h-1 rounded-full bg-white/35" />}
      </div>
    </div>
  )
}
