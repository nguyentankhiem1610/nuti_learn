import { explainGrammar } from '../logic/grammar.js'
import { isShareableTerm } from '../logic/terms.js'
import { createSampleTranslator } from '../logic/translate.js'
import { createApiClient } from './apiClient.js'
import { createDemoAuth, createMongoAuth } from './auth.js'
import { createCollection } from './collection.js'
import { createContentService } from './content.js'
import { createLocalDriver } from './localDriver.js'
import { createMongoDriver } from './mongoDriver.js'
import { createOffline } from './offline.js'
import { collections as collectionSchema, isUserCollection } from './schema.js'
import { createStudyService } from './study.js'
import { createTranslateServer } from './translateServer.js'

/**
 * Điểm khởi tạo duy nhất cho cả hai ứng dụng (Web và Android).
 * Có apiUrl: kết nối máy chủ API lưu trữ trên MongoDB. Không có: chạy demo trên thiết bị.
 * Có translateUrl: dịch bằng máy chủ trong server/, ở cả hai chế độ.
 * Có offlineDictionary: tra được từ điển khi mất mạng, xem services/offline.js.
 */
export function createNuti({
  storage,
  apiUrl,
  translateUrl,
  offlineDictionary,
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

  const offline = api && createOffline({ storage, api, dictionary: offlineDictionary })
  const driver = api ? offline.keepWords(createMongoDriver({ api })) : createLocalDriver({ storage, getUserId })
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

  const invoke = (name, body, options) => api.request(`/api/functions/${name}`, { method: 'POST', body, ...options })

  let disconnected = false
  /** Có mạng lại hoặc mở lại ứng dụng: lấy bản đã duyệt mới và tải lại những phần từng tải lỗi. */
  const reconnect = async ({ force = false } = {}) => {
    if (!api || !userId) return
    await offline.sync({ force })
    for (const collection of Object.values(collections)) {
      if (collection.getSnapshot().status === 'error') collection.load()
    }
  }
  if (api) {
    let signedIn = null
    auth.subscribe(() => {
      const id = auth.getSnapshot().user?.id ?? null
      if (id === signedIn) return
      signedIn = id
      if (!id) return
      collections.words.load()
      offline.sync({ force: true })
    })
  }

  // Máy chủ dịch chạy riêng, nhận token đăng nhập để hỏi API xem người dùng có hợp lệ không.
  const server = translateUrl?.trim() ? createTranslateServer({ url: translateUrl.trim(), getToken: () => api?.getToken() ?? null }) : null

  /**
   * Tra bản đã duyệt, từ điển rồi bản máy dịch đã lưu. Không hỏi được máy chủ thì tra bản lưu trên máy.
   * `unreachable` là true khi mất mạng, để không gọi máy dịch vô ích.
   */
  const lookup = async (request) => {
    if (!api) return null
    // Từ điển Việt → Anh nằm trên máy. Máy chủ chỉ giữ bản đã duyệt và bản máy dịch đã lưu của chiều này.
    const local = request.from === 'vi' && request.text.length <= 80 ? offline.lookup(request) : null
    const known = await ask(request)
    if (!local || known.source === 'approved' || known.offline) return known
    const found = await local
    return found.text ? { ...found, offline: false } : known
  }

  const ask = async ({ text, from }) => {
    try {
      const known = await invoke('lookup', { text, from }, { timeout: 10000 })
      if (disconnected) {
        disconnected = false
        reconnect({ force: true })
      }
      return known
    } catch (error) {
      if (error.offline) disconnected = true
      return { ...(await offline.lookup({ text, from })), unreachable: Boolean(error.offline) }
    }
  }

  /**
   * Bản dịch cũ của chính người dùng, để câu dài đã dịch rồi thì không phải bật máy dịch lần nữa.
   * Câu dài chỉ nằm trong lịch sử riêng, không vào kho dùng chung vì có thể là nội dung riêng tư.
   */
  const findInHistory = async ({ text, from }) => {
    try {
      if (collections.translations.getSnapshot().status !== 'ready') await collections.translations.load()
      const wanted = sameText(text)
      return collections.translations.getSnapshot().items.find((item) => item.from === from && item.result && sameText(item.source) === wanted) ?? null
    } catch {
      return null // Không đọc được lịch sử thì cứ để máy dịch làm
    }
  }

  const translate = async ({ text, from, to }) => {
    let output
    const known = await lookup({ text, from })
    const details = { entries: known?.entries ?? [], ipa: known?.ipa ?? '', form: known?.form ?? null, understood: known?.understood ?? null, others: known?.others ?? [], offline: Boolean(known?.offline) }
    const past = !known?.text && (server || known?.unreachable) ? await findInHistory({ text, from }) : null
    if (known?.text) {
      output = { result: known.text, missing: [], quality: 'full', source: known.source === 'machine' ? 'saved' : known.source, ...details }
    } else if (past) {
      output = { result: past.result, missing: [], quality: 'full', source: 'history', historyId: past.id, ...details, offline: false }
    } else if (known?.unreachable) {
      throw new Error(known.ready ? needsNetwork(text) : 'Không có mạng và từ điển chưa kịp tải về máy. Hãy kết nối mạng rồi thử lại.')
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
    /** Tìm trong cả bộ từ điển, từng trang một. Là null ở chế độ demo vì không có bộ này. */
    searchDictionary: offline && offlineDictionary ? offline.search : null,
    reconnect,
    /**
     * Bật máy dịch sớm khi văn bản đang gõ chắc chắn cần tới nó.
     * Từ và cụm từ ngắn có thể có sẵn trong từ điển, nên chưa bật để đỡ tốn tín dụng.
     */
    prepare(text) {
      if (server && text.trim().split(/\s+/).length >= 3 && !isShareableTerm(text)) server.warm()
    },
    /** Hỏi trợ lý thông minh trên máy chủ. Là null ở chế độ demo vì không có máy chủ. */
    askAssistant: api && (async ({ text, history }) => (await invoke('assistant', { text, history }, { timeout: 40000 })).text),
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

const sameText = (value) => value.normalize('NFC').replace(/\s+/g, ' ').trim()

const needsNetwork = (text) => (/\s/.test(text.trim())
  ? 'Không có mạng. Khi ngoại tuyến Nuti chỉ dịch được từ và cụm từ có trong từ điển, còn câu này cần có mạng.'
  : `Không có mạng và từ điển trên máy chưa có “${text.trim()}”. Hãy kết nối mạng để dịch.`)
