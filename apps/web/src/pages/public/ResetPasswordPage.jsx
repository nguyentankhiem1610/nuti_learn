import { useAuth } from '@nuti/shared/react'
import { useNavigate } from 'react-router-dom'
import { PasswordForm } from '../../components/PasswordForm.jsx'
import { Button, EmptyState, PageSkeleton } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function ResetPasswordPage() {
  usePageTitle('Đặt lại mật khẩu')
  const { status, mode } = useAuth()
  const navigate = useNavigate()
  if (status === 'loading') return <PageSkeleton />
  if (mode === 'demo' || status !== 'signed_in') {
    return <EmptyState mood="think" title="Liên kết không còn hiệu lực" description="Hãy yêu cầu một liên kết đặt lại mật khẩu mới."><Button to="/forgot-password">Yêu cầu liên kết mới</Button></EmptyState>
  }
  return (
    <>
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">Đặt mật khẩu mới</h1>
      <PasswordForm onDone={() => navigate('/app')} />
    </>
  )
}
