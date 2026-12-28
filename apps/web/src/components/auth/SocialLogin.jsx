import { useAuth, useProviders } from '@nuti/shared/react'
import { useToast } from '../../contexts/ToastContext.jsx'
import { useAction } from '../../hooks/useAction.js'

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
const FacebookLogo = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
    <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.68.24 2.68.24v2.95h-1.5c-1.5 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z" />
  </svg>
)
const looks = { google: ['Google', GoogleLogo], facebook: ['Facebook', FacebookLogo] }

/** Bản Windows mở trang này trong Electron. Bản cũ chưa nhận được kết quả trả về nên không hiện nút. */
const client = !navigator.userAgent.includes('Electron/') ? 'web' : navigator.userAgent.includes('NutiOAuth/') ? 'desktop' : null

export function SocialLogin() {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const toast = useToast()
  const providers = useProviders().filter((name) => looks[name])
  if (!client || !providers.length) return null

  const start = (provider) => run(async () => {
    window.location.assign(await auth.startOAuth(provider, client))
    if (client === 'desktop') toast.success('Hãy đăng nhập trong trình duyệt vừa mở')
  })
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 text-sm text-muted before:h-0.5 before:flex-1 before:bg-line after:h-0.5 after:flex-1 after:bg-line">hoặc</div>
      <div className="mt-5 grid gap-3">
        {providers.map((name) => {
          const [label, Logo] = looks[name]
          return (
            <button key={name} type="button" disabled={busy} onClick={() => start(name)}
              className="press inline-flex h-11 items-center justify-center gap-3 rounded-control border-2 border-line bg-surface px-5 text-[15px] font-bold text-ink [--edge:var(--nuti-line)] hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-60">
              <Logo />Tiếp tục với {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
