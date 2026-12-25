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
      if (name === 'courses' && !(await ready('lessons')).some((lesson) => lesson.courseId === item.id)) return 'Khóa học cần ít nhất một bài học trước khi xuất bản.'
      if (name === 'exercises' && !(await ready('questions')).some((question) => question.exerciseId === item.id)) return 'Bộ bài cần ít nhất một câu hỏi trước khi xuất bản.'
      return null
    },
    async setStatus(name, item, status) {
      const issue = status === 'published' && (await this.publishIssue(name, item))
      if (issue) throw new Error(issue)
      return collections[name].update(item.id, { status, updatedAt: new Date().toISOString() })
    },
  }
}
