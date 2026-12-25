import { cn } from '../../utils/cn.js'

/** Nhóm lựa chọn một trong nhiều: bộ lọc hoặc chuyển chế độ xem. */
export function Chips({ options, value, onChange, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('-mx-1 flex gap-2 overflow-x-auto px-1 py-1', className)}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors',
            value === option.value ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-body hover:border-line-strong hover:bg-sunken')}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex gap-6 overflow-x-auto border-b border-line">
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          className={cn('-mb-px shrink-0 border-b-2 pb-3 pt-1 text-[15px] font-medium transition-colors',
            value === option.value ? 'border-primary text-primary-ink' : 'border-transparent text-muted hover:text-ink')}>
          {option.label}
        </button>
      ))}
    </div>
  )
}
