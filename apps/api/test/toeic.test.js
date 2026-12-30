import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { exerciseSchema, grade, lessonSchema, pictureOf, questionSchema } from '@nuti/shared'
import * as sample from '@nuti/shared/data'
import * as beginner from '../src/content/beginner.js'
import * as toeic from '../src/content/toeic/index.js'
import { loadToeic, publishToeic } from '../src/scripts/toeic.js'

const matches = (doc, filter) => Object.entries(filter).every(([key, value]) => (value?.$in ? value.$in.includes(doc[key]) : doc[key] === value))

/** Vừa đủ những lệnh nạp bài dùng. */
function memoryDb(initial = {}) {
  const store = structuredClone(initial)
  return {
    store,
    collection: (name) => {
      const docs = (store[name] ??= [])
      return {
        find: (filter) => ({ toArray: async () => docs.filter((doc) => matches(doc, filter)) }),
        async updateOne({ id }, { $setOnInsert, $set }) {
          const found = docs.find((doc) => doc.id === id)
          if (found) Object.assign(found, $set)
          if (found || !$setOnInsert) return { upsertedCount: 0 }
          docs.push({ ...$setOnInsert })
          return { upsertedCount: 1 }
        },
        async updateMany(filter, { $set }) {
          const found = docs.filter((doc) => matches(doc, filter))
          for (const doc of found) Object.assign(doc, $set)
          return { modifiedCount: found.length }
        },
      }
    },
  }
}

const adminMade = () => ({
  courses: [{ id: 'khoa-1', title: 'TOEIC Cấp Tốc', status: 'draft' }, { id: 'khoa-2', title: 'Tiếng Anh du lịch', status: 'published' }],
  chapters: [...toeic.chapterTitles.map((title, index) => ({ id: `chuong-${index + 1}`, courseId: 'khoa-1', title, position: index + 1 })), { id: 'khac', courseId: 'khoa-2', title: toeic.chapterTitles[0] }],
  users: [{ id: 'u1' }], lesson_progress: [{ id: 'p1' }],
})

test('nội dung TOEIC đúng cấu trúc trang quản trị, mã không trùng', () => {
  for (const [name, schema] of Object.entries({ exercises: exerciseSchema, questions: questionSchema, lessons: lessonSchema })) {
    const ids = toeic[name].map((item) => item.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const item of toeic[name]) {
      const { success, error } = schema.safeParse(name === 'lessons' ? { ...item, chapterId: 'x' } : item)
      assert.ok(success, `${item.id}: ${error?.message}`)
      assert.ok(![...sample[name], ...beginner[name]].some((other) => other.id === item.id), item.id)
    }
  }
  assert.deepEqual([...new Set(toeic.lessons.map((item) => item.chapterTitle))], toeic.chapterTitles)
  // Trang quản trị tách mẫu câu bằng dấu "=" và đáp án bằng dấu "|".
  for (const { phrases } of toeic.lessons) {
    assert.ok(phrases.every(({ en, vi }) => !`${en}${vi}`.includes('=')))
    assert.equal(new Set(phrases.map(({ en }) => en)).size, phrases.length)
  }
})

test('mỗi câu TOEIC có đúng một đáp án, phương án không trùng và vị trí đáp án rải đều', () => {
  const positions = [0, 0, 0, 0]
  for (const question of toeic.questions) {
    assert.ok(!question.answer.includes('|'), question.id)
    assert.equal(new Set(question.options).size, question.options.length, question.id)
    assert.deepEqual(question.options.filter((option) => grade(question, option)), [question.answer], question.id)
    assert.equal(question.options.length, question.id.startsWith('toeic-p2') ? 3 : 4, question.id)
    positions[question.options.indexOf(question.answer)] += 1
  }
  assert.ok(positions.every((count) => count > toeic.questions.length * 0.15), positions.join(', '))
  for (const { id } of toeic.exercises) {
    const letters = toeic.questions.filter((item) => item.exerciseId === id).map((item) => 'ABCD'[item.options.indexOf(item.answer)]).join('')
    assert.ok(new Set(letters).size >= 3 && !/(.)\1\1/.test(letters), `${id}: ${letters}`)
  }
})

test('Part 1 và Part 2 không hiện lời thoại, đáp án chữ cái khớp câu được đọc', () => {
  for (const question of toeic.questions.filter(({ id }) => /^toeic-p[12]-/.test(id))) {
    const line = question.text.split('\n').find((text) => text.startsWith(`${question.answer}. `))
    assert.ok(question.explanation.startsWith(`${question.answer}. "${line.slice(3)}"`), question.id)
    assert.ok(!question.prompt.includes(line.slice(3)), question.id)
  }
})

test('phương án nào cũng có giải thích riêng, câu Part 1 nào cũng có ảnh', () => {
  for (const question of toeic.questions) {
    assert.deepEqual(question.optionNotes.map((item) => item.option), question.options, question.id)
    assert.equal(new Set(question.optionNotes.map((item) => item.note)).size, question.options.length, question.id)
    for (const { option, note } of question.optionNotes) {
      assert.ok(!option.includes('=') && !note.includes('undefined') && note.trim(), question.id)
      if (/^toeic-p[1-4]-/.test(question.id)) assert.match(note, /Đúng|Sai|Bẫy|Đây là/, question.id)
      if (/^toeic-p[12]-/.test(question.id)) assert.ok(question.text.includes(`${option}. ${note.match(/^"(.+?)" /)[1]}`), question.id)
    }
    if (question.id.startsWith('toeic-p1')) {
      assert.ok(existsSync(new URL(`../../web/public${question.image}`, import.meta.url)), question.image)
      const picture = pictureOf(question)
      assert.ok(picture.alt.length > 20 && !picture.title.includes(picture.alt), question.id)
    } else assert.equal(question.image, undefined)
  }
})

test('mỗi chỗ trống Part 5 và Part 6 có đủ dấu', () => {
  for (const { id, text, prompt } of toeic.questions) {
    if (id.startsWith('toeic-p5')) assert.equal(text.split('___').length, 2, id)
    if (id.startsWith('toeic-p6')) assert.ok(text.includes(`__${prompt.match(/\(\d\)/)[0]}__`), id)
  }
})

test('nạp TOEIC vào khóa có sẵn, chạy lại không trùng, xuất bản đúng phần của mình', async () => {
  const db = memoryDb({ ...adminMade(), exercises: [{ id: 'nhap-khac', status: 'draft' }] })
  const { added } = await loadToeic(db)
  assert.deepEqual(added, { questions: toeic.questions.length, exercises: toeic.exercises.length, lessons: toeic.lessons.length })
  assert.equal(db.store.courses.length, 2)
  assert.equal(db.store.chapters.length, 8)
  assert.ok(db.store.lessons.every((lesson) => lesson.courseId === 'khoa-1' && lesson.chapterId === `chuong-${lesson.id.match(/p(\d)/)[1]}` && !('chapterTitle' in lesson)))
  assert.ok(db.store.exercises.every((item) => item.status === 'draft'))

  db.store.lessons[0].title = 'Quản trị viên đã sửa'
  const before = structuredClone(db.store)
  assert.deepEqual((await loadToeic(db, toeic, Date.now() + 5000)).added, { questions: 0, exercises: 0, lessons: 0 })
  assert.deepEqual(db.store, before)

  const published = await publishToeic(db)
  assert.deepEqual([published.exercises, published.lessons, published.courses], [toeic.exercises.length, 0, 1])
  assert.equal(db.store.exercises.find((item) => item.id === 'nhap-khac').status, 'draft')
})

test('khóa đã xuất bản: bổ sung câu cũ, giữ chỗ quản trị viên đã sửa, bài mới để nháp', async () => {
  // Dựng lại dữ liệu của lần nạp đầu: chỉ có bài cũ, chưa có ảnh và giải thích từng phương án.
  const old = (id) => toeic.firstPositions.has(`${id}-lesson`)
  const store = adminMade()
  store.courses[0].status = 'published'
  store.lessons = toeic.lessons.filter((item) => old(item.exerciseId)).map(({ chapterTitle: _title, ...item }) => ({ ...item, courseId: 'khoa-1', position: toeic.firstPositions.get(item.id) }))
  store.exercises = toeic.exercises.filter((item) => old(item.id)).map((item) => ({ ...item, status: 'published' }))
  store.questions = toeic.questions.filter((item) => old(item.exerciseId)).map(({ image: _image, optionNotes: _notes, ...item }) => ({ ...item }))
  const [first, second, third] = store.questions
  first.prompt = 'Quản trị viên đã sửa'
  second.explanation = 'Lời giải thích riêng'
  third.image = 'https://vi-du.vn/anh.png'
  store.lessons.at(-1).position = 500
  const db = memoryDb(store)

  const result = await loadToeic(db)
  const oldCount = store.questions.length
  assert.deepEqual([result.filled, result.edited], [oldCount - 1, 1])
  assert.deepEqual(result.added, { questions: toeic.questions.length - oldCount, exercises: toeic.exercises.length - store.exercises.length, lessons: toeic.lessons.length - store.lessons.length })
  const question = (id) => db.store.questions.find((item) => item.id === id)
  assert.equal(question(first.id).optionNotes, undefined)
  assert.equal(question(second.id).explanation, 'Lời giải thích riêng')
  assert.equal(question(second.id).optionNotes.length, 4)
  assert.equal(question(third.id).image, 'https://vi-du.vn/anh.png')

  for (const lesson of db.store.lessons) {
    assert.equal(lesson.status, old(lesson.exerciseId) ? undefined : 'draft', lesson.id)
    if (lesson.position !== 500) assert.equal(lesson.position, toeic.lessons.find((item) => item.id === lesson.id).position, lesson.id)
  }
  const before = structuredClone(db.store)
  assert.deepEqual((await loadToeic(db)).added, { questions: 0, exercises: 0, lessons: 0 })
  assert.deepEqual(db.store, before)

  const published = await publishToeic(db)
  assert.deepEqual([published.exercises, published.lessons, published.courses], [result.added.exercises, result.added.lessons, 0])
  assert.ok(db.store.lessons.every((lesson) => lesson.status !== 'draft'))
})

test('dừng và không ghi gì khi khóa hoặc chương thiếu, trùng tên', async () => {
  const cases = [
    [(store) => { store.courses.shift() }, /Không tìm thấy khóa học/],
    [(store) => { store.courses.push({ id: 'khoa-3', title: ' toeic cấp  tốc', status: 'draft' }) }, /Có 2 khóa học/],
    [(store) => { store.chapters.splice(6, 1) }, /Không tìm thấy chương "Part 7/],
    [(store) => { store.chapters.push({ id: 'lap', courseId: 'khoa-1', title: 'Part 3 – Conversations' }) }, /Có 2 chương/],
  ]
  for (const [change, message] of cases) {
    const store = adminMade()
    change(store)
    const db = memoryDb(store)
    await assert.rejects(loadToeic(db), message)
    assert.ok(!db.store.questions && !db.store.exercises && !db.store.lessons)
  }
  await assert.rejects(publishToeic(memoryDb(adminMade())), /chạy lệnh nạp trước/)
})
