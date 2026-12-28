import { createHmac } from 'node:crypto'
import { hashToken, randomToken, verifyPassword } from './crypto.js'

export const FLOWS = 'oauth_flows'
export const IDENTITIES = 'identities'

const GRAPH = 'https://graph.facebook.com/v27.0'
const MINUTE = 60_000
const MAX_PASSWORD_TRIES = 5
const CLIENTS = new Set(['web', 'mobile', 'desktop'])
const APP_LINK = 'nuti://oauth'

const cleanName = (name, email) => (String(name ?? '').trim() || email.split('@')[0]).slice(0, 80)

/**
 * Hai nhà cung cấp trả về cùng một dạng: { subject, email, verified, name }.
 * `verified` chỉ là true khi nhà cung cấp bảo đảm người này đang giữ hộp thư đó.
 */
const PROVIDERS = {
  google: {
    label: 'Google',
    authorizeUrl: ({ clientId, redirectUri, state, nonce }) =>
      `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
        response_type: 'code', client_id: clientId, redirect_uri: redirectUri, scope: 'openid email profile', state, nonce, prompt: 'select_account',
      })}`,
    async identify({ clientId, clientSecret, redirectUri, code, nonce, request }) {
      const { id_token: idToken } = await request('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri }),
      })
      // Mã này nhận thẳng từ Google qua HTTPS, nên chỉ cần kiểm tra nội dung, không cần kiểm tra chữ ký.
      const claims = JSON.parse(Buffer.from(String(idToken).split('.')[1] ?? '', 'base64url').toString('utf8'))
      const valid = ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss)
        && claims.aud === clientId && claims.nonce === nonce && claims.exp * 1000 > Date.now() && claims.sub
      if (!valid) throw new Error('ID token của Google không hợp lệ.')
      const email = String(claims.email ?? '').trim().toLowerCase()
      // Tài khoản Google có thể dùng email của hãng khác và email đó có thể đã đổi chủ.
      // Chỉ Gmail và tên miền Google Workspace (hd) là do chính Google quản lý.
      const verified = String(claims.email_verified) === 'true' && (email.endsWith('@gmail.com') || Boolean(claims.hd))
      return { subject: String(claims.sub), email, verified, name: claims.name }
    },
  },
  facebook: {
    label: 'Facebook',
    authorizeUrl: ({ clientId, redirectUri, state }) =>
      `https://www.facebook.com/v27.0/dialog/oauth?${new URLSearchParams({
        response_type: 'code', client_id: clientId, redirect_uri: redirectUri, scope: 'public_profile,email', state, auth_type: 'rerequest',
      })}`,
    async identify({ clientId, clientSecret, redirectUri, code, request }) {
      const { access_token: accessToken } = await request(`${GRAPH}/oauth/access_token?${new URLSearchParams({
        client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code,
      })}`)
      const time = String(Math.floor(Date.now() / 1000))
      const profile = await request(`${GRAPH}/me?${new URLSearchParams({
        fields: 'id,name,email', access_token: accessToken, appsecret_time: time,
        appsecret_proof: createHmac('sha256', clientSecret).update(`${accessToken}|${time}`).digest('hex'),
      })}`)
      if (!profile.id) throw new Error('Facebook không trả về mã người dùng.')
      // Tài liệu của Facebook không cam kết email đã xác minh, nên không dùng email này để tự nối tài khoản.
      return { subject: String(profile.id), email: String(profile.email ?? '').trim().toLowerCase(), verified: false, name: profile.name }
    },
  },
}

/**
 * Đăng nhập bằng Google và Facebook, dùng chung cho web, Android và bản Windows:
 * 1. Ứng dụng gọi start(), nhận địa chỉ để mở và một `secret` giữ lại trên máy.
 * 2. Nhà cung cấp trả người dùng về callback(), máy chủ gửi `code` dùng một lần về ứng dụng.
 * 3. Ứng dụng đổi code kèm secret lấy phiên đăng nhập. Thiếu một trong hai thì không đổi được, nên
 *    người chặn được liên kết, hoặc người gửi liên kết đăng nhập cho nạn nhân, đều không vào được tài khoản.
 */
export function createOAuth({ db, credentials = {}, apiOrigin, webOrigin, adminEmail, fetchImpl, createUser, HttpError }) {
  const flows = db.collection(FLOWS)
  const identities = db.collection(IDENTITIES)
  const users = db.collection('users')
  const enabled = Object.keys(PROVIDERS).filter((name) => credentials[name]?.clientId && credentials[name]?.clientSecret)
  const redirectUri = (provider) => `${apiOrigin}/api/auth/${provider}/callback`

  const save = async (kind, data, minutes) => {
    const token = randomToken(32)
    await flows.insertOne({ ...data, key: `${kind}:${hashToken(token)}`, expiresAt: new Date(Date.now() + minutes * MINUTE) })
    return token
  }

  /** Lấy ra và xóa luôn, nên mỗi mã chỉ dùng được một lần kể cả khi hai yêu cầu tới cùng lúc. */
  const take = async (kind, token) => {
    const key = `${kind}:${hashToken(token)}`
    const flow = await flows.findOne({ key })
    if (!flow || !(await flows.deleteOne({ key })).deletedCount) return null
    return new Date(flow.expiresAt).getTime() > Date.now() ? flow : null
  }

  const request = async (url, options) => {
    const response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(10_000) })
    const data = await response.json().catch(() => null)
    if (!response.ok || !data) {
      // Không ghi địa chỉ vì địa chỉ của Facebook có chứa khóa bí mật.
      const reason = data?.error_description || data?.error?.message || data?.error || 'không đọc được trả lời'
      throw new Error(`Nhà cung cấp trả về ${response.status}: ${reason}`)
    }
    return data
  }

  const link = async (user, { provider, subject }) => {
    try {
      await identities.insertOne({ key: `${provider}:${subject}`, provider, userId: user.id, createdAt: new Date().toISOString() })
    } catch (error) {
      if (error?.code !== 11000) throw error
    }
  }

  const signInAs = (user) => {
    if (user.status === 'suspended') throw new HttpError(403, 'Tài khoản đang bị tạm khóa. Hãy liên hệ quản trị viên.')
    return { user }
  }

  /** Trả về { user } khi vào được ngay, hoặc { confirm } khi email đã có tài khoản và cần người dùng xác nhận. */
  const resolve = async (identity) => {
    const known = await identities.findOne({ key: `${identity.provider}:${identity.subject}` })
    if (known) {
      const user = await users.findOne({ id: known.userId })
      if (user) return signInAs(user)
      await identities.deleteOne({ key: known.key })
    }

    const { label } = PROVIDERS[identity.provider]
    if (!identity.email) {
      throw new HttpError(400, `Tài khoản ${label} này chưa cho Nuti biết email. Hãy cho phép chia sẻ email hoặc chọn cách đăng nhập khác.`)
    }

    const owner = await users.findOne({ email: identity.email })
    if (!owner) {
      const user = await createUser({
        name: cleanName(identity.name, identity.email),
        email: identity.email,
        emailVerified: identity.verified,
        role: identity.verified && adminEmail && identity.email === adminEmail ? 'admin' : 'learner',
      })
      await link(user, identity)
      return { user }
    }

    signInAs(owner)
    if (identity.verified && owner.emailVerified) {
      await link(owner, identity)
      return { user: owner }
    }

    // Đăng ký bằng mật khẩu không kiểm tra hộp thư, nên tài khoản đang có có thể do người khác lập bằng email này.
    // Vì vậy cần mật khẩu, hoặc (khi Google bảo đảm email) gỡ mọi cách đăng nhập cũ rồi mới nối.
    const hasPassword = Boolean(owner.passwordHash)
    if (!hasPassword && !identity.verified) {
      throw new HttpError(409, 'Email này đã có tài khoản Nuti với cách đăng nhập khác. Hãy dùng lại cách bạn đã đăng nhập trước đó.')
    }
    const { provider, subject, email, verified } = identity
    const ticket = await save('ticket', { provider, subject, email, verified, userId: owner.id, tries: 0 }, 10)
    return { confirm: { ticket, provider, email, hasPassword, canReset: verified } }
  }

  return {
    providers: enabled,

    async start({ provider, client }) {
      if (!enabled.includes(provider)) throw new HttpError(404, 'Cách đăng nhập này chưa được bật.')
      if (!CLIENTS.has(client)) throw new HttpError(400, 'Ứng dụng không hợp lệ.')
      const secret = randomToken(32)
      const nonce = randomToken(16)
      const state = await save('state', { provider, client, nonce, secretHash: hashToken(secret) }, 15)
      const url = PROVIDERS[provider].authorizeUrl({ clientId: credentials[provider].clientId, redirectUri: redirectUri(provider), state, nonce })
      return { url, secret }
    },

    /** Trả về { location } để chuyển hướng, hoặc { page } là trang mở lại ứng dụng Windows. */
    async callback(provider, query) {
      const flow = await take('state', query.get('state') ?? '')
      const back = (params) => {
        const search = new URLSearchParams(params)
        if (flow?.client === 'desktop') return { page: openAppPage(`${APP_LINK}?${search}`) }
        // Dấu # ở cuối để trình duyệt không chép đuôi "#_=_" của Facebook sang địa chỉ mới.
        return { location: `${flow?.client === 'mobile' ? APP_LINK : `${webOrigin}/login`}?${search}#` }
      }
      if (!flow || flow.provider !== provider || !enabled.includes(provider)) return back({ oauth_error: 'expired' })
      if (query.get('error')) return back({ oauth_error: query.get('error') === 'access_denied' ? 'cancelled' : 'failed' })

      try {
        const identity = await PROVIDERS[provider].identify({
          ...credentials[provider], redirectUri: redirectUri(provider), code: query.get('code') ?? '', nonce: flow.nonce, request,
        })
        return back({ oauth_code: await save('code', { ...identity, provider, secretHash: flow.secretHash }, 5) })
      } catch (error) {
        console.error(`[Nuti Auth] Đăng nhập ${provider} lỗi:`, error.message)
        return back({ oauth_error: 'failed' })
      }
    },

    async finish({ code, secret }) {
      const identity = await take('code', String(code ?? ''))
      if (!identity || identity.secretHash !== hashToken(secret ?? '')) {
        throw new HttpError(400, 'Lượt đăng nhập này đã hết hạn. Hãy bấm đăng nhập lại.')
      }
      return resolve(identity)
    },

    /** Nối vào tài khoản đang có: bằng mật khẩu Nuti, hoặc `reset` để bỏ các cách đăng nhập cũ. */
    async confirm({ ticket, password, reset }) {
      const flow = await take('ticket', String(ticket ?? ''))
      const user = flow && (await users.findOne({ id: flow.userId }))
      if (!user) throw new HttpError(410, 'Lượt đăng nhập này đã hết hạn. Hãy bấm đăng nhập lại.')
      signInAs(user)

      if (reset === true && flow.verified) {
        await identities.deleteMany({ userId: user.id })
        // Phiên cấp trước thời điểm này không còn dùng được, xem requireActiveUser.
        await users.updateOne({ id: user.id }, { $set: { passwordHash: null, sessionsFrom: Math.floor(Date.now() / 1000) } })
      } else if (!(await verifyPassword(String(password ?? ''), user.passwordHash))) {
        const { _id, ...rest } = flow
        if (flow.tries + 1 >= MAX_PASSWORD_TRIES) throw new HttpError(410, 'Sai mật khẩu quá nhiều lần. Hãy bấm đăng nhập lại.')
        await flows.insertOne({ ...rest, tries: flow.tries + 1 })
        throw new HttpError(400, 'Mật khẩu chưa đúng.')
      }

      if (flow.verified) await users.updateOne({ id: user.id }, { $set: { emailVerified: true } })
      await link(user, flow)
      return { user: await users.findOne({ id: user.id }) }
    },

    forget: (userId) => identities.deleteMany({ userId }),
  }
}

const openAppPage = (link) => {
  const href = link.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  return `<!doctype html>
<html lang="vi">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="refresh" content="0;url=${href}">
<title>Quay lại Nuti</title>
<style>body{font:17px/1.6 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;color:#1e293b;background:#f8fafc}a{display:inline-block;margin-top:8px;padding:12px 24px;border-radius:14px;background:#2563eb;color:#fff;font-weight:700;text-decoration:none}</style>
<main><h1>Quay lại Nuti</h1><p>Nếu trình duyệt hỏi, hãy chọn mở Nuti. Sau đó bạn có thể đóng trang này.</p><a href="${href}">Mở Nuti</a></main>
</html>`
}
