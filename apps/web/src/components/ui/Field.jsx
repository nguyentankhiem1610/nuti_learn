import { Eye, EyeOff, Search, X } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '../../utils/cn.js'

/** Nhãn, gợi ý và lỗi cho một ô nhập. `children` nhận id và thuộc tính trợ năng. */
export function Field({ label, error, hint, className, children }) {
  const id = useId()
  const noteId = `${id}-note`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? noteId : undefined })}
      {(error || hint) && <p id={noteId} className={cn('mt-1.5 text-sm', error ? 'text-danger-ink' : 'text-muted')}>{error || hint}</p>}
    </div>
  )
}

export const Input = ({ className, ...props }) => <input className={cn('control h-11', className)} {...props} />
export const Textarea = ({ className, ...props }) => <textarea rows={3} className={cn('control resize-y py-2.5 leading-relaxed', className)} {...props} />
export const Select = ({ options, placeholder, className, ...props }) => (
  <select className={cn('control h-11 pr-8', className)} {...props}>
    {placeholder !== undefined && <option value="">{placeholder}</option>}
    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
  </select>
)

export function TextField({ label, error, hint, className, as: Control = Input, ...props }) {
  return <Field label={label} error={error} hint={hint} className={className}>{(aria) => <Control {...aria} {...props} />}</Field>
}

export function PasswordField({ label, error, hint, className, ...props }) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(aria) => (
        <div className="relative">
          <Input type={visible ? 'text' : 'password'} className="pr-11" {...aria} {...props} />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink">
            <Icon className="size-[18px]" />
          </button>
        </div>
      )}
    </Field>
  )
}

export function SearchInput({ value, onChange, className, label = 'Tìm kiếm', ...props }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" aria-hidden />
      <Input type="text" role="searchbox" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="pl-10 pr-10" {...props} />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Xóa tìm kiếm" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-sunken">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

export function Switch({ checked, onChange, label, description, disabled }) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <div>
        <div id={id} className="text-[15px] font-medium text-ink">{label}</div>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} disabled={disabled} onClick={() => onChange(!checked)}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50', checked ? 'bg-primary' : 'bg-line-strong')}>
        <span className={cn('absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform', checked && 'translate-x-5')} />
      </button>
    </div>
  )
}
