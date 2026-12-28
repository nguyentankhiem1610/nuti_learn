import { zodResolver } from '@hookform/resolvers/zod'
import { forgotSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button, EmptyState, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function ForgotPasswordPage() {
  usePageTitle('Quên mật khẩu')
  const { auth, mode } = useAuth()
  const { busy, run } = useAction()
  const [sentTo, setSentTo] = useState(null)
  const [unsent, setUnsent] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })
  const submit = async ({ email }) => {
    const { ok, result } = await run(() => auth.requestPasswordReset(email).catch((error) => {
      // Máy chủ chưa nối dịch vụ gửi email: nói rõ, đừng để người dùng ngồi đợi thư.
      if (error.status === 503) return { unsent: error.message }
      throw error
    }))
    if (ok && result?.unsent) setUnsent(result.unsent)
    else if (ok) setSentTo(email)
  }

  if (unsent) {
    return (
      <EmptyState mood="think" title="Chưa gửi được email" description={unsent}>
        <Button to="/login">Về trang đăng nhập</Button>
      </EmptyState>
    )
  }

  if (sentTo) {
    return (
      <EmptyState mood="hello" title={mode === 'demo' ? 'Bản dùng thử không gửi email' : 'Kiểm tra hộp thư của bạn'}
        description={mode === 'demo' ? 'Bạn có thể đăng nhập với mật khẩu bất kỳ.' : `Nếu ${sentTo} có tài khoản, bạn sẽ nhận được liên kết đặt lại mật khẩu.`}>
        <Button to="/login">Về trang đăng nhập</Button>
      </EmptyState>
    )
  }
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Quên mật khẩu</h1>
      <p className="mt-2 text-[15px] text-muted">Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.</p>
      <form noValidate onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Button type="submit" loading={busy} className="w-full">Gửi liên kết</Button>
        <Button to="/login" variant="ghost" icon={ArrowLeft} className="w-full">Về trang đăng nhập</Button>
      </form>
    </>
  )
}
