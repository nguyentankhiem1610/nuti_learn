import { useAuth } from '@nuti/shared/react'
import { useState } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { Button, ConfirmDialog, PasswordField } from '../ui/index.js'

const labels = { google: 'Google', facebook: 'Facebook' }

/** Email của Google hoặc Facebook đã có tài khoản Nuti: xác nhận chủ tài khoản rồi mới nối. */
export function ConfirmLink({ confirm, onCancel }) {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const [password, setPassword] = useState('')
  const [resetting, setResetting] = useState(false)
  const label = labels[confirm.provider]
  const send = (values) => run(async () => {
    try {
      await auth.confirmOAuth({ ticket: confirm.ticket, ...values })
    } catch (error) {
      if (error.status === 410) onCancel()
      throw error
    }
  })
  const submit = (event) => {
    event.preventDefault()
    if (password) send({ password })
  }

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Email này đã có tài khoản</h1>
      <p className="mt-2 text-[15px] text-muted">
        {confirm.hasPassword
          ? <>Nhập mật khẩu Nuti của <strong className="text-ink">{confirm.email}</strong> một lần để nối với {label}. Lần sau bạn chỉ cần bấm nút {label}.</>
          : <><strong className="text-ink">{confirm.email}</strong> đã có tài khoản Nuti với cách đăng nhập khác. Hãy quay lại và dùng cách đó, hoặc chuyển hẳn sang {label}.</>}
      </p>
      {confirm.hasPassword && (
        <form noValidate onSubmit={submit} className="mt-8 space-y-5">
          <PasswordField label="Mật khẩu Nuti" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button type="submit" loading={busy} disabled={!password} className="w-full">Nối tài khoản</Button>
        </form>
      )}
      <div className="mt-5 grid gap-3">
        {confirm.canReset && <Button variant="soft" disabled={busy} onClick={() => setResetting(true)}>{confirm.hasPassword ? 'Tôi quên mật khẩu' : `Chuyển sang ${label}`}</Button>}
        <Button variant="ghost" disabled={busy} onClick={onCancel}>Quay lại</Button>
      </div>
      {resetting && (
        <ConfirmDialog title={`Chỉ dùng ${label} để đăng nhập?`} confirmLabel="Đồng ý"
          description={`Mật khẩu và các cách đăng nhập cũ sẽ bị gỡ, các thiết bị khác phải đăng nhập lại. Dữ liệu học vẫn giữ. Bạn có thể đặt mật khẩu mới trong Cài đặt.`}
          onConfirm={() => send({ reset: true })} onClose={() => setResetting(false)} />
      )}
    </>
  )
}
