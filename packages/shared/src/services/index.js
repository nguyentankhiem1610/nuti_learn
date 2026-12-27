import { explainGrammar } from '../logic/grammar.js'
import { createSampleTranslator } from '../logic/translate.js'
import { createApiClient } from './apiClient.js'
import { createDemoAuth, createMongoAuth } from './auth.js'
import { createCollection } from './collection.js'
import { createContentService } from './content.js'
import { createLocalDriver } from './localDriver.js'
import { createMongoDriver } from './mongoDriver.js'
import { collections as collectionSchema, isUserCollection } from './schema.js'
import { createStudyService } from './study.js'

/**
 * Điểm khởi tạo duy nhất cho cả hai ứng dụng (Web và Android).
 * Có apiUrl: kết nối máy chủ API lưu trữ trên MongoDB. Không có: chạy demo trên thiết bị.
 */
export function createNuti({
  storage,
  apiUrl,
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

  const translate = async ({ text, from, to }) => {
    let output
    if (api) {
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
    /** Nhận dạng chữ trong ảnh qua endpoint /api/functions/ocr; chế độ demo trả về null. */
    recognizeText: async (imageBase64) => (api ? (await invoke('ocr', { image: imageBase64 })).text : null),
    async clearLearningData() {
      for (const name of Object.keys(collections)) {
        if (isUserCollection(name) && name !== 'settings') await collections[name].clear()
      }
    },
  }
}
