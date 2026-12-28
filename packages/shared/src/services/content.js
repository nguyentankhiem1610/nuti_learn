import { isLive } from '../logic/stats.js'

/** Quan hệ cha con của nội dung, để xóa một mục thì dọn luôn phần phụ thuộc. */
const children = {
  courses: [['lessons', 'courseId'], ['chapters', 'courseId']],
  chapters: [['lessons', 'chapterId']],
  exercises: [['questions', 'exerciseId']],
}

export function createContentService(collections) {
  const ready = async (name) => {
    if (collections[name].getSnapshot().status !== 'ready') await collections[name].load()
    return collections[name].getSnapshot().items
  }
  return {
    async remove(name, id) {
      for (const [child, key] of children[name] ?? []) {
        for (const item of (await ready(child)).filter((entry) => entry[key] === id)) await collections[child].remove(item.id)
      }
      if (name === 'exercises') {
        for (const lesson of (await ready('lessons')).filter((entry) => entry.exerciseId === id)) await collections.lessons.update(lesson.id, { exerciseId: '' })
      }
      await collections[name].remove(id)
    },
    /** Lý do chưa xuất bản được, hoặc null nếu nội dung đã đủ. */
    async publishIssue(name, item) {
      if (name === 'courses' && !(await ready('lessons')).some((lesson) => lesson.courseId === item.id && isLive(lesson))) return 'Khóa học cần ít nhất một bài học đã xuất bản.'
      if (name === 'exercises' && !(await ready('questions')).some((question) => question.exerciseId === item.id)) return 'Bộ bài cần ít nhất một câu hỏi trước khi xuất bản.'
      return null
    },
    /** Bộ bài tập còn là bản nháp mà học viên sẽ cần khi mục này được xuất bản. Bỏ qua bộ chưa có câu hỏi. */
    async draftExercises(name, item) {
      const lessons = name === 'lessons' ? [item] : name === 'courses' ? (await ready('lessons')).filter((lesson) => lesson.courseId === item.id && isLive(lesson)) : []
      const wanted = new Set(lessons.map((lesson) => lesson.exerciseId).filter(Boolean))
      if (!wanted.size) return []
      const filled = new Set((await ready('questions')).map((question) => question.exerciseId))
      return (await ready('exercises')).filter((exercise) => wanted.has(exercise.id) && exercise.status === 'draft' && filled.has(exercise.id))
    },
    /** Xuất bản khóa hoặc bài học thì xuất bản luôn bài tập đi kèm. Trả về số bộ bài tập đã xuất bản thêm. */
    async setStatus(name, item, status) {
      const issue = status === 'published' && (await this.publishIssue(name, item))
      if (issue) throw new Error(issue)
      const patch = { status, updatedAt: new Date().toISOString() }
      // Bài tập đi trước: lỡ mất mạng giữa chừng thì học viên không gặp bài học thiếu bài tập.
      const exercises = status === 'published' ? await this.draftExercises(name, item) : []
      for (const exercise of exercises) await collections.exercises.update(exercise.id, patch)
      await collections[name].update(item.id, patch)
      return { exercises: exercises.length }
    },
  }
}
