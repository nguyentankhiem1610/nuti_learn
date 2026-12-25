export const addDays = (date, days) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Khóa ngày theo giờ địa phương, dạng YYYY-MM-DD. */
export const dayKey = (value) => {
  const date = new Date(value)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
export const weekdayLabel = (value) => weekdays[new Date(value).getDay()]

export const formatDate = (value) => {
  const [year, month, day] = dayKey(value).split('-')
  return `${day}/${month}/${year}`
}

export const formatTime = (value) => {
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export const relativeDay = (value, now = new Date()) => {
  if (dayKey(value) === dayKey(now)) return 'Hôm nay'
  if (dayKey(value) === dayKey(addDays(now, -1))) return 'Hôm qua'
  return formatDate(value)
}

export const greeting = (now = new Date()) => {
  const hour = now.getHours()
  if (hour < 11) return 'Chào buổi sáng'
  if (hour < 14) return 'Chào buổi trưa'
  if (hour < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}
