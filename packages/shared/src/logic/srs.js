/** Lặp lại ngắt quãng, dựa trên SM-2 rút gọn. Khoảng cách tính bằng ngày. */
const MINUTE = 1 / 1440
export const MASTERED_INTERVAL = 21

export const ratings = [
  { key: 'again', label: 'Lại', tone: 'danger' },
  { key: 'hard', label: 'Khó', tone: 'warning' },
  { key: 'good', label: 'Tốt', tone: 'primary' },
  { key: 'easy', label: 'Dễ', tone: 'accent' },
]

export function schedule(card, rating, now = new Date()) {
  const { interval = 0, ease = 2.5, reps = 0, lapses = 0 } = card
  const isNew = interval < 1
  const next = {
    again: { interval: MINUTE, ease: ease - 0.2, reps: 0, lapses: lapses + (isNew ? 0 : 1) },
    hard: { interval: isNew ? 10 * MINUTE : Math.max(interval + 1, interval * 1.2), ease: ease - 0.15, reps: reps + 1, lapses },
    good: { interval: isNew ? 1 : Math.max(interval + 1, interval * ease), ease, reps: reps + 1, lapses },
    easy: { interval: isNew ? 4 : Math.max(interval + 2, interval * ease * 1.3), ease: ease + 0.15, reps: reps + 1, lapses },
  }[rating]
  if (!next) throw new Error(`Mức đánh giá không hợp lệ: ${rating}`)
  const days = next.interval >= 1 ? Math.min(365, Math.round(next.interval)) : next.interval
  return {
    interval: days,
    ease: Math.round(Math.max(1.3, next.ease) * 100) / 100,
    reps: next.reps,
    lapses: next.lapses,
    due: new Date(now.getTime() + days * 86400000).toISOString(),
  }
}

export function intervalLabel(days) {
  if (days < 1) return `${Math.max(1, Math.round(days * 1440))} phút`
  if (days < 30) return `${Math.round(days)} ngày`
  if (days < 365) return `${Math.round(days / 30)} tháng`
  return '1 năm'
}

export const previewInterval = (card, rating) => intervalLabel(schedule(card, rating).interval)

export function cardStatus({ interval = 0, reps = 0 }) {
  if (interval >= MASTERED_INTERVAL) return 'mastered'
  return reps > 0 || interval > 0 ? 'learning' : 'new'
}

export const isDue = (card, now = new Date()) => new Date(card.due) <= now

/** Thẻ đến hạn trước, thẻ quá hạn lâu nhất lên đầu. */
export const buildQueue = (cards, { now = new Date(), folderId, limit = 20 } = {}) =>
  cards
    .filter((card) => isDue(card, now) && (!folderId || card.folderId === folderId))
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, limit)
