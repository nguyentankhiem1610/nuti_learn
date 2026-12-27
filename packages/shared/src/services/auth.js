import { demoAdmin, demoUser } from '../data/user.js'
import { slugify } from '../utils/text.js'

const DEMO_SESSION_KEY = 'nuti:v1:session'
const MONGO_SESSION_KEY = 'nuti:v1:mongo_session'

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
    },
  }
}
