import assert from 'node:assert/strict'
import test from 'node:test'
import { deflateRawSync } from 'node:zlib'
import * as data from '../src/data/index.js'
import {
  accentDistance, buildQueue, cardStatus, computeStats, createNuti, explainGrammar, grade, isNewerVersion, openDictionary, orderingTokens, packDictionary, pickVoice, schedule, searchWords, speechChunks,
} from '../src/index.js'

const memoryStorage = () => {
  const map = new Map()
  return {
    getItem: async (key) => map.get(key) ?? null,
    setItem: async (key, value) => void map.set(key, value),
    removeItem: async (key) => void map.delete(key),
  }
}

test('lặp lại ngắt quãng tăng dần và quay lại khi quên', () => {
  const now = new Date('2026-12-25T08:00:00Z')
  const first = schedule({}, 'good', now)
  assert.equal(first.interval, 1)
  const second = schedule(first, 'good', now)
  assert.ok(second.interval > first.interval)
  assert.equal(schedule({}, 'easy', now).interval, 4)
  const lapsed = schedule({ interval: 30, ease: 2.5, reps: 5 }, 'again', now)
  assert.ok(lapsed.interval < 1)
  assert.equal(lapsed.lapses, 1)
  assert.equal(cardStatus({ interval: 30, reps: 5 }), 'mastered')
  for (const card of [{}, { interval: 1 }, { interval: 40, ease: 1.3 }]) {
    const steps = ['again', 'hard', 'good', 'easy'].map((rating) => schedule(card, rating, now).interval)
    assert.deepEqual(steps, [...steps].sort((a, b) => a - b))
  }
})

test('mọi câu hỏi mẫu đều chấm đúng đáp án của chính nó', () => {
  for (const question of data.questions) {
    const response = {
      matching: () => Object.fromEntries(question.pairs.map((pair) => [pair.left, pair.right])),
      ordering: () => orderingTokens(question).sort((a, b) => a.id - b.id),
    }[question.type]?.() ?? question.answer.split('|')[0]
    assert.equal(grade(question, response), true, question.id)
    assert.equal(grade(question, question.type === 'matching' ? {} : question.type === 'ordering' ? [] : 'sai'), false, question.id)
    if (question.options.length) assert.ok(question.options.includes(question.answer), question.id)
  }
})

test('dữ liệu mẫu liên kết hợp lệ', () => {
  const ids = (list) => new Set(list.map((item) => item.id))
  const [courses, chapters, exercises] = [data.courses, data.chapters, data.exercises].map(ids)
  for (const lesson of data.lessons) {
    assert.ok(courses.has(lesson.courseId) && chapters.has(lesson.chapterId) && exercises.has(lesson.exerciseId), lesson.id)
  }
  const known = new Set(data.words.map((word) => word.word))
  for (const set of data.wordSets) for (const word of set.words) assert.ok(known.has(word), word)
  for (const list of [data.words, data.lessons, data.questions]) assert.equal(ids(list).size, list.length)
})

test('chấm bài chấp nhận dạng rút gọn và dấu câu', () => {
  assert.ok(grade({ type: 'translation', answer: 'I am here' }, "I'm here!"))
  assert.ok(!grade({ type: 'translation', answer: 'I am here' }, 'I am there'))
})

test('tìm kiếm không cần dấu tiếng Việt', () => {
  assert.equal(searchWords(data.words, 'biet on')[0].word, 'grateful')
  assert.equal(searchWords(data.words, 'dam phan')[0].word, 'negotiate')
})

test('nhận diện cấu trúc ngữ pháp', () => {
  const titles = (text) => explainGrammar(text).map((item) => item.title)
  assert.ok(titles('If it rains, we will stay home.').includes('Câu điều kiện loại 1'))
  assert.ok(titles('I have lived in Hanoi for five years.').includes('Hiện tại hoàn thành'))
  assert.deepEqual(titles('The view was breathtaking.'), [])
})

test('thống kê của tài khoản demo khớp dữ liệu', () => {
  const seed = data.buildUserSeed()
  const stats = computeStats({ ...seed, settings: seed.settings[0] })
  assert.equal(stats.streak, 14)
  assert.equal(stats.todayMinutes, 20)
  assert.equal(stats.vocabulary.total, seed.vocabulary.length)
  assert.ok(buildQueue(seed.vocabulary).length > 0)
})

test('dịch vụ demo: ghi song song, tách dữ liệu theo người dùng', async () => {
  const nuti = createNuti({ storage: memoryStorage() })
  await nuti.auth.init()
  await nuti.auth.signUp({ name: 'Lan', email: 'lan@example.com' })
  const { vocabulary } = nuti.collections
  await Promise.all(data.words.slice(0, 5).map((word) => nuti.study.saveWord(word)))
  assert.equal(vocabulary.getSnapshot().items.length, 5)
  assert.equal((await nuti.study.saveWord(data.words[0])).added, false)
  await nuti.auth.signOut()
  await nuti.auth.signInDemo()
  await vocabulary.load()
  assert.equal(vocabulary.getSnapshot().items.length, data.buildUserSeed().vocabulary.length)
  await nuti.auth.signIn({ email: 'lan@example.com' })
  await vocabulary.load()
  assert.equal(vocabulary.getSnapshot().items.length, 5)
})

test('bộ dịch mẫu không bịa câu chưa biết', async () => {
  const nuti = createNuti({ storage: memoryStorage() })
  const known = await nuti.translate({ text: 'I am grateful for your support.', from: 'en', to: 'vi' })
  assert.equal(known.result, 'Tôi biết ơn sự hỗ trợ của bạn.')
  const mixed = await nuti.translate({ text: 'I am grateful for your support. Zebras paint clouds.', from: 'en', to: 'vi' })
  assert.equal(mixed.quality, 'partial')
  assert.deepEqual(mixed.missing, ['Zebras paint clouds.'])
})

test('máy chủ dịch: văn bản, theo dõi tệp và báo lỗi', async (t) => {
  const steps = [{ id: 'a', status: 'queued' }, { id: 'a', status: 'running', done: 1, total: 2 }, { id: 'a', status: 'done', name: 'x (vi).pdf' }]
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    calls.push([options.method ?? 'GET', url])
    if (url.endsWith('/translate')) return Response.json({ text: 'Xin chào' })
    if (options.method === 'DELETE') return new Response(null, { status: 204 })
    return Response.json(steps.length > 1 ? steps.shift() : steps[0])
  })
  const nuti = createNuti({ storage: memoryStorage(), translateUrl: 'http://dich.test/' })
  const { result, quality } = await nuti.translate({ text: 'Hello', from: 'en', to: 'vi' })
  assert.deepEqual([result, quality], ['Xin chào', 'full'])

  const input = { file: new Blob(['x']), name: 'x.pdf', from: 'en', to: 'vi', interval: 1 }
  const seen = []
  assert.equal((await nuti.documents.translate({ ...input, onProgress: (job) => seen.push(job.status) })).name, 'x (vi).pdf')
  assert.deepEqual(seen, ['queued', 'running'])
  assert.equal((await nuti.documents.download('a')).url, 'http://dich.test/documents/a/file')

  steps.splice(0, steps.length, { id: 'b', status: 'running' })
  assert.equal(await nuti.documents.translate({ ...input, isCancelled: () => true }), null)
  assert.deepEqual(calls.at(-1), ['DELETE', 'http://dich.test/documents/b'])

  steps.splice(0, steps.length, { id: 'c', status: 'error', error: 'PDF này là bản scan.' })
  await assert.rejects(nuti.documents.translate(input), /bản scan/)
  assert.equal(createNuti({ storage: memoryStorage() }).documents, null)
})

test('nhận dạng chữ trong ảnh dùng máy chủ dịch', async (t) => {
  let sent
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent = [url, JSON.parse(options.body)]
    return Response.json({ text: 'Keep off the grass' })
  })
  const nuti = createNuti({ storage: memoryStorage(), translateUrl: 'http://dich.test' })
  assert.equal(await nuti.recognizeText('abc'), 'Keep off the grass')
  assert.deepEqual(sent, ['http://dich.test/ocr', { image: 'abc' }])
  assert.equal(await createNuti({ storage: memoryStorage() }).recognizeText('abc'), null)
})

test('chỉ bật máy dịch sớm khi văn bản chắc chắn cần tới nó', (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url) => { calls.push(url); return Response.json({ model: true }) })
  const nuti = createNuti({ storage: memoryStorage(), translateUrl: 'http://dich.test' })
  for (const text of ['', 'fast', 'take care of']) nuti.prepare(text)
  assert.deepEqual(calls, [])
  for (const text of ['How are you?', 'I would like to order a coffee', 'I would like to order a coffee now']) nuti.prepare(text)
  assert.deepEqual(calls, ['http://dich.test/health'])
})

test('máy chủ dịch nhận token đăng nhập', async (t) => {
  let sent
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    sent = options.headers
    return Response.json({ text: 'Xin chào' })
  })
  const fetchImpl = async () => Response.json({ token: 'abc', user: { id: 'u1' } })
  const nuti = createNuti({ storage: memoryStorage(), apiUrl: 'http://api.test', translateUrl: 'http://dich.test', fetchImpl })
  await nuti.auth.signIn({ email: 'a@b.co', password: 'x' })
  await nuti.translate({ text: 'Hello', from: 'en', to: 'vi' })
  assert.equal(sent.Authorization, 'Bearer abc')
  assert.equal((await nuti.documents.download('a')).headers.Authorization, 'Bearer abc')
})

test('chỉ báo cập nhật khi phiên bản trên GitHub mới hơn', () => {
  assert.equal(isNewerVersion('1.0.10', '1.0.9'), true)
  assert.equal(isNewerVersion('2.0.0', '1.9.9'), true)
  assert.equal(isNewerVersion('1.0.1', '1.0.1'), false)
  assert.equal(isNewerVersion('1.0.9', '1.1.0'), false)
  assert.equal(isNewerVersion(undefined, '1.0.0'), false)
})

test('dấu tiếng Việt: chấp nhận gõ thiếu, không lẫn sang từ khác', () => {
  assert.equal(accentDistance('hoà bình', 'hòa bình'), 0)
  assert.ok(accentDistance('đăng nhâp', 'đăng nhập') < accentDistance('dang nhap', 'đăng nhập'))
  assert.ok(accentDistance('đằng nhập', 'đăng nhập') < Infinity)
  assert.equal(accentDistance('bán', 'bạn'), Infinity)
  assert.equal(accentDistance('đằng nhấp', 'đăng nhập'), Infinity)
})

test('tìm trong bộ từ điển lớn: từ thông dụng trước, chia trang không sót không lặp', async () => {
  const words = ['app', 'appal', 'apple', 'Apple', 'zoo', '1st', ...Array.from({ length: 500 }, (_, index) => `appx${index}`)]
  const packed = packDictionary(words.map((word) => ({ _id: word, entries: [{ pos: word === 'zoo' ? 'noun' : 'verb', meanings: ['x'] }] })), deflateRawSync, { popular: ['apple'], blockSize: 700 })
  const dictionary = await openDictionary((offset, length) => packed.subarray(offset, offset + length))
  assert.equal(dictionary.total, words.length)
  assert.deepEqual((await dictionary.search('app', { limit: 3 })).items.map((entry) => entry._id), ['app', 'apple', 'appal'])

  const collect = async (query, options) => {
    const found = []
    let cursor = null
    do {
      const page = await dictionary.search(query, { limit: 7, cursor, ...options })
      found.push(...page.items.map((entry) => entry._id))
      cursor = page.next
    } while (cursor)
    return found
  }
  const app = await collect('app')
  assert.deepEqual([app.length, new Set(app).size], [504, 504])
  assert.equal((await collect('')).length, 505)
  assert.deepEqual(await collect('', { accept: (entry) => entry.entries[0].pos === 'noun' }), ['zoo'])
  assert.deepEqual(await collect('khongco'), [])
})

test('chọn giọng đọc đúng ngôn ngữ, đúng vùng và tự nhiên nhất', () => {
  const web = (name, lang, localService = true) => ({ name, lang, localService })
  const edge = [web('Microsoft David', 'en-US'), web('Microsoft Sonia Online (Natural)', 'en-GB', false), web('Microsoft Ava Online (Natural)', 'en-US', false)]
  assert.equal(pickVoice(edge, 'en-US').name, 'Microsoft Ava Online (Natural)')
  assert.equal(pickVoice(edge, 'en-US', { online: false }).name, 'Microsoft David')
  assert.equal(pickVoice(edge, 'en-GB').name, 'Microsoft Sonia Online (Natural)')
  assert.equal(pickVoice(edge, 'vi-VN'), null, 'không đọc tiếng Việt bằng giọng Anh')
  assert.equal(pickVoice([web('Albert', 'en-US'), web('Samantha', 'en-US')], 'en-US').name, 'Samantha')
  assert.equal(pickVoice([web('Karen', 'en-AU'), web('Zira', 'en_US')], 'en-GB').name, 'Zira')

  const android = ['vi-VN-language', 'en-us-x-iol-network', 'en-us-x-iol-local', 'en-US-language', 'en-GB-language'].map((id) => ({
    identifier: id, name: id, quality: 'Enhanced', language: id.startsWith('vi') ? 'vi-VN' : /gb/i.test(id) ? 'en-GB' : 'en-US',
  }))
  assert.equal(pickVoice(android, 'en-US').identifier, 'en-US-language')
  assert.equal(pickVoice(android, 'en-GB').identifier, 'en-GB-language')
  assert.equal(pickVoice(android, 'vi-VN').identifier, 'vi-VN-language')

  const ios = [
    { identifier: 'com.apple.speech.synthesis.voice.Bahh', name: 'Bahh', quality: 'Default', language: 'en-US' },
    { identifier: 'com.apple.eloquence.en-US.Eddy', name: 'Eddy', quality: 'Default', language: 'en-US' },
    { identifier: 'com.apple.voice.compact.en-US.Samantha', name: 'Samantha', quality: 'Default', language: 'en-US' },
    { identifier: 'com.apple.voice.enhanced.en-US.Evan', name: 'Evan', quality: 'Enhanced', language: 'en-US' },
  ]
  assert.equal(pickVoice(ios, 'en-US').name, 'Evan')
  assert.equal(pickVoice(ios.slice(0, 3), 'en-US').name, 'Samantha')
})

test('cắt văn bản dài để đọc mà không mất chữ', () => {
  assert.deepEqual(speechChunks('  Hello   there. '), ['Hello there.'])
  assert.deepEqual(speechChunks('   '), [])
  const long = 'Mr. Smith went to the market, bought some apples, and came home. '.repeat(12).trim() + ' ' + 'x'.repeat(400)
  const chunks = speechChunks(long)
  assert.ok(chunks.every((chunk) => chunk.length <= 180))
  assert.equal(chunks.join('').replaceAll(' ', ''), long.replaceAll(' ', ''))
})
