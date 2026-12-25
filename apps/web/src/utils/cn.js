export const cn = (...classes) => classes.filter(Boolean).join(' ')

/** Lỗi đầu tiên trong một nhánh lỗi lồng nhau của React Hook Form. */
export function firstMessage(error) {
  if (!error || typeof error !== 'object') return undefined
  if (typeof error.message === 'string') return error.message
  for (const [key, value] of Object.entries(error)) {
    if (key === 'ref') continue
    const message = firstMessage(value)
    if (message) return message
  }
  return undefined
}
