const OFFLINE = 'Chưa kết nối được máy chủ dịch. Hãy kiểm tra máy chủ dịch đang chạy rồi thử lại.'
const SLOW = 'Máy chủ dịch phản hồi quá lâu. Hãy thử lại sau ít phút.'
export const wakingHint = 'Máy dịch đang khởi động, thường mất dưới 30 giây. Bạn giữ màn hình này nhé.'
const finished = ['done', 'error', 'cancelled']

export const documentTypes = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.txt': 'text/plain',
}

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms) })

/** Kết nối tới máy chủ trong thư mục server/: dịch văn bản và dịch tệp. */
export function createTranslateServer({ url, getToken }) {
  const base = url.replace(/\/+$/, '')

  const headers = async () => {
    const token = await getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const request = async (path, { json, timeout = 180000, ...options } = {}) => {
    let response
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      response = await fetch(base + path, {
        ...options,
        signal: controller.signal,
        headers: { ...(json && { 'Content-Type': 'application/json' }), ...(await headers()) },
        ...(json && { body: JSON.stringify(json) }),
      })
    } catch (error) {
      throw new Error(controller.signal.aborted ? SLOW : OFFLINE, { cause: error })
    } finally {
      clearTimeout(timer)
    }
    if (response.ok) return response
    const { detail } = await response.json().catch(() => ({}))
    throw new Error(typeof detail === 'string' ? detail : 'Dịch vụ đang bận. Hãy thử lại sau ít phút.')
  }

  let warmedAt = 0

  return {
    /** Gọi trước để máy bật trong lúc người dùng còn đang gõ. Mỗi phút gọi nhiều nhất một lần. */
    warm() {
      if (Date.now() - warmedAt < 60000) return
      warmedAt = Date.now()
      fetch(`${base}/health`).catch(() => { warmedAt = 0 })
    },

    async text({ text, from, to }) {
      return (await (await request('/translate', { method: 'POST', json: { text, from, to } })).json()).text
    },

    /** Đọc chữ trong ảnh (base64). Chuỗi rỗng nghĩa là ảnh không có chữ. */
    async readImage(image) {
      return (await (await request('/ocr', { method: 'POST', json: { image } })).json()).text
    },

    /**
     * Gửi tệp rồi theo dõi đến khi dịch xong. `onProgress` nhận trạng thái mới nhất.
     * `isCancelled` trả về true thì hủy trên máy chủ và kết quả là null.
     */
    async document({ file, name, from, to, onProgress, isCancelled = () => false, interval = 1500 }) {
      const form = new FormData()
      form.append('file', file)
      form.append('name', name)
      form.append('from', from)
      form.append('to', to)
      let job = await (await request('/documents', { method: 'POST', body: form, timeout: 600000 })).json()
      let failures = 0
      while (!finished.includes(job.status)) {
        if (isCancelled()) {
          await request(`/documents/${job.id}`, { method: 'DELETE' }).catch(() => {})
          return null
        }
        onProgress?.(job)
        await wait(interval)
        try {
          job = await (await request(`/documents/${job.id}`)).json()
          failures = 0
        } catch (error) {
          // Mạng chập chờn thì thử lại vài lần, tệp vẫn đang được dịch trên máy chủ.
          failures += 1
          if (error.message !== OFFLINE || failures > 5) throw error
        }
      }
      if (job.status !== 'done') throw new Error(job.error ?? 'Đã hủy dịch tệp.')
      return job
    },

    /** Địa chỉ và header để ứng dụng tự tải tệp đã dịch về. */
    download: async (id) => ({ url: `${base}/documents/${id}/file`, headers: await headers() }),
  }
}
