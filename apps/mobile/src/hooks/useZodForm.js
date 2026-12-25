import { useState } from 'react'

/** Biểu mẫu gọn cho mobile, dùng chung schema Zod với bản web. */
export function useZodForm(schema, initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const field = (name) => ({
    value: values[name],
    error: errors[name],
    onChangeText: (value) => {
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })
  const submit = (onValid) => () => {
    const result = schema.safeParse(values)
    if (result.success) return onValid(result.data)
    const next = {}
    for (const issue of result.error.issues) next[issue.path[0]] ??= issue.message
    return setErrors(next)
  }
  return { values, field, submit }
}
