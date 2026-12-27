// Cấp quyền quản trị viên (admin) cho một tài khoản theo email.
// Chạy: npm run make-admin -- email-cua-ban@example.com
import { loadConfig } from '../config.js'
import { connectMongo } from '../db.js'

const email = process.argv[2]?.trim().toLowerCase()
if (!email) {
  console.error('Cách dùng: npm run make-admin -- <email>')
  process.exit(1)
}

const config = loadConfig()
const { client, db } = await connectMongo(config)

try {
  const user = await db.collection('users').findOne({ email })
  if (!user) {
    console.error(`Không tìm thấy tài khoản nào có email "${email}". Hãy đăng ký tài khoản trên ứng dụng trước.`)
    process.exit(1)
  }
  await db.collection('users').updateOne({ id: user.id }, { $set: { role: 'admin', status: 'active' } })
  console.log(`Đã cấp quyền admin cho tài khoản ${user.name} (${user.email}).`)
} finally {
  await client.close()
}
