import { createClient } from '@supabase/supabase-js'
import { explainGrammar } from '../logic/grammar.js'
import { createSampleTranslator } from '../logic/translate.js'
import { createDemoAuth, createSupabaseAuth } from './auth.js'
import { createCollection } from './collection.js'
import { createContentService } from './content.js'
import { createLocalDriver } from './localDriver.js'
import { isUserCollection, tables } from './schema.js'
import { createStudyService } from './study.js'
import { createSupabaseDriver } from './supabaseDriver.js'

/**
 * Điểm khởi tạo duy nhất cho cả hai ứng dụng.
 * Có url và publishableKey: dùng Supabase. Không có: chạy demo trên thiết bị.
 * Chỉ truyền khóa công khai (publishable/anon), không bao giờ truyền service_role.
 */
export function createNuti({ storage, supabaseUrl, supabaseKey, authOptions, redirectUrl }) {
  let userId = null
  const getUserId = () => userId
  const client = supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, { auth: { storage, ...authOptions } })
    : null
  const driver = client ? createSupabaseDriver({ client, getUserId }) : createLocalDriver({ storage, getUserId })
  const collections = Object.fromEntries(Object.keys(tables).map((name) => [name, createCollection(name, driver)]))

  const onUserChange = (user) => {
    if (userId === (user?.id ?? null)) return
    userId = user?.id ?? null
    for (const [name, collection] of Object.entries(collections)) {
      if (client || isUserCollection(name)) collection.reset()
    }
  }

  const auth = client
    ? createSupabaseAuth({ client, onUserChange, redirectUrl })
    : createDemoAuth({ storage, onUserChange })

  const invoke = async (name, body) => {
    const { data, error } = await client.functions.invoke(name, { body })
    if (error) throw new Error('Dịch vụ đang bận. Hãy thử lại sau ít phút.')
    return data
  }

  const translate = async ({ text, from, to }) => {
    let output
    if (client) {
      output = { result: (await invoke('translate', { text, from, to })).text, missing: [], quality: 'full' }
    } else {
      await Promise.all([collections.words.load(), collections.lessons.load()])
      output = createSampleTranslator({
        words: collections.words.getSnapshot().items, lessons: collections.lessons.getSnapshot().items,
      })(text, from)
    }
    const english = from === 'en' ? text : output.quality === 'full' ? output.result : ''
    return { ...output, grammar: explainGrammar(english) }
  }

  return {
    mode: client ? 'supabase' : 'demo',
    auth,
    collections,
    study: createStudyService(collections),
    content: createContentService(collections),
    translate,
    /** Nhận dạng chữ trong ảnh cần Edge Function "ocr"; chế độ demo trả về null. */
    recognizeText: async (imageBase64) => (client ? (await invoke('ocr', { image: imageBase64 })).text : null),
    async clearLearningData() {
      for (const name of Object.keys(collections)) {
        if (isUserCollection(name) && name !== 'settings') await collections[name].clear()
      }
    },
  }
}
