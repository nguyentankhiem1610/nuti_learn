const DEV_SECRET = 'nuti-dev-only-jwt-secret-change-in-production-2026'

export function loadConfig(env = process.env) {
  const isProd = env.NODE_ENV === 'production'
  const jwtSecret = env.JWT_SECRET?.trim() || (isProd ? '' : DEV_SECRET)
  if (!jwtSecret || (isProd && jwtSecret.length < 32)) {
    throw new Error('Cần cấu hình biến môi trường JWT_SECRET dài ít nhất 32 ký tự khi chạy production.')
  }

  // Vercel tự đặt VERCEL_PROJECT_PRODUCTION_URL, nên bản đã deploy có địa chỉ đúng dù quên WEB_ORIGIN.
  const deployed = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
  const port = Number(env.PORT || 4000)
  const webOrigin = (env.WEB_ORIGIN?.trim() || deployed || 'http://localhost:5173').replace(/\/+$/, '')

  return {
    mongoUri: env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017',
    mongoDbName: env.MONGODB_DB_NAME?.trim() || 'nuti',
    port,
    jwtSecret,
    corsOrigin: env.CORS_ORIGIN?.trim() || '*',
    webOrigin,
    // Google và Facebook trả người dùng về địa chỉ này. Trên Vercel, API nằm chung địa chỉ với web.
    apiOrigin: (env.API_ORIGIN?.trim() || (env.VERCEL ? webOrigin : `http://localhost:${port}`)).replace(/\/+$/, ''),
    // Thiếu khóa của bên nào thì nút của bên đó không hiện, các phần khác vẫn chạy.
    oauthCredentials: {
      google: { clientId: env.GOOGLE_CLIENT_ID?.trim(), clientSecret: env.GOOGLE_CLIENT_SECRET?.trim() },
      facebook: { clientId: env.FACEBOOK_APP_ID?.trim(), clientSecret: env.FACEBOOK_APP_SECRET?.trim() },
    },
    // Trợ lý Nuti trả lời bằng Gemini. Thiếu khóa thì trợ lý vẫn chạy theo mẫu có sẵn.
    gemini: { apiKey: env.GEMINI_API_KEY?.trim() || '', model: env.GEMINI_MODEL?.trim() || 'gemini-helium' },
    // Máy chủ dịch, để lưu lại từ mới. Trên Vercel dùng luôn VITE_TRANSLATE_URL đã đặt cho trang web.
    translateUrl: (env.TRANSLATE_URL?.trim() || env.VITE_TRANSLATE_URL?.trim() || '').replace(/\/+$/, ''),
    adminEmail: env.ADMIN_EMAIL?.trim().toLowerCase() || '',
  }
}
