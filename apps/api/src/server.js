import { createServer } from 'node:http'
import { createApiHandler } from './app.js'
import { loadConfig } from './config.js'
import { connectMongo } from './db.js'

const config = loadConfig()
const { client, db } = await connectMongo(config)
const handler = createApiHandler({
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

const server = createServer(handler)

server.listen(config.port, () => {
  console.log(`[Nuti API] Đã kết nối MongoDB (${config.mongoDbName}) và lắng nghe tại http://localhost:${config.port}`)
})

const shutdown = async () => {
  server.close()
  await client.close()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
