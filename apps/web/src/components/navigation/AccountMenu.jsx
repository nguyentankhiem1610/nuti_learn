import { useAuth } from '@nuti/shared/react'
import { ArrowLeftRight, ChevronDown, LogOut, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAction } from '../../hooks/useAction.js'
import { Avatar, menuItem, Popover } from '../ui/index.js'

export function AccountMenu({ inAdmin }) {
  const { user, auth } = useAuth()
  const { run } = useAction()
  const navigate = useNavigate()
  const signOut = async () => {
    if ((await run(() => auth.signOut())).ok) navigate('/')
  }
  return (
    <Popover className="w-64 p-2" trigger={(props) => (
      <button type="button" aria-label="Tài khoản" className="flex items-center gap-2 rounded-control p-1 hover:bg-sunken" {...props}>
        <Avatar name={user.name} />
        <span className="hidden text-sm font-semibold text-ink md:block">{user.name.split(' ').slice(-2).join(' ')}</span>
        <ChevronDown className="hidden size-4 text-muted md:block" aria-hidden />
      </button>
    )}>
      {(close) => (
        <>
          <div className="mb-1 border-b-2 border-line px-3 pb-3 pt-2">
            <div className="truncate font-semibold text-ink">{user.name}</div>
            <div className="truncate text-sm text-muted">{user.email}</div>
          </div>
          <Link to="/app/settings" onClick={close} className={menuItem}><UserRound className="size-4" />Hồ sơ và cài đặt</Link>
          {user.role !== 'learner' && (
            <Link to={inAdmin ? '/app' : '/admin'} onClick={close} className={menuItem}>
              <ArrowLeftRight className="size-4" />{inAdmin ? 'Về giao diện học' : 'Mở trang quản trị'}
            </Link>
          )}
          <button type="button" onClick={signOut} className={menuItem}><LogOut className="size-4" />Đăng xuất</button>
        </>
      )}
    </Popover>
  )
}
