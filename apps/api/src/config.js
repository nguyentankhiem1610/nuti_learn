const DEV_SECRET = 'nuti-dev-only-jwt-secret-change-in-production-2026'

export function loadConfig(env = process.env) {
  const isProd = env.NODE_ENV === 'production'
  const jwtSecret = env.JWT_SECRET?.trim() || (isProd ? '' : DEV_SECRET)
  if (!jwtSecret || (isProd && jwtSecret.length < 32)) {
    throw new Error('Cần cấu hình biến môi trường JWT_SECRET dài ít nhất 32 ký tự khi chạy production.')
  }

  return {
    mongoUri: env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017',
    mongoDbName: env.MONGODB_DB_NAME?.trim() || 'nuti',
    port: Number(env.PORT || 4000),
    jwtSecret,
    corsOrigin: env.CORS_ORIGIN?.trim() || '*',
    webOrigin: (env.WEB_ORIGIN?.trim() || 'http://localhost:5173').replace(/\/+$/, ''),
    // Máy chủ dịch, để lưu lại từ mới. Trên Vercel dùng luôn VITE_TRANSLATE_URL đã đặt cho trang web.
    translateUrl: (env.TRANSLATE_URL?.trim() || env.VITE_TRANSLATE_URL?.trim() || '').replace(/\/+$/, ''),
    adminEmail: env.ADMIN_EMAIL?.trim().toLowerCase() || '',
  }
}
