import { demoAdmin, demoUser } from '../data/user.js'
import { slugify } from '../utils/text.js'

const DEMO_SESSION_KEY = 'nuti:v1:session'
const MONGO_SESSION_KEY = 'nuti:v1:mongo_session'
const OAUTH_SECRET_KEY = 'nuti:v1:oauth_secret'

const oauthErrors = {
  cancelled: 'Bạn đã hủy đăng nhập.',
  expired: 'Lượt đăng nhập này đã hết hạn. Hãy bấm đăng nhập lại.',
  failed: 'Chưa đăng nhập được. Hãy thử lại sau ít phút.',
}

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
    if (user) await storage.setItem(DEMO_SESSION_KEY, JSON.stringify(user))
    else await storage.removeItem(DEMO_SESSION_KEY)
    onUserChange(user)
    store.set(user)
    return { user }
  }

  return {
    subscribe: store.subscribe,
    getSnapshot: store.getSnapshot,
    async init() {
      const raw = await storage.getItem(DEMO_SESSION_KEY)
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
    listProviders: async () => [],
    updateName: (name) => apply({ ...store.getSnapshot().user, name }),
    async requestPasswordReset() {},
    async updatePassword() {
      throw new Error('Chế độ demo không dùng mật khẩu.')
    },
  }
}

/** Xác thực người dùng với máy chủ MongoDB API qua JWT. */
export function createMongoAuth({ storage, api, onUserChange, getInitialResetToken, clearInitialResetToken }) {
  const store = createAuthState()
  let current = 0
  let finishing = { code: null, result: null }

  const apply = async (session) => {
    const turn = ++current
    if (!session?.token || !session?.user) {
      api.setToken(null)
      await storage.removeItem(MONGO_SESSION_KEY)
      if (turn !== current) return null
      onUserChange(null)
      store.set(null)
      return null
    }
    api.setToken(session.token)
    await storage.setItem(MONGO_SESSION_KEY, JSON.stringify({ token: session.token, user: session.user }))
    if (turn !== current) return session.user
    onUserChange(session.user)
    store.set(session.user)
    return session.user
  }

  return {
    subscribe: store.subscribe,
    getSnapshot: store.getSnapshot,
    clearSession: () => void apply(null),
    async init() {
      const resetToken = getInitialResetToken?.()
      if (resetToken) {
        clearInitialResetToken?.()
        try {
          const data = await api.request('/api/auth/verify-reset', {
            method: 'POST',
            body: { token: resetToken },
            skipAuthHandler: true,
          })
          await apply(data)
        } catch {
          await apply(null)
        }
        return
      }

      const raw = await storage.getItem(MONGO_SESSION_KEY)
      if (!raw) {
        await apply(null)
        return
      }

      let saved = null
      try {
        saved = JSON.parse(raw)
      } catch {
        saved = null
      }
      if (!saved?.token || !saved?.user) {
        await apply(null)
        return
      }

      api.setToken(saved.token)
      try {
        const { user } = await api.request('/api/auth/me', { skipAuthHandler: true, timeout: 8000 })
        await apply({ token: saved.token, user })
      } catch (error) {
        if (error?.status === 401 || error?.status === 403) {
          await apply(null)
        } else {
          onUserChange(saved.user)
          store.set(saved.user)
        }
      }
    },
    async signIn({ email, password }) {
      const data = await api.request('/api/auth/login', {
        method: 'POST',
        body: { email, password },
        skipAuthHandler: true,
      })
      const user = await apply(data)
      return { user }
    },
    async signUp({ name, email, password }) {
      const data = await api.request('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
        skipAuthHandler: true,
      })
      if (data.token && data.user) await apply(data)
      return { needsConfirmation: Boolean(data.needsConfirmation) }
    },
    /** Các cách đăng nhập khác mà máy chủ đã bật: 'google', 'facebook'. Không hỏi được thì coi như không có. */
    listProviders: () => api.request('/api/auth/providers', { skipAuthHandler: true, timeout: 8000 })
      .then((data) => data?.providers ?? [], () => []),
    /** Trả về địa chỉ cần mở để đăng nhập. `client` là 'web', 'mobile' hoặc 'desktop'. */
    async startOAuth(provider, client) {
      const { url, secret } = await api.request('/api/auth/oauth/start', { method: 'POST', body: { provider, client }, skipAuthHandler: true })
      await storage.setItem(OAUTH_SECRET_KEY, secret)
      return url
    },
    /**
     * Gọi khi người dùng quay lại từ Google hoặc Facebook. Trả về { confirm } nếu email đã có tài khoản
     * và cần xác nhận bằng confirmOAuth. Gọi lại với cùng mã thì dùng chung một kết quả.
     */
    finishOAuth({ code, error }) {
      if (!code) return Promise.reject(new Error(oauthErrors[error] ?? oauthErrors.failed))
      if (finishing.code !== code) {
        const result = (async () => {
          const secret = await storage.getItem(OAUTH_SECRET_KEY)
          await storage.removeItem(OAUTH_SECRET_KEY)
          const data = await api.request('/api/auth/oauth/finish', { method: 'POST', body: { code, secret }, skipAuthHandler: true })
          return data.confirm ? { confirm: data.confirm } : { user: await apply(data) }
        })()
        finishing = { code, result }
      }
      return finishing.result
    },
    /** `reset` bỏ mật khẩu và các cách đăng nhập cũ, chỉ dùng được khi confirm.canReset. */
    async confirmOAuth({ ticket, password, reset }) {
      return { user: await apply(await api.request('/api/auth/oauth/confirm', { method: 'POST', body: { ticket, password, reset }, skipAuthHandler: true })) }
    },
    async signOut() {
      await api.request('/api/auth/logout', { method: 'POST', skipAuthHandler: true }).catch(() => {})
      await apply(null)
    },
    async updateName(name) {
      const { user } = await api.request('/api/auth/profile', { method: 'PATCH', body: { name } })
      const token = api.getToken()
      await apply({ token, user })
    },
    async requestPasswordReset(email) {
      await api.request('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
        skipAuthHandler: true,
      })
    },
    async updatePassword(password) {
      await api.request('/api/auth/change-password', { method: 'POST', body: { password } })
      const { user } = store.getSnapshot()
      if (user && !user.hasPassword) await apply({ token: api.getToken(), user: { ...user, hasPassword: true } })
    },
  }
}
