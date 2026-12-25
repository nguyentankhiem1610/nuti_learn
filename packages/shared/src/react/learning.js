import { useMemo } from 'react'
import { questionTypes } from '../logic/grade.js'
import { courseProgress } from '../logic/stats.js'
import { combine, useCollection, usePublished } from './core.js'

/** Khóa học đã xuất bản kèm tiến độ của người dùng. */
export function useCourses() {
  const courses = usePublished('courses')
  const lessons = useCollection('lessons')
  const done = useCollection('lessonProgress')
  const items = useMemo(
    () => courses.items.map((course) => ({ course, progress: courseProgress(course.id, lessons.items, done.items) })),
    [courses.items, lessons.items, done.items],
  )
  const inProgress = items.filter(({ progress }) => progress.next && progress.completed)
    .sort((a, b) => b.progress.percent - a.progress.percent)
  return { ...combine(courses, lessons, done), items, current: inProgress[0] ?? items.find(({ progress }) => progress.next) ?? null }
}

export function useCourse(courseId) {
  const courses = usePublished('courses')
  const chapters = useCollection('chapters')
  const lessons = useCollection('lessons')
  const done = useCollection('lessonProgress')
  return {
    query: combine(courses, chapters, lessons, done),
    course: courses.items.find((item) => item.id === courseId),
    chapters: chapters.items.filter((item) => item.courseId === courseId).sort((a, b) => a.position - b.position),
    progress: courseProgress(courseId, lessons.items, done.items),
    doneIds: new Set(done.items.map((item) => item.lessonId)),
  }
}

const TYPE_PREFIX = 'type-'

/** Bộ bài đã xuất bản, luyện theo dạng (mã "type-...") và điểm cao nhất. */
export function useExercises() {
  const exercises = usePublished('exercises')
  const questions = useCollection('questions')
  const results = useCollection('exerciseResults')
  const published = new Set(exercises.items.map((item) => item.id))
  const pool = questions.items.filter((item) => published.has(item.exerciseId))
  const bestScore = (id) => {
    const scores = results.items.filter((item) => item.exerciseId === id).map((item) => Math.round((item.correct / item.total) * 100))
    return scores.length ? Math.max(...scores) : null
  }

  return {
    query: combine(exercises, questions, results),
    sets: exercises.items
      .map((item) => ({ ...item, count: pool.filter((question) => question.exerciseId === item.id).length, best: bestScore(item.id) }))
      .filter((item) => item.count),
    types: Object.entries(questionTypes)
      .map(([type, label]) => ({ id: TYPE_PREFIX + type, type, label, count: pool.filter((item) => item.type === type).length }))
      .filter((item) => item.count),
    find(id) {
      const type = id.startsWith(TYPE_PREFIX) ? id.slice(TYPE_PREFIX.length) : null
      const exercise = type
        ? questionTypes[type] && { id, title: `Luyện dạng ${questionTypes[type].toLowerCase()}` }
        : exercises.items.find((item) => item.id === id)
      const list = pool.filter((item) => (type ? item.type === type : item.exerciseId === id)).sort((a, b) => a.position - b.position)
      return { exercise: exercise || null, questions: list }
    },
  }
}
