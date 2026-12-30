// Thêm bài học vào khóa "TOEIC Cấp Tốc" mà quản trị viên đã tạo trên web. Chạy: npm run toeic
// Tìm khóa và chương theo tên, không tạo mới. Chỉ thêm mục chưa có, nên chạy lại vẫn an toàn.
// Câu đã nạp từ trước được bổ sung ảnh và giải thích từng phương án, trừ câu quản trị viên đã sửa.
// npm run toeic -- --publish: xuất bản khóa, các bài học và bộ bài tập, sau khi đã xem xong bản nháp.
import { collections } from '@nuti/shared/schema'
import * as toeic from '../content/toeic/index.js'
import { addMissing, openTarget } from './lessons.js'

/** Bỏ qua khác biệt về hoa thường, khoảng trắng và kiểu gạch nối khi so tên. */
const nameKey = (value = '') => value.normalize('NFC').toLowerCase().replace(/[‐-―−]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim()

function findOne(items, title, kind) {
  const found = items.filter((item) => nameKey(item.title) === nameKey(title))
  if (found.length === 1) return found[0]
  throw new Error(found.length ? `Có ${found.length} ${kind} cùng tên "${title}". Hãy đổi tên hoặc xóa bớt trên trang quản trị rồi chạy lại.` : `Không tìm thấy ${kind} "${title}". Hãy kiểm tra tên trên trang quản trị rồi chạy lại.`)
}

/** Khóa và mã chương theo tên. Ném lỗi khi thiếu hoặc trùng, trước khi ghi bất cứ thứ gì. */
export async function findTarget(db, content = toeic) {
  const course = findOne(await db.collection(collections.courses).find({}).toArray(), content.COURSE_TITLE, 'khóa học')
  const chapters = await db.collection(collections.chapters).find({ courseId: course.id }).toArray()
  return { course, chapterIds: new Map(content.chapterTitles.map((title) => [title, findOne(chapters, title, 'chương').id])) }
}

const contentKey = ({ prompt, text, answer, options }) => JSON.stringify([prompt, text, answer, options])

/** Thêm ảnh và giải thích cho câu đã nạp. Bỏ qua câu đã bị sửa nội dung, vì lời giải thích có thể không còn khớp. */
async function fillQuestions(col, questions) {
  const saved = new Map((await col.find({ id: { $in: questions.map((item) => item.id) } }).toArray()).map((item) => [item.id, item]))
  const counts = { filled: 0, edited: 0 }
  for (const question of questions) {
    const doc = saved.get(question.id)
    if (!doc) continue
    const $set = {}
    if (question.image && !doc.image) $set.image = question.image
    if (!doc.optionNotes?.length) $set.optionNotes = question.optionNotes
    if (!Object.keys($set).length) continue
    if (contentKey(doc) !== contentKey(question)) { counts.edited += 1; continue }
    await col.updateOne({ id: question.id }, { $set })
    counts.filled += 1
  }
  return counts
}

/** Dời các bài cũ để bài mới nằm ngay sau phần của nó. Chỉ dời bài còn ở đúng thứ tự lần nạp đầu. */
async function makeRoom(col, lessons, firstPositions) {
  const saved = new Map((await col.find({ id: { $in: lessons.map((item) => item.id) } }).toArray()).map((item) => [item.id, item]))
  if (lessons.every((lesson) => saved.has(lesson.id))) return
  for (const { id, position } of lessons) {
    const doc = saved.get(id)
    if (doc && doc.position !== position && doc.position === firstPositions.get(id)) await col.updateOne({ id }, { $set: { position } })
  }
}

export async function loadToeic(db, content = toeic, now = Date.now()) {
  const { course, chapterIds } = await findTarget(db, content)
  const lessons = content.lessons.map(({ chapterTitle, ...lesson }) => ({
    ...lesson, courseId: course.id, chapterId: chapterIds.get(chapterTitle),
    // Khóa đang chạy thì bài mới phải là bản nháp, để học viên không thấy bài chưa duyệt.
    ...(course.status === 'published' && { status: 'draft' }),
  }))
  const { filled, edited } = await fillQuestions(db.collection(collections.questions), content.questions)
  await makeRoom(db.collection(collections.lessons), lessons, content.firstPositions)
  // Bài học nằm cuối: lỡ mất mạng giữa chừng thì không có bài trỏ tới bộ bài tập còn thiếu.
  const added = {}
  for (const [name, items] of Object.entries({ questions: content.questions, exercises: content.exercises, lessons })) {
    added[name] = await addMissing(db.collection(collections[name]), items, now)
  }
  return { course, added, filled, edited }
}

/** Xuất bản các bộ bài tập trước, rồi tới bài học, khóa học sau cùng. Không đụng tới bài khác. */
export async function publishToeic(db, content = toeic, now = Date.now()) {
  const { course } = await findTarget(db, content)
  const ids = content.exercises.map((item) => item.id)
  const inCourse = await db.collection(collections.lessons).find({ courseId: course.id }).toArray()
  if (!inCourse.some((lesson) => ids.includes(lesson.exerciseId))) throw new Error('Khóa chưa có bài học nào của bộ này. Hãy chạy lệnh nạp trước.')
  const $set = { status: 'published', updatedAt: new Date(now).toISOString() }
  const { modifiedCount: exercises } = await db.collection(collections.exercises).updateMany({ id: { $in: ids }, status: 'draft' }, { $set })
  const { modifiedCount: lessons } = await db.collection(collections.lessons).updateMany({ id: { $in: content.lessons.map((item) => item.id) }, courseId: course.id, status: 'draft' }, { $set })
  const { modifiedCount: courses } = await db.collection(collections.courses).updateMany({ id: course.id, status: 'draft' }, { $set })
  return { course, exercises, lessons, courses }
}

if (process.argv[1]?.endsWith('toeic.js')) {
  const { client, db, place } = await openTarget('toeic')
  try {
    console.log(`[Nuti] Đang làm việc với ${place}`)
    if (process.argv.includes('--publish')) {
      const { course, exercises, lessons, courses } = await publishToeic(db)
      console.log(`[Nuti] Đã xuất bản ${exercises} bộ bài tập, ${lessons} bài học đang để nháp${courses ? ` và khóa "${course.title}"` : `. Khóa "${course.title}" đã xuất bản từ trước`}.`)
    } else {
      const { course, added, filled, edited } = await loadToeic(db)
      console.log(`[Nuti] Khóa "${course.title}": đã thêm ${added.lessons} bài học, ${added.exercises} bộ bài tập, ${added.questions} câu hỏi.`)
      if (filled) console.log(`  Đã bổ sung ảnh hoặc giải thích từng đáp án cho ${filled} câu có từ trước.`)
      if (edited) console.log(`  Giữ nguyên ${edited} câu bạn đã sửa. Muốn thêm ảnh hay giải thích cho các câu này, hãy nhập trên trang quản trị.`)
      if (!filled && !Object.values(added).some(Boolean)) console.log('  Mọi mục đã có sẵn từ trước, không thay đổi gì.')
      else if (added.exercises) console.log('  Bài mới đang là bản nháp, học viên chưa thấy. Xem xong thì chạy: npm.cmd run toeic -- --publish')
    }
  } catch (error) {
    console.error(`[Nuti] Dừng lại: ${error.message}`)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}
