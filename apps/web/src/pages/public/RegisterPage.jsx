import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { SocialLogin } from '../../components/auth/SocialLogin.jsx'
import { Button, EmptyState, PasswordField, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function RegisterPage() {
  usePageTitle('Đăng ký')
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const [sentTo, setSentTo] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema), mode: 'onTouched', defaultValues: { name: '', email: '', password: '', confirm: '', terms: false },
  })
  const submit = async (values) => {
    const { ok, result } = await run(() => auth.signUp(values))
    if (ok && result.needsConfirmation) setSentTo(values.email)
  }

  if (sentTo) {
    return <EmptyState mood="celebrate" title="Kiểm tra hộp thư của bạn" description={`Chúng tôi đã gửi liên kết xác nhận tới ${sentTo}.`}><Button to="/login">Tới trang đăng nhập</Button></EmptyState>
  }
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Tạo tài khoản Nuti</h1>
      <p className="mt-2 text-[15px] text-muted">Bắt đầu với vài phút mỗi ngày.</p>
      <form noValidate onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
        <TextField label="Họ và tên" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label="Mật khẩu" autoComplete="new-password" hint="Ít nhất 8 ký tự, có chữ số" error={errors.password?.message} {...register('password')} />
        <PasswordField label="Nhập lại mật khẩu" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 accent-[var(--nuti-primary)]" {...register('terms')} />
            <span>Tôi đồng ý để Nuti lưu tiến độ học nhằm cá nhân hóa lịch ôn tập, theo <Link to="/privacy" className="font-semibold text-primary-ink hover:underline">chính sách quyền riêng tư</Link>.</span>
          </label>
          {errors.terms && <p className="mt-1.5 text-sm text-danger-ink">{errors.terms.message}</p>}
        </div>
        <Button type="submit" loading={busy} className="w-full">Tạo tài khoản</Button>
      </form>
      <SocialLogin />
      <p className="mt-8 text-center text-[15px]">Đã có tài khoản? <Link to="/login" className="font-semibold text-primary-ink hover:underline">Đăng nhập</Link></p>
    </>
  )
}
