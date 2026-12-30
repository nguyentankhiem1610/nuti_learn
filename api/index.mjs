// Điểm vào của API trên Vercel. Chạy trên máy thì vẫn dùng apps/api/src/server.js.
import { createApiHandler } from '../apps/api/src/app.js'
import { loadConfig } from '../apps/api/src/config.js'
import { connectMongo } from '../apps/api/src/db.js'

let ready

// Giữ một kết nối cho mọi yêu cầu trong cùng tiến trình. Lỗi thì lần sau kết nối lại.
function getHandler() {
  ready ??= (async () => {
    if (!process.env.MONGODB_URI?.trim()) throw new Error('Thiếu biến môi trường MONGODB_URI.')
    const config = loadConfig()
    const { db } = await connectMongo(config)
    return createApiHandler({
      db,
      jwtSecret: config.jwtSecret,
      corsOrigin: config.corsOrigin,
      webOrigin: config.webOrigin,
      adminEmail: config.adminEmail,
      translateUrl: config.translateUrl,
      apiOrigin: config.apiOrigin,
      oauthCredentials: config.oauthCredentials,
      gemini: config.gemini,
    })
  })().catch((error) => {
    ready = undefined
    throw error
  })
  return ready
}

export default async function handler(req, res) {
  let handle
  try {
    handle = await getHandler()
  } catch (error) {
    console.error('[Nuti API] Không khởi động được:', error)
    res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: 'Máy chủ dữ liệu chưa sẵn sàng. Hãy thử lại sau ít phút.' }))
    return
  }
  await handle(req, res)
}
