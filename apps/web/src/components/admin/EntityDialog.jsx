import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useAction } from '../../hooks/useAction.js'
import { cn, firstMessage } from '../../utils/cn.js'
import { Button, Dialog, Input, Select, Textarea, TextField } from '../ui/index.js'
import { fromForm, toForm } from './formValues.js'

const controls = { select: Select, textarea: Textarea, lines: Textarea, pairs: Textarea }

/** Biểu mẫu thêm hoặc sửa, dựng từ danh sách trường và kiểm tra bằng schema Zod. */
export function EntityDialog({ title, fields, schema, item, onSave, onClose }) {
  const { busy, run } = useAction()
  const validate = zodResolver(schema)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: toForm(fields, item),
    resolver: (values, context, options) => validate(fromForm(fields, values), context, options),
  })
  const values = watch()
  const submit = async (data) => { if ((await run(() => onSave(data), 'Đã lưu')).ok) onClose() }
  return (
    <Dialog wide title={title} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Hủy</Button><Button type="submit" form="entity-form" loading={busy}>Lưu</Button></>}>
      <form id="entity-form" noValidate onSubmit={handleSubmit(submit)} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.filter((field) => !field.when || field.when(values)).map((field) => {
          const { name, label, type = 'text', hint, options, placeholder } = field
          const Control = controls[type] ?? Input
          const wide = Control === Textarea || field.wide
          return <TextField key={name} as={Control} label={label} hint={hint} error={firstMessage(errors[name])} className={cn(wide && 'sm:col-span-2')}
            {...(type === 'select' && { options, placeholder })} {...(type === 'number' && { type: 'number', inputMode: 'numeric' })} {...register(name)} />
        })}
      </form>
    </Dialog>
  )
}
