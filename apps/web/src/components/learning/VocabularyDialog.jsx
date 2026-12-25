import { zodResolver } from '@hookform/resolvers/zod'
import { vocabularySchema } from '@nuti/shared'
import { useCollection } from '@nuti/shared/react'
import { useForm } from 'react-hook-form'
import { posOptions } from '../../constants/options.js'
import { useAction } from '../../hooks/useAction.js'
import { Button, Dialog, Select, Textarea, TextField } from '../ui/index.js'

const empty = { word: '', meaning: '', ipa: '', pos: '', example: '', exampleVi: '', folderId: '', note: '' }

export function VocabularyDialog({ item, folders, defaultFolder = '', onClose }) {
  const { items, collection } = useCollection('vocabulary')
  const { busy, run } = useAction()
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(vocabularySchema),
    defaultValues: { ...empty, folderId: defaultFolder, ...(item && Object.fromEntries(Object.keys(empty).map((key) => [key, item[key] ?? '']))) },
  })
  const submit = async (values) => {
    if (items.some((other) => other.id !== item?.id && other.word.toLowerCase() === values.word.toLowerCase())) {
      return setError('word', { message: 'Từ này đã có trong bộ của bạn' }, { shouldFocus: true })
    }
    const task = () => item ? collection.update(item.id, values)
      : collection.create({ ...values, interval: 0, ease: 2.5, reps: 0, lapses: 0, due: new Date().toISOString() })
    if ((await run(task, item ? 'Đã cập nhật từ vựng' : 'Đã thêm từ mới')).ok) onClose()
    return undefined
  }
  const field = (name, label, props) => <TextField label={label} error={errors[name]?.message} {...props} {...register(name)} />

  return (
    <Dialog wide title={item ? `Sửa “${item.word}”` : 'Thêm từ vựng'} onClose={onClose} footer={(
      <><Button variant="secondary" onClick={onClose}>Hủy</Button><Button type="submit" form="vocabulary-form" loading={busy}>{item ? 'Lưu thay đổi' : 'Thêm từ'}</Button></>
    )}>
      <form id="vocabulary-form" noValidate onSubmit={handleSubmit(submit)} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {field('word', 'Từ tiếng Anh', { lang: 'en', autoFocus: true })}
        {field('meaning', 'Nghĩa tiếng Việt')}
        {field('ipa', 'Phiên âm (không bắt buộc)')}
        {field('pos', 'Từ loại', { as: Select, options: posOptions, placeholder: 'Chưa chọn' })}
        {field('example', 'Câu ví dụ', { as: Textarea, lang: 'en', rows: 2, className: 'sm:col-span-2' })}
        {field('exampleVi', 'Dịch câu ví dụ', { as: Textarea, rows: 2, className: 'sm:col-span-2' })}
        {field('folderId', 'Thư mục', { as: Select, placeholder: 'Không có thư mục', options: folders.map(({ id, name }) => ({ value: id, label: name })) })}
        {field('note', 'Ghi chú của bạn')}
      </form>
    </Dialog>
  )
}
