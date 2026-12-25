import { zodResolver } from '@hookform/resolvers/zod'
import { resetSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useForm } from 'react-hook-form'
import { useAction } from '../hooks/useAction.js'
import { Button, PasswordField } from './ui/index.js'

export function PasswordForm({ onDone }) {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirm: '' } })
  const submit = async ({ password }) => {
    if (!(await run(() => auth.updatePassword(password), 'Đã đổi mật khẩu')).ok) return
    reset()
    onDone?.()
  }
  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
      <PasswordField label="Mật khẩu mới" autoComplete="new-password" hint="Ít nhất 8 ký tự, có chữ số" error={errors.password?.message} {...register('password')} />
      <PasswordField label="Nhập lại mật khẩu mới" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />
      <Button type="submit" loading={busy}>Đổi mật khẩu</Button>
    </form>
  )
}
