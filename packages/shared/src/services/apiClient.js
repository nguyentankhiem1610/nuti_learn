export function createApiClient({ apiUrl, fetchImpl = globalThis.fetch, onUnauthorized }) {
  const baseUrl = apiUrl.trim().replace(/\/+$/, '')
  let token = null

  return {
    setToken(nextToken) {
      token = nextToken || null
    },
    getToken: () => token,
    async request(path, { method = 'GET', body, skipAuthHandler = false } = {}) {
      const headers = {}
      if (token) headers.Authorization = `Bearer ${token}`
      if (body !== undefined) headers['Content-Type'] = 'application/json'

      let response
      try {
        response = await fetchImpl(`${baseUrl}${path}`, {
          method,
          headers,
          ...(body !== undefined && { body: JSON.stringify(body) }),
        })
      } catch {
        throw new Error('Không kết nối được máy chủ dữ liệu. Hãy kiểm tra máy chủ API và kết nối mạng.')
      }

      const text = await response.text()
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
