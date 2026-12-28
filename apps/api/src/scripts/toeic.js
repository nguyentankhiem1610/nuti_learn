// Thêm bài học vào khóa "TOEIC Cấp Tốc" mà quản trị viên đã tạo trên web. Chạy: npm run toeic
// Tìm khóa và chương theo tên, không tạo mới. Chỉ thêm mục chưa có, nên chạy lại vẫn an toàn.
// npm run toeic -- --publish: xuất bản khóa cùng các bộ bài tập, sau khi đã xem xong bản nháp.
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

export async function loadToeic(db, content = toeic, now = Date.now()) {
  const { course, chapterIds } = await findTarget(db, content)
  if (course.status !== 'draft') throw new Error(`Khóa "${course.title}" không ở trạng thái Bản nháp. Hãy gỡ về nháp trên trang quản trị rồi chạy lại, để học viên không thấy bài chưa duyệt.`)
  const lessons = content.lessons.map(({ chapterTitle, ...lesson }) => ({ ...lesson, courseId: course.id, chapterId: chapterIds.get(chapterTitle) }))
  // Bài học nằm cuối: lỡ mất mạng giữa chừng thì không có bài trỏ tới bộ bài tập còn thiếu.
  const added = {}
  for (const [name, items] of Object.entries({ questions: content.questions, exercises: content.exercises, lessons })) {
    added[name] = await addMissing(db.collection(collections[name]), items, now)
  }
  return { course, added }
}

/** Xuất bản các bộ bài tập trước, khóa học sau cùng. Không đụng tới bộ bài khác. */
export async function publishToeic(db, content = toeic, now = Date.now()) {
  const { course } = await findTarget(db, content)
  const ids = content.exercises.map((item) => item.id)
  const lessons = await db.collection(collections.lessons).find({ courseId: course.id }).toArray()
  if (!lessons.some((lesson) => ids.includes(lesson.exerciseId))) throw new Error('Khóa chưa có bài học nào của bộ này. Hãy chạy lệnh nạp trước.')
  const $set = { status: 'published', updatedAt: new Date(now).toISOString() }
  const { modifiedCount: exercises } = await db.collection(collections.exercises).updateMany({ id: { $in: ids }, status: 'draft' }, { $set })
  const { modifiedCount: courses } = await db.collection(collections.courses).updateMany({ id: course.id, status: 'draft' }, { $set })
  return { course, exercises, courses }
}

if (process.argv[1]?.endsWith('toeic.js')) {
  const { client, db, place } = await openTarget('toeic')
  try {
    console.log(`[Nuti] Đang làm việc với ${place}`)
    if (process.argv.includes('--publish')) {
      const { course, exercises, courses } = await publishToeic(db)
      console.log(`[Nuti] Đã xuất bản ${exercises} bộ bài tập${courses ? ` và khóa "${course.title}"` : `. Khóa "${course.title}" đã xuất bản từ trước`}.`)
    } else {
      const { course, added } = await loadToeic(db)
      console.log(`[Nuti] Khóa "${course.title}": đã thêm ${added.lessons} bài học, ${added.exercises} bộ bài tập, ${added.questions} câu hỏi.`)
      if (!Object.values(added).some(Boolean)) console.log('  Mọi mục đã có sẵn từ trước, không thay đổi gì.')
      console.log('  Tất cả đang là bản nháp, học viên chưa thấy.')
    }
  } catch (error) {
    console.error(`[Nuti] Dừng lại: ${error.message}`)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}
