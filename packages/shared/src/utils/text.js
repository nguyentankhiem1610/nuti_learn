/** Bỏ dấu tiếng Việt và viết thường, dùng cho tìm kiếm. */
export const fold = (value = '') =>
  value.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim()

/** Có chữ hay dấu riêng của tiếng Việt không. */
export const hasAccent = (value = '') => /[đ\u0300-\u036f]/i.test(value.normalize('NFD'))

export const slugify = (value) => fold(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const matches = (query, ...fields) => {
  const needle = fold(query)
  return !needle || fields.some((field) => fold(field ?? '').includes(needle))
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase() || 'N'

export const createId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const formatNumber = (value) => new Intl.NumberFormat('vi-VN').format(value)
