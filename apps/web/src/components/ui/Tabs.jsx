import { cn } from '../../utils/cn.js'

/** Nhóm lựa chọn một trong nhiều: bộ lọc hoặc chuyển chế độ xem. */
export function Chips({ options, value, onChange, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('-mx-1 flex gap-2 overflow-x-auto px-1 py-1', className)}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          className={cn('h-10 shrink-0 rounded-control border-2 px-4 text-sm font-bold transition-colors',
            value === option.value ? 'border-primary-line bg-primary-soft text-primary-ink' : 'border-line bg-surface text-muted hover:bg-sunken hover:text-ink')}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex gap-6 overflow-x-auto shadow-[inset_0_-2px_0_var(--nuti-line)]">
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          className={cn('shrink-0 border-b-4 pb-3 pt-1 text-sm font-bold uppercase tracking-wide transition-colors',
            value === option.value ? 'border-primary text-primary-ink' : 'border-transparent text-muted hover:text-ink')}>
          {option.label}
        </button>
      ))}
    </div>
  )
}
