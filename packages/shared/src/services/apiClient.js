export function createApiClient({ apiUrl, fetchImpl = globalThis.fetch, onUnauthorized }) {
  const baseUrl = apiUrl.trim().replace(/\/+$/, '')
  let token = null

  return {
    setToken(nextToken) {
      token = nextToken || null
    },
    getToken: () => token,
    async request(path, { method = 'GET', body, skipAuthHandler = false, timeout } = {}) {
      const headers = {}
      if (token) headers.Authorization = `Bearer ${token}`
      if (body !== undefined) headers['Content-Type'] = 'application/json'

      // Mạng yếu có thể treo rất lâu, nên lệnh nào có cách xử lý khi mất mạng thì đặt timeout.
      const controller = timeout ? new AbortController() : null
      const timer = controller && setTimeout(() => controller.abort(), timeout)
      let response
      let text
      try {
        response = await fetchImpl(`${baseUrl}${path}`, {
          method,
          headers,
          ...(body !== undefined && { body: JSON.stringify(body) }),
          ...(controller && { signal: controller.signal }),
        })
        text = await response.text()
      } catch {
        const error = new Error('Không kết nối được máy chủ dữ liệu. Hãy kiểm tra máy chủ API và kết nối mạng.')
        error.offline = true
        throw error
      } finally {
        clearTimeout(timer)
      }

      let data = null
      if (text) {
        try {
          data = JSON.parse(text)
        } catch {
          data = null
        }
      }

      if (!response.ok) {
        if (response.status === 401 && token && !skipAuthHandler) {
          onUnauthorized?.()
        }
        const error = new Error(data?.error || 'Yêu cầu không thành công. Hãy thử lại.')
        error.status = response.status
        throw error
      }

      return data
    },
  }
}
