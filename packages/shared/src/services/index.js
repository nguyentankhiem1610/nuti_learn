import { explainGrammar } from '../logic/grammar.js'
import { isShareableTerm } from '../logic/terms.js'
import { createSampleTranslator } from '../logic/translate.js'
import { createApiClient } from './apiClient.js'
import { createDemoAuth, createMongoAuth } from './auth.js'
import { createCollection } from './collection.js'
import { createContentService } from './content.js'
import { createLocalDriver } from './localDriver.js'
import { createMongoDriver } from './mongoDriver.js'
import { collections as collectionSchema, isUserCollection } from './schema.js'
import { createStudyService } from './study.js'
import { createTranslateServer } from './translateServer.js'

/**
 * Điểm khởi tạo duy nhất cho cả hai ứng dụng (Web và Android).
 * Có apiUrl: kết nối máy chủ API lưu trữ trên MongoDB. Không có: chạy demo trên thiết bị.
 * Có translateUrl: dịch bằng máy chủ trong server/, ở cả hai chế độ.
 */
export function createNuti({
  storage,
  apiUrl,
  translateUrl,
  fetchImpl = globalThis.fetch,
  getInitialResetToken,
  clearInitialResetToken,
}) {
  let userId = null
  let auth = null
  const getUserId = () => userId
  const api = apiUrl?.trim()
    ? createApiClient({
        apiUrl,
        fetchImpl,
        onUnauthorized: () => auth?.clearSession?.(),
      })
    : null

  const driver = api ? createMongoDriver({ api }) : createLocalDriver({ storage, getUserId })
  const collections = Object.fromEntries(
    Object.keys(collectionSchema).map((name) => [name, createCollection(name, driver)]),
  )

  const onUserChange = (user) => {
    if (userId === (user?.id ?? null)) return
    userId = user?.id ?? null
    for (const [name, collection] of Object.entries(collections)) {
      if (api || isUserCollection(name)) collection.reset()
    }
  }

  auth = api
    ? createMongoAuth({ storage, api, onUserChange, getInitialResetToken, clearInitialResetToken })
    : createDemoAuth({ storage, onUserChange })

  const invoke = (name, body) => api.request(`/api/functions/${name}`, { method: 'POST', body })

  // Máy chủ dịch chạy riêng, nhận token đăng nhập để hỏi API xem người dùng có hợp lệ không.
  const server = translateUrl?.trim() ? createTranslateServer({ url: translateUrl.trim(), getToken: () => api?.getToken() ?? null }) : null

  /** Tra bản đã duyệt, từ điển rồi bản máy dịch đã lưu. Tra lỗi thì coi như chưa có, để vẫn dịch được bằng máy. */
  const lookup = async ({ text, from }) => (api ? invoke('lookup', { text, from }).catch(() => null) : null)

  const translate = async ({ text, from, to }) => {
    let output
    const known = await lookup({ text, from })
    const details = { entries: known?.entries ?? [], ipa: known?.ipa ?? '', form: known?.form ?? null }
    if (known?.text) {
      output = { result: known.text, missing: [], quality: 'full', source: known.source, ...details }
    } else if (server) {
      output = { result: await server.text({ text, from, to }), missing: [], quality: 'full', source: 'machine', ...details }
      // API tự hỏi lại máy dịch rồi mới lưu, nên ứng dụng không gửi bản dịch lên và không ai sửa lén được.
      if (api && isShareableTerm(text)) invoke('remember', { text, from }).catch(() => {})
    } else if (api) {
      const data = await invoke('translate', { text, from, to })
      output = { result: data.text, missing: data.missing ?? [], quality: data.quality ?? 'full' }
    } else {
      await Promise.all([collections.words.load(), collections.lessons.load()])
      output = createSampleTranslator({
        words: collections.words.getSnapshot().items,
        lessons: collections.lessons.getSnapshot().items,
      })(text, from)
    }
    const english = from === 'en' ? text : output.quality === 'full' ? output.result : ''
    return { ...output, grammar: explainGrammar(english) }
  }

  return {
    mode: api ? 'mongodb' : 'demo',
    auth,
    collections,
    study: createStudyService(collections),
    content: createContentService(collections),
    translate,
    lookup,
    /**
     * Bật máy dịch sớm khi văn bản đang gõ chắc chắn cần tới nó.
     * Từ và cụm từ ngắn có thể có sẵn trong từ điển, nên chưa bật để đỡ tốn tín dụng.
     */
    prepare(text) {
      if (server && text.trim().split(/\s+/).length >= 3 && !isShareableTerm(text)) server.warm()
    },
    /** Báo dịch sai và duyệt bản sửa. Là null ở chế độ demo vì không có máy chủ để gửi tới. */
    reports: api && {
      send: (report) => invoke('report', report),
      list: () => api.request('/api/reports'),
      review: (id, patch) => api.request(`/api/reports/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
    },
    /** Dịch tệp PDF, Word và văn bản thuần. Là null khi chưa cấu hình máy chủ dịch. */
    documents: server && { translate: server.document, download: server.download, prepare: server.warm },
    /** Nhận dạng chữ trong ảnh bằng máy chủ dịch. Chưa cấu hình máy chủ đó thì hỏi API; chế độ demo trả về null. */
    recognizeText: async (imageBase64) => {
      if (server) return server.readImage(imageBase64)
      return api ? (await invoke('ocr', { image: imageBase64 })).text : null
    },
    async clearLearningData() {
      for (const name of Object.keys(collections)) {
        if (isUserCollection(name) && name !== 'settings') await collections[name].clear()
      }
    },
  }
}
