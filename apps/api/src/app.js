import { createId, createSampleTranslator, isLive } from '@nuti/shared'
import { collections, isUserCollection, isValidCollection, userCollections } from '@nuti/shared/schema'
import { createAssistant } from './assistant.js'
import { hashPassword, hashToken, randomToken, signJwt, verifyJwt, verifyPassword } from './crypto.js'
import { createOAuth } from './oauth.js'
import { createTerms, REPORTS } from './terms.js'

const MAX_BODY_BYTES = 10 * 1024 * 1024
const ROLES = new Set(['learner', 'editor', 'admin'])
const USER_STATUSES = new Set(['active', 'suspended'])
const LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const toPublicUser = (doc) => {
  if (!doc) return null
  const { _id, passwordHash, sessionsFrom: _sessionsFrom, ...rest } = doc
  return { ...rest, hasPassword: Boolean(passwordHash) }
}

const stripInternal = (doc) => {
  if (!doc) return null
  const { _id, userId: _userId, passwordHash: _passwordHash, ...rest } = doc
  return rest
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8 || !/\d/.test(password)) {
    throw new HttpError(400, 'Mật khẩu cần ít nhất 8 ký tự và có ít nhất một chữ số.')
  }
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_BODY_BYTES) throw new HttpError(413, 'Dữ liệu gửi lên vượt quá giới hạn cho phép.')
    chunks.push(chunk)
  }
  if (!chunks.length) return {}
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'Dữ liệu JSON phải là một đối tượng.')
    }
    return parsed
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, 'Dữ liệu JSON không hợp lệ.')
  }
}

function resolveCorsOrigin(configured, requestOrigin) {
  if (!configured || configured === '*') return '*'
  const allowed = configured.split(',').map((item) => item.trim()).filter(Boolean)
  if (requestOrigin && allowed.includes(requestOrigin)) return requestOrigin
  return allowed[0] ?? '*'
}

export function createApiHandler({
  db,
  jwtSecret,
  corsOrigin = '*',
  webOrigin = 'http://localhost:5173',
  adminEmail = '',
  translateUrl = '',
  apiOrigin = 'http://localhost:4000',
  oauthCredentials = {},
  gemini = {},
  fetchImpl = globalThis.fetch,
  onResetLink,
}) {
  // Chưa có dịch vụ gửi email thì ghi liên kết ra log máy chủ để quản trị viên gửi giúp.
  const sendResetLink = onResetLink ?? (({ email, link }) => console.log(`[Nuti Auth] Liên kết đặt lại mật khẩu cho ${email}: ${link}`))
  const terms = createTerms({ db, translateUrl, fetchImpl, HttpError })
  const assistant = createAssistant({ db, ...gemini, fetchImpl, HttpError })

  const createUser = async ({ name, email, role, ...rest }) => {
    const now = new Date().toISOString()
    const userDoc = { id: createId(), name, email, ...rest, role, status: 'active', level: 'A1', createdAt: now }
    try {
      await db.collection('users').insertOne({ ...userDoc })
    } catch (error) {
      if (error?.code === 11000) throw new HttpError(409, 'Email này đã có tài khoản. Hãy đăng nhập.')
      throw error
    }
    await db.collection(collections.folders).updateOne(
      { userId: userDoc.id, id: 'folder-general' },
      {
        $setOnInsert: {
          userId: userDoc.id,
          id: 'folder-general',
          name: 'Từ vựng chung',
          color: 'primary',
          createdAt: now,
        },
      },
      { upsert: true },
    )
    return userDoc
  }

  const oauth = createOAuth({ db, credentials: oauthCredentials, apiOrigin, webOrigin, adminEmail, fetchImpl, createUser, HttpError })

  const sendJson = (req, res, status, payload) => {
    const originHeader = resolveCorsOrigin(corsOrigin, req.headers.origin)
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': originHeader,
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      ...(originHeader !== '*' && { Vary: 'Origin' }),
    })
    res.end(JSON.stringify(payload))
  }

  const requireActiveUser = async (req) => {
    const header = req.headers.authorization || ''
    const match = header.match(/^Bearer\s+(.+)$/i)
    if (!match) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.')
    const payload = verifyJwt(match[1].trim(), jwtSecret)
    if (!payload?.sub) throw new HttpError(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.')
    const user = await db.collection('users').findOne({ id: payload.sub })
    if (!user) throw new HttpError(401, 'Tài khoản không còn tồn tại.')
    if (user.sessionsFrom && payload.iat < user.sessionsFrom) {
      throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.')
    }
    if (user.status === 'suspended') {
      throw new HttpError(403, 'Tài khoản đang bị tạm khóa. Hãy liên hệ quản trị viên.')
    }
    return user
  }

  const findPublishedCourseIds = async () => {
    const courses = await db.collection(collections.courses).find({ status: 'published' }).toArray()
    return courses.map((course) => course.id)
  }

  /** Bài học mà học viên được thấy: khóa đã xuất bản và bài không phải bản nháp. */
  const findLiveLessons = async () => {
    const docs = await db.collection(collections.lessons)
      .find({ courseId: { $in: await findPublishedCourseIds() } })
      .sort({ createdAt: -1, id: 1 })
      .toArray()
    return docs.filter(isLive)
  }

  const requireStaff = (user) => {
    if (!['editor', 'admin'].includes(user.role)) {
      throw new HttpError(403, 'Bạn không có quyền chỉnh sửa nội dung.')
    }
  }

  const requireAdmin = (user) => {
    if (user.role !== 'admin') {
      throw new HttpError(403, 'Chỉ quản trị viên mới có quyền thực hiện thao tác này.')
    }
  }

  return async function handleRequest(req, res) {
    if (req.method === 'OPTIONS') {
      sendJson(req, res, 204, {})
      return
    }

    try {
      const url = new URL(req.url || '/', 'http://localhost')
      let segments
      try {
        segments = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
      } catch {
        throw new HttpError(400, 'Đường dẫn không hợp lệ.')
      }

      // GET /api/health
      if (req.method === 'GET' && url.pathname === '/api/health') {
        if (typeof db.command === 'function') await db.command({ ping: 1 })
        // `translator` là false thì từ mới do máy dịch không được lưu, vì API không biết địa chỉ máy dịch.
        // `assistant` là false thì trợ lý chỉ trả lời theo mẫu, vì API chưa có GEMINI_API_KEY.
        sendJson(req, res, 200, { ok: true, database: 'mongodb', translator: Boolean(translateUrl), assistant: Boolean(gemini.apiKey) })
        return
      }

      // /api/auth/*
      if (segments[0] === 'api' && segments[1] === 'auth') {
        const action = segments[2]

        if (req.method === 'GET' && action === 'providers') {
          sendJson(req, res, 200, { providers: oauth.providers })
          return
        }

        // Google và Facebook trả người dùng về đây, nên trả lời bằng chuyển hướng chứ không phải JSON.
        if (req.method === 'GET' && segments[3] === 'callback') {
          const { location, page } = await oauth.callback(action, url.searchParams)
          const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
          if (location) res.writeHead(302, { ...headers, Location: location })
          else res.writeHead(200, { ...headers, 'Content-Type': 'text/html; charset=utf-8' })
          res.end(page)
          return
        }

        if (req.method === 'POST' && action === 'oauth') {
          const body = await readJsonBody(req)
          if (segments[3] === 'start') {
            sendJson(req, res, 200, await oauth.start(body))
            return
          }
          if (segments[3] === 'finish' || segments[3] === 'confirm') {
            const { user, confirm } = await oauth[segments[3]](body)
            sendJson(req, res, 200, user ? { token: signJwt({ sub: user.id }, jwtSecret), user: toPublicUser(user) } : { confirm })
            return
          }
        }

        if (req.method === 'POST' && action === 'register') {
          const body = await readJsonBody(req)
          const name = String(body.name ?? '').trim()
          const email = String(body.email ?? '').trim().toLowerCase()
          const password = String(body.password ?? '')
          if (!name || name.length > 80) throw new HttpError(400, 'Họ và tên cần từ 1 đến 80 ký tự.')
          if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Email chưa đúng định dạng.')
          validatePassword(password)

          const existing = await db.collection('users').findOne({ email })
          if (existing) throw new HttpError(409, 'Email này đã có tài khoản. Hãy đăng nhập.')

          const userDoc = await createUser({
            name,
            email,
            passwordHash: await hashPassword(password),
            role: adminEmail && email === adminEmail ? 'admin' : 'learner',
          })

          const token = signJwt({ sub: userDoc.id }, jwtSecret)
          sendJson(req, res, 201, { token, user: toPublicUser(userDoc), needsConfirmation: false })
          return
        }

        if (req.method === 'POST' && action === 'login') {
          const body = await readJsonBody(req)
          const email = String(body.email ?? '').trim().toLowerCase()
          const password = String(body.password ?? '')
          const user = await db.collection('users').findOne({ email })
          if (!user || !(await verifyPassword(password, user.passwordHash))) {
            throw new HttpError(401, 'Email hoặc mật khẩu chưa đúng.')
          }
          if (user.status === 'suspended') {
            throw new HttpError(403, 'Tài khoản đang bị tạm khóa. Hãy liên hệ quản trị viên.')
          }
          const token = signJwt({ sub: user.id }, jwtSecret)
          sendJson(req, res, 200, { token, user: toPublicUser(user) })
          return
        }

        if (req.method === 'GET' && action === 'me') {
          const user = await requireActiveUser(req)
          sendJson(req, res, 200, { user: toPublicUser(user) })
          return
        }

        if (req.method === 'PATCH' && action === 'profile') {
          const user = await requireActiveUser(req)
          const body = await readJsonBody(req)
          const name = String(body.name ?? '').trim()
          if (!name || name.length > 80) throw new HttpError(400, 'Họ và tên cần từ 1 đến 80 ký tự.')
          await db.collection('users').updateOne({ id: user.id }, { $set: { name } })
          const updated = await db.collection('users').findOne({ id: user.id })
          sendJson(req, res, 200, { user: toPublicUser(updated) })
          return
        }

        if (req.method === 'POST' && action === 'change-password') {
          const user = await requireActiveUser(req)
          const body = await readJsonBody(req)
          validatePassword(body.password)
          const passwordHash = await hashPassword(body.password)
          await db.collection('users').updateOne({ id: user.id }, { $set: { passwordHash } })
          sendJson(req, res, 200, { ok: true })
          return
        }

        if (req.method === 'POST' && action === 'forgot-password') {
          const body = await readJsonBody(req)
          const email = String(body.email ?? '').trim().toLowerCase()
          if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Email chưa đúng định dạng.')
          const user = await db.collection('users').findOne({ email })
          if (user && user.status === 'active') {
            const rawToken = randomToken(32)
            await db.collection('password_resets').insertOne({
              tokenHash: hashToken(rawToken),
              userId: user.id,
              expiresAt: new Date(Date.now() + 30 * 60_000),
              createdAt: new Date().toISOString(),
            })
            const link = `${webOrigin}/reset-password?reset_token=${encodeURIComponent(rawToken)}`
            await sendResetLink({ email: user.email, link, token: rawToken })
          }
          // Trả lời giống nhau dù email có tài khoản hay không, để không lộ ai đã đăng ký.
          if (!onResetLink) throw new HttpError(503, 'Nuti chưa gửi được email đặt lại mật khẩu. Hãy liên hệ quản trị viên để được giúp.')
          sendJson(req, res, 200, { ok: true })
          return
        }

        if (req.method === 'POST' && action === 'verify-reset') {
          const body = await readJsonBody(req)
          const rawToken = String(body.token ?? '').trim()
          if (!rawToken) throw new HttpError(400, 'Thiếu mã đặt lại mật khẩu.')
          const tokenHash = hashToken(rawToken)
          const record = await db.collection('password_resets').findOne({ tokenHash })
          if (!record || new Date(record.expiresAt).getTime() <= Date.now()) {
            if (record) await db.collection('password_resets').deleteOne({ tokenHash })
            throw new HttpError(400, 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.')
          }
          await db.collection('password_resets').deleteOne({ tokenHash })
          const user = await db.collection('users').findOne({ id: record.userId })
          if (!user || user.status !== 'active') {
            throw new HttpError(403, 'Tài khoản không khả dụng.')
          }
          const jwt = signJwt({ sub: user.id }, jwtSecret)
          sendJson(req, res, 200, { token: jwt, user: toPublicUser(user) })
          return
        }

        if (req.method === 'POST' && action === 'logout') {
          sendJson(req, res, 200, { ok: true })
          return
        }
      }

      // /api/functions/:fn
      if (segments[0] === 'api' && segments[1] === 'functions' && req.method === 'POST') {
        const user = await requireActiveUser(req)
        const fn = segments[2]
        const body = await readJsonBody(req)

        const from = body.from === 'vi' ? 'vi' : 'en'

        if (fn === 'lookup') {
          sendJson(req, res, 200, await terms.lookup({ text: terms.readText(body.text, 'từ cần tra'), from }))
          return
        }

        if (fn === 'approved') {
          sendJson(req, res, 200, await terms.listApproved())
          return
        }

        if (fn === 'remember') {
          const text = terms.readText(body.text, 'từ cần lưu')
          sendJson(req, res, 200, await terms.remember({ text, from, authorization: req.headers.authorization }))
          return
        }

        if (fn === 'report') {
          sendJson(req, res, 201, await terms.report({ user, body, from }))
          return
        }

        if (fn === 'translate') {
          const text = String(body.text ?? '')
          const [words, lessons] = await Promise.all([
            db.collection(collections.words).find({ status: 'published' }).toArray(),
            findLiveLessons(),
          ])
          const output = createSampleTranslator({ words, lessons })(text, from)
          sendJson(req, res, 200, { text: output.result, missing: output.missing, quality: output.quality })
          return
        }

        if (fn === 'assistant') {
          sendJson(req, res, 200, await assistant.ask({ user, body }))
          return
        }

        if (fn === 'ocr') {
          sendJson(req, res, 200, { text: null })
          return
        }
      }

      // /api/reports[/:id]: báo cáo dịch sai, chỉ quản trị viên xem và duyệt
      if (segments[0] === 'api' && segments[1] === 'reports') {
        const user = await requireActiveUser(req)
        requireAdmin(user)
        if (req.method === 'GET' && !segments[2]) {
          sendJson(req, res, 200, await terms.listReports())
          return
        }
        if (req.method === 'PATCH' && segments[2]) {
          sendJson(req, res, 200, await terms.review({ id: segments[2], body: await readJsonBody(req), admin: user }))
          return
        }
      }

      // /api/collections/:name[/:id]
      if (segments[0] === 'api' && segments[1] === 'collections') {
        const user = await requireActiveUser(req)
        const name = segments[2]
        const itemId = segments[3]

        if (!name || !isValidCollection(name)) {
          throw new HttpError(404, 'Không tìm thấy tập dữ liệu yêu cầu.')
        }

        const mongoName = collections[name]

        // 1. Các tập dữ liệu cá nhân của từng người học
        if (isUserCollection(name)) {
          const col = db.collection(mongoName)

          if (req.method === 'GET' && !itemId) {
            const docs = await col.find({ userId: user.id }).sort({ createdAt: -1, id: 1 }).toArray()
            sendJson(req, res, 200, docs.map(stripInternal))
            return
          }

          if (req.method === 'POST' && !itemId) {
            const body = await readJsonBody(req)
            const clean = stripInternal(body)
            const doc = {
              ...clean,
              id: String(clean.id || createId()),
              createdAt: String(clean.createdAt || new Date().toISOString()),
              userId: user.id,
            }
            await col.replaceOne({ userId: user.id, id: doc.id }, doc, { upsert: true })
            sendJson(req, res, 201, stripInternal(doc))
            return
          }

          if (req.method === 'PATCH' && itemId) {
            const body = await readJsonBody(req)
            const { id: _ignoreId, ...patch } = stripInternal(body)
            const existing = await col.findOne({ userId: user.id, id: itemId })
            if (!existing) throw new HttpError(404, 'Mục này không còn tồn tại.')
            await col.updateOne({ userId: user.id, id: itemId }, { $set: patch })
            const updated = await col.findOne({ userId: user.id, id: itemId })
            sendJson(req, res, 200, stripInternal(updated))
            return
          }

          if (req.method === 'DELETE' && itemId) {
            await col.deleteOne({ userId: user.id, id: itemId })
            sendJson(req, res, 200, { ok: true })
            return
          }

          if (req.method === 'DELETE' && !itemId) {
            await col.deleteMany({ userId: user.id })
            sendJson(req, res, 200, { ok: true })
            return
          }
        }

        // 2. Tập dữ liệu người dùng (quản trị tài khoản)
        if (name === 'users') {
          const col = db.collection('users')

          if (req.method === 'GET' && !itemId) {
            if (user.role === 'admin') {
              const docs = await col.find({}).sort({ createdAt: -1, id: 1 }).toArray()
              sendJson(req, res, 200, docs.map(toPublicUser))
            } else {
              sendJson(req, res, 200, [toPublicUser(user)])
            }
            return
          }

          if (req.method === 'PATCH' && itemId) {
            requireAdmin(user)
            const body = await readJsonBody(req)
            const existing = await col.findOne({ id: itemId })
            if (!existing) throw new HttpError(404, 'Người dùng không tồn tại.')

            const patch = {}
            if (body.role !== undefined) {
              if (!ROLES.has(body.role)) throw new HttpError(400, 'Vai trò không hợp lệ.')
              patch.role = body.role
            }
            if (body.status !== undefined) {
              if (!USER_STATUSES.has(body.status)) throw new HttpError(400, 'Trạng thái không hợp lệ.')
              patch.status = body.status
            }
            if (body.level !== undefined) {
              if (!LEVELS.has(body.level)) throw new HttpError(400, 'Trình độ không hợp lệ.')
              patch.level = body.level
            }

            if (
              itemId === user.id &&
              ((patch.role && patch.role !== existing.role) || (patch.status && patch.status !== existing.status))
            ) {
              throw new HttpError(403, 'Bạn không thể tự đổi quyền hoặc trạng thái của chính mình.')
            }

            await col.updateOne({ id: itemId }, { $set: patch })
            const updated = await col.findOne({ id: itemId })
            sendJson(req, res, 200, toPublicUser(updated))
            return
          }

          if (req.method === 'DELETE' && itemId) {
            requireAdmin(user)
            if (itemId === user.id) {
              throw new HttpError(403, 'Bạn không thể tự xóa tài khoản của chính mình.')
            }
            await col.deleteOne({ id: itemId })
            await oauth.forget(itemId)
            for (const userCol of Object.values(userCollections)) {
              await db.collection(userCol).deleteMany({ userId: itemId })
            }
            await db.collection(REPORTS).deleteMany({ userId: itemId })
            sendJson(req, res, 200, { ok: true })
            return
          }

          throw new HttpError(403, 'Người dùng mới cần tự đăng ký tài khoản trên ứng dụng.')
        }

        // 3. Các tập dữ liệu nội dung học tập (words, wordSets, courses, chapters, lessons, exercises, questions)
        const col = db.collection(mongoName)
        const isStaff = ['editor', 'admin'].includes(user.role)

        if (req.method === 'GET' && !itemId) {
          if (!isStaff && name === 'lessons') {
            sendJson(req, res, 200, (await findLiveLessons()).map(stripInternal))
            return
          }
          let filter = {}
          if (!isStaff) {
            if (['words', 'wordSets', 'courses', 'exercises'].includes(name)) {
              filter = { status: 'published' }
            } else if (name === 'chapters') {
              filter = { courseId: { $in: await findPublishedCourseIds() } }
            } else if (name === 'questions') {
              const publishedExercises = await db.collection(collections.exercises).find({ status: 'published' }).toArray()
              filter = { exerciseId: { $in: publishedExercises.map((exercise) => exercise.id) } }
            }
          }
          const docs = await col.find(filter).sort({ createdAt: -1, id: 1 }).toArray()
          sendJson(req, res, 200, docs.map(stripInternal))
          return
        }

        if (req.method === 'POST' && !itemId) {
          requireStaff(user)
          const body = await readJsonBody(req)
          const clean = stripInternal(body)
          const doc = {
            ...clean,
            id: String(clean.id || createId()),
            createdAt: String(clean.createdAt || new Date().toISOString()),
          }
          try {
            await col.insertOne({ ...doc })
          } catch (error) {
            if (error?.code === 11000) throw new HttpError(409, 'Mục có mã định danh này đã tồn tại.')
            throw error
          }
          sendJson(req, res, 201, doc)
          return
        }

        if (req.method === 'PATCH' && itemId) {
          requireStaff(user)
          const body = await readJsonBody(req)
          const { id: _ignoreId, ...patch } = stripInternal(body)
          const existing = await col.findOne({ id: itemId })
          if (!existing) throw new HttpError(404, 'Mục này không còn tồn tại.')
          await col.updateOne({ id: itemId }, { $set: patch })
          const updated = await col.findOne({ id: itemId })
          sendJson(req, res, 200, stripInternal(updated))
          return
        }

        if (req.method === 'DELETE' && itemId) {
          requireStaff(user)
          if (name === 'courses') {
            await db.collection(collections.lessons).deleteMany({ courseId: itemId })
            await db.collection(collections.chapters).deleteMany({ courseId: itemId })
          } else if (name === 'chapters') {
            await db.collection(collections.lessons).deleteMany({ chapterId: itemId })
          } else if (name === 'exercises') {
            await db.collection(collections.questions).deleteMany({ exerciseId: itemId })
            await db.collection(collections.lessons).updateMany({ exerciseId: itemId }, { $set: { exerciseId: '' } })
          }
          await col.deleteOne({ id: itemId })
          sendJson(req, res, 200, { ok: true })
          return
        }

        throw new HttpError(403, 'Chỉ xóa được dữ liệu cá nhân của chính bạn.')
      }

      throw new HttpError(404, 'Không tìm thấy đường dẫn API yêu cầu.')
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(req, res, error.status, { error: error.message })
        return
      }
      console.error('[Nuti API Error]', error)
      sendJson(req, res, 500, { error: 'Máy chủ gặp sự cố. Hãy thử lại sau ít phút.' })
    }
  }
}
