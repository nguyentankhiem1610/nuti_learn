import assert from 'node:assert/strict'
import test from 'node:test'
import { chapterSchema, courseSchema, exerciseSchema, grade, lessonSchema, orderingTokens, questionSchema, wordSchema, wordSetSchema } from '@nuti/shared'
import * as sample from '@nuti/shared/data'
import * as beginner from '../src/content/beginner.js'
import { loadLessons } from '../src/scripts/lessons.js'

const schemas = { courses: courseSchema, chapters: chapterSchema, lessons: lessonSchema, exercises: exerciseSchema, questions: questionSchema, words: wordSchema, wordSets: wordSetSchema }

/** Vừa đủ những lệnh loadLessons dùng. */
function memoryDb(initial = {}) {
  const store = structuredClone(initial)
  return {
    store,
    collection: (name) => {
      const docs = (store[name] ??= [])
      return {
        find: ({ word: { $in } }) => ({ toArray: async () => docs.filter((doc) => $in.includes(doc.word)) }),
        async updateOne({ id }, { $setOnInsert }, { upsert }) {
          assert.ok(upsert)
          if (docs.some((doc) => doc.id === id)) return { upsertedCount: 0 }
          docs.push({ ...$setOnInsert })
          return { upsertedCount: 1 }
        },
      }
    },
  }
}

test('bài học cơ bản đúng cấu trúc trang quản trị và không trùng dữ liệu mẫu', () => {
  for (const [name, schema] of Object.entries(schemas)) {
    const ids = beginner[name].map((item) => item.id)
    assert.equal(new Set(ids).size, ids.length, `trùng mã trong ${name}`)
    for (const item of beginner[name]) {
      const { success, error } = schema.safeParse(item)
      assert.ok(success, `${name} ${item.id}: ${error?.message}`)
      assert.ok(!sample[name].some((other) => other.id === item.id), `${item.id} trùng mã với dữ liệu mẫu`)
    }
  }
  const exerciseIds = new Set(beginner.exercises.map((item) => item.id))
  const chapterIds = new Set(beginner.chapters.map((item) => item.id))
  assert.ok(beginner.lessons.every((item) => exerciseIds.has(item.exerciseId) && chapterIds.has(item.chapterId)))
  const known = new Set(beginner.words.map((item) => item.word))
  assert.ok(beginner.wordSets.flatMap((set) => set.words).every((word) => known.has(word)))
  const old = new Set(sample.words.map((item) => item.word))
  assert.ok(beginner.words.every((item) => !old.has(item.word)))
})

test('mỗi bài có đủ sáu dạng câu hỏi và mọi đáp án đều được chấm đúng', () => {
  for (const { id } of beginner.exercises) {
    const list = beginner.questions.filter((item) => item.exerciseId === id)
    assert.equal(new Set(list.map((item) => item.type)).size, 6, id)
    for (const question of list) {
      if (question.type === 'matching') {
        assert.ok(grade(question, Object.fromEntries(question.pairs.map((pair) => [pair.left, pair.right]))), question.id)
        assert.equal(new Set(question.pairs.map((pair) => pair.right)).size, question.pairs.length, question.id)
        continue
      }
      if (question.type === 'fill_blank') assert.equal(question.text.split('___').length, 2, question.id)
      if (question.type === 'ordering') {
        assert.ok(grade(question, [...orderingTokens(question)].sort((a, b) => a.id - b.id)), question.id)
        continue
      }
      for (const answer of question.answer.split('|')) assert.ok(grade(question, answer), question.id)
      if (question.options.length) assert.equal(question.options.filter((option) => grade(question, option)).length, 1, question.id)
    }
  }
})

test('nạp bài học: chạy lại không trùng, giữ nguyên bài đã sửa và từ đã có', async () => {
  const db = memoryDb({ words: [{ id: 'tu-them-tay', word: 'family', meanings: ['gia đình của tôi'] }], users: [{ id: 'u1' }], lesson_progress: [{ id: 'p1' }] })
  const first = await loadLessons(db)
  assert.deepEqual([first.courses, first.chapters, first.lessons, first.exercises, first.questions], [1, 4, 12, 12, 72])
  assert.equal(first.words, beginner.words.length - 1)
  db.store.lessons[0].title = 'Quản trị viên đã sửa'
  const before = structuredClone(db.store)
  const second = await loadLessons(db, beginner, Date.now() + 5000)
  assert.ok(Object.values(second).every((count) => count === 0))
  assert.deepEqual(db.store, before)
  assert.equal(db.store.words.filter((item) => item.word === 'family').length, 1)
  assert.deepEqual([db.store.users, db.store.lesson_progress], [[{ id: 'u1' }], [{ id: 'p1' }]])
})
