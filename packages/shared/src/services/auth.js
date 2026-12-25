import { demoAdmin, demoUser } from '../data/user.js'
import { slugify } from '../utils/text.js'

const SESSION_KEY = 'nuti:v1:session'

function createAuthState() {
  const listeners = new Set()
  let state = { status: 'loading', user: null }
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(user) {
      state = { status: user ? 'signed_in' : 'signed_out', user }
      for (const listener of listeners) listener()
    },
  }
}

/** Đăng nhập demo: không kiểm tra và không lưu mật khẩu. */
export function createDemoAuth({ storage, onUserChange }) {
  const store = createAuthState()
  const accounts = [demoUser, demoAdmin]

  const apply = async (user) => {
    if (user) await storage.setItem(SESSION_KEY, JSON.stringify(user))
    else await storage.removeItem(SESSION_KEY)
    onUserChange(user)
    store.set(user)
    return { user }
  }

  return {
    subscribe: store.subscribe,
    getSnapshot: store.getSnapshot,
    async init() {
      const raw = await storage.getItem(SESSION_KEY)
      const user = raw ? JSON.parse(raw) : null
      onUserChange(user)
      store.set(user)
    },
    signIn({ email }) {
      const known = accounts.find((account) => account.email === email.toLowerCase())
      return apply(known ?? { id: `local-${slugify(email)}`, name: email.split('@')[0], email, role: 'learner' })
    },
    signUp: ({ name, email }) => apply({ id: `local-${slugify(email)}`, name, email, role: 'learner' }),
    signInDemo: (role = 'learner') => apply(role === 'admin' ? demoAdmin : demoUser),
    signOut: () => apply(null),
    updateName: (name) => apply({ ...store.getSnapshot().user, name }),
    async requestPasswordReset() {},
    async updatePassword() {
      throw new Error('Chế độ demo không dùng mật khẩu.')
    },
  }
}

const messages = {
  invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
  user_already_exists: 'Email này đã có tài khoản. Hãy đăng nhập.',
  email_not_confirmed: 'Email chưa được xác nhận. Kiểm tra hộp thư của bạn.',
  weak_password: 'Mật khẩu quá yếu. Hãy chọn mật khẩu khác.',
  over_email_send_rate_limit: 'Bạn vừa yêu cầu gửi email. Hãy thử lại sau ít phút.',
}
const check = ({ data, error }) => {
  if (error) throw new Error(messages[error.code] ?? error.message)
  return data
}

export function createSupabaseAuth({ client, onUserChange, redirectUrl }) {
  const store = createAuthState()
  let current = 0

  const apply = async (session) => {
    const turn = ++current
    if (!session) {
      onUserChange(null)
      store.set(null)
      return
    }
    const { id, email, user_metadata: meta } = session.user
    const { data: profile } = await client.from('profiles').select('role,status').eq('id', id).maybeSingle()
    if (turn !== current) return
    if (profile?.status === 'suspended') {
      await client.auth.signOut()
      return
    }
    const user = { id, email, name: meta?.name || email.split('@')[0], role: profile?.role ?? 'learner' }
    onUserChange(user)
    store.set(user)
  }

  return {
    subscribe: store.subscribe,
    getSnapshot: store.getSnapshot,
    async init() {
      // setTimeout: gọi Supabase ngay trong callback này có thể làm khóa phiên bị kẹt.
      client.auth.onAuthStateChange((event, session) => {
        if (event !== 'TOKEN_REFRESHED') setTimeout(() => apply(session), 0)
      })
    },
    async signIn({ email, password }) {
      const { session } = check(await client.auth.signInWithPassword({ email, password }))
      await apply(session)
      if (!store.getSnapshot().user) throw new Error('Tài khoản đang bị tạm khóa. Hãy liên hệ quản trị viên.')
      return { user: store.getSnapshot().user }
    },
    async signUp({ name, email, password }) {
      const { session } = check(await client.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: redirectUrl?.('/app') } }))
      if (session) await apply(session)
      return { needsConfirmation: !session }
    },
    async signInWithGoogle() {
      check(await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl?.('/app') } }))
    },
    async signOut() {
      check({ data: null, ...(await client.auth.signOut()) })
      await apply(null)
    },
    async updateName(name) {
      check(await client.auth.updateUser({ data: { name } }))
      store.set({ ...store.getSnapshot().user, name })
    },
    async requestPasswordReset(email) {
      check(await client.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl?.('/reset-password') }))
    },
    async updatePassword(password) {
      check(await client.auth.updateUser({ password }))
    },
  }
}
