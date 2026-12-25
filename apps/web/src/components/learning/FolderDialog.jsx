import { zodResolver } from '@hookform/resolvers/zod'
import { folderSchema } from '@nuti/shared'
import { useCollection } from '@nuti/shared/react'
import { useForm } from 'react-hook-form'
import { folderColors } from '../../constants/options.js'
import { useAction } from '../../hooks/useAction.js'
import { Button, Dialog, Select, TextField } from '../ui/index.js'

export function FolderDialog({ folder, onClose }) {
  const { collection } = useCollection('folders')
  const { busy, run } = useAction()
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(folderSchema), defaultValues: { name: folder?.name ?? '', color: folder?.color ?? 'primary' } })
  const submit = async (values) => {
    const task = () => (folder ? collection.update(folder.id, values) : collection.create(values))
    if ((await run(task, folder ? 'Đã cập nhật thư mục' : 'Đã tạo thư mục')).ok) onClose()
  }
  return (
    <Dialog title={folder ? 'Sửa thư mục' : 'Thư mục mới'} onClose={onClose} footer={(
      <><Button variant="secondary" onClick={onClose}>Hủy</Button><Button type="submit" form="folder-form" loading={busy}>{folder ? 'Lưu thay đổi' : 'Tạo thư mục'}</Button></>
    )}>
      <form id="folder-form" noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
        <TextField label="Tên thư mục" autoFocus error={errors.name?.message} {...register('name')} />
        <TextField label="Màu" as={Select} options={folderColors} error={errors.color?.message} {...register('color')} />
      </form>
    </Dialog>
  )
}
