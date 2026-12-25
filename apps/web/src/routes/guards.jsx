import { useAuth } from '@nuti/shared/react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Button, EmptyState, Sticker } from '../components/ui/index.js'

export const Splash = () => <div role="status" aria-label="Đang mở Nuti" className="flex min-h-dvh items-center justify-center"><Sticker mood="hello" className="animate-pulse" /></div>

export function RequireAuth({ roles }) {
  const { status, user } = useAuth()
  const { pathname, search } = useLocation()
  if (status === 'loading') return <Splash />
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState title="Bạn chưa có quyền vào trang này" description="Hãy dùng tài khoản có quyền phù hợp." className="min-h-dvh justify-center">
        <Button to="/app">Về trang học</Button>
      </EmptyState>
    )
  }
  return <Outlet />
}

export function GuestOnly() {
  const { status, user } = useAuth()
  const { state } = useLocation()
  if (status === 'loading') return <Splash />
  return user ? <Navigate to={state?.from ?? '/app'} replace /> : <Outlet />
}
