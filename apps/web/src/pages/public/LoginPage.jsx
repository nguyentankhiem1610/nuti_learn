import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { ConfirmLink } from '../../components/auth/ConfirmLink.jsx'
import { SocialLogin } from '../../components/auth/SocialLogin.jsx'
import { Button, PageSkeleton, PasswordField, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

/** Người dùng vừa quay lại từ Google hoặc Facebook: đổi mã trong địa chỉ lấy phiên đăng nhập. */
function useOAuthReturn() {
  const { auth } = useAuth()
  const { run } = useAction()
  const [params, setParams] = useSearchParams()
  const [confirm, setConfirm] = useState(null)
  const code = params.get('oauth_code')
  const error = params.get('oauth_error')
  useEffect(() => {
    if (!code && !error) return undefined
    let active = true
    run(() => auth.finishOAuth({ code, error })).then(({ result }) => {
      if (!active || result?.user) return
      setConfirm(result?.confirm ?? null)
      setParams({}, { replace: true })
    })
    return () => { active = false }
  }, [auth, run, code, error, setParams])
  return { returning: Boolean(code), confirm, cancel: () => setConfirm(null) }
}

export default function LoginPage() {
  usePageTitle('Đăng nhập')
  const { auth, mode } = useAuth()
  const { busy, run } = useAction()
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const { returning, confirm, cancel } = useOAuthReturn()

  if (returning) return <PageSkeleton />
  if (confirm) return <ConfirmLink confirm={confirm} onCancel={cancel} />
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Chào mừng trở lại</h1>
      <p className="mt-2 text-[15px] text-muted">Đăng nhập để học tiếp từ chỗ bạn đang dừng.</p>
      <form noValidate onSubmit={handleSubmit((values) => run(() => auth.signIn(values)))} className="mt-8 space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label="Mật khẩu" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex justify-end"><Link to="/forgot-password" className="text-sm font-semibold text-primary-ink hover:underline">Quên mật khẩu?</Link></div>
        <Button type="submit" loading={busy} className="w-full">Đăng nhập</Button>
      </form>
      <SocialLogin />
      {mode === 'demo' && (
        <section className="mt-6 rounded-card border-2 border-primary-line bg-primary-soft p-4">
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
