import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button, PasswordField, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function LoginPage() {
  usePageTitle('Đăng nhập')
  const { auth, mode } = useAuth()
  const { busy, run } = useAction()
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Chào mừng trở lại</h1>
      <p className="mt-2 text-[15px] text-muted">Đăng nhập để học tiếp từ chỗ bạn đang dừng.</p>
      <form noValidate onSubmit={handleSubmit((values) => run(() => auth.signIn(values)))} className="mt-8 space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label="Mật khẩu" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex justify-end"><Link to="/forgot-password" className="text-sm font-semibold text-primary-ink hover:underline">Quên mật khẩu?</Link></div>
        <Button type="submit" loading={busy} className="w-full">Đăng nhập</Button>
      </form>
      {mode === 'supabase' && <Button variant="secondary" className="mt-3 w-full" onClick={() => run(() => auth.signInWithGoogle())}>Tiếp tục với Google</Button>}
      {mode === 'demo' && (
        <section className="mt-6 rounded-card border border-primary-line bg-primary-soft p-4">
          <h2 className="font-semibold">Bản dùng thử</h2>
          <p className="mt-1 text-sm">Dữ liệu chỉ lưu trong trình duyệt này. Mật khẩu không được kiểm tra và không được lưu.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => run(() => auth.signInDemo('learner'))}>Vào vai học viên</Button>
            <Button size="sm" variant="secondary" onClick={() => run(() => auth.signInDemo('admin'))}>Vào vai quản trị viên</Button>
          </div>
        </section>
      )}
      <p className="mt-8 text-center text-[15px]">Chưa có tài khoản? <Link to="/register" className="font-semibold text-primary-ink hover:underline">Đăng ký miễn phí</Link></p>
    </>
  )
}
