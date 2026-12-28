import { addDays, dayKey, weekdayLabel } from '../utils/date.js'
import { cardStatus, isDue } from './srs.js'

const sum = (items, pick) => items.reduce((total, item) => total + (pick(item) || 0), 0)

export function computeStreak(activities, now = new Date()) {
  const days = new Set(activities.map((item) => dayKey(item.createdAt)))
  let cursor = days.has(dayKey(now)) ? now : addDays(now, -1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function computeStats({ activities = [], vocabulary = [], settings = {}, now = new Date() }) {
  const byDay = {}
  for (const item of activities) {
    const key = dayKey(item.createdAt)
    byDay[key] = (byDay[key] ?? 0) + (item.minutes || 0)
  }
  const series = (length, offset = 0) =>
    Array.from({ length }, (_, index) => {
      const date = addDays(now, index - length + 1 - offset)
      return { date: dayKey(date), label: weekdayLabel(date), minutes: byDay[dayKey(date)] ?? 0 }
    })
  const week = series(7)
  const weekMinutes = sum(week, (day) => day.minutes)
  const previousMinutes = sum(series(7, 7), (day) => day.minutes)
  const counts = { new: 0, learning: 0, mastered: 0 }
  for (const card of vocabulary) counts[cardStatus(card)] += 1
  const goalMinutes = settings.dailyMinutes || 30
  const todayMinutes = byDay[dayKey(now)] ?? 0

  return {
    todayMinutes,
    goalMinutes,
    goalPercent: Math.min(100, Math.round((todayMinutes / goalMinutes) * 100)),
    minutesLeft: Math.max(0, goalMinutes - todayMinutes),
    streak: computeStreak(activities, now),
    xp: sum(activities, (item) => item.xp),
    totalMinutes: sum(activities, (item) => item.minutes),
    week,
    month: series(28),
    weekMinutes,
    weekChange: previousMinutes ? Math.round(((weekMinutes - previousMinutes) / previousMinutes) * 100) : null,
    vocabulary: { total: vocabulary.length, due: vocabulary.filter((card) => isDue(card, now)).length, ...counts },
  }
}

/** Bài học soạn từ trước khi có trạng thái nháp thì không có `status`, vẫn tính là đã xuất bản. */
export const isLive = (lesson) => lesson.status !== 'draft'

export function courseProgress(courseId, lessons, lessonProgress) {
  const done = new Set(lessonProgress.map((item) => item.lessonId))
  const list = lessons.filter((item) => item.courseId === courseId && isLive(item)).sort((a, b) => a.position - b.position)
  const completed = list.filter((item) => done.has(item.id)).length
  return {
    lessons: list,
    completed,
    total: list.length,
    minutes: sum(list, (item) => item.minutes),
    percent: list.length ? Math.round((completed / list.length) * 100) : 0,
    next: list.find((item) => !done.has(item.id)) ?? null,
  }
}
