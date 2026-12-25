/** Đổi giữa dữ liệu có cấu trúc và ô nhập văn bản: mỗi dòng một giá trị. */
const toText = {
  lines: (value) => (value ?? []).join('\n'),
  pairs: (value, { keys: [first, second] }) => (value ?? []).map((pair) => `${pair[first]} = ${pair[second]}`).join('\n'),
}
const splitLines = (value) => value.split('\n').map((line) => line.trim()).filter(Boolean)
const fromText = {
  lines: splitLines,
  pairs: (value, { keys: [first, second] }) => splitLines(value).map((line) => {
    const at = line.indexOf('=')
    return at < 0 ? { [first]: line, [second]: '' } : { [first]: line.slice(0, at).trim(), [second]: line.slice(at + 1).trim() }
  }),
}

export const toForm = (fields, item) => Object.fromEntries(fields.map((field) => {
  const value = item?.[field.name] ?? field.default
  return [field.name, toText[field.type]?.(value, field) ?? value ?? '']
}))

/** Trường đang ẩn được trả về giá trị rỗng để không giữ dữ liệu cũ. */
export const fromForm = (fields, values) => Object.fromEntries(fields.map((field) => {
  const value = field.when && !field.when(values) ? '' : values[field.name]
  return [field.name, fromText[field.type]?.(value, field) ?? value]
}))
