/** So hai số phiên bản dạng 1.0.10, so theo số chứ không theo chữ. */
export function isNewerVersion(candidate, current) {
  const parse = (value) => /^\d+\.\d+\.\d+$/.test(value ?? '') && value.split('.').map(Number)
  const [next, now] = [parse(candidate), parse(current)]
  if (!next || !now) return false
  const index = next.findIndex((part, i) => part !== now[i])
  return index >= 0 && next[index] > now[index]
}
