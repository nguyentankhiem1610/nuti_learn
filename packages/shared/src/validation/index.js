import { z } from 'zod'

const text = (label, max = 200) => z.string().trim().min(1, `Nhập ${label}`).max(max, `Tối đa ${max} ký tự`)
const optional = (max = 500) => z.string().trim().max(max, `Tối đa ${max} ký tự`).default('')
const email = z.string().trim().min(1, 'Nhập email').pipe(z.email('Email chưa đúng định dạng'))
const password = z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').regex(/\d/, 'Thêm ít nhất một chữ số')
const confirmed = (schema) =>
  schema.refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'Mật khẩu nhập lại chưa khớp' })
const number = (label, min, max) =>
  z.coerce.number({ error: `${label} phải là số` }).int(`${label} phải là số nguyên`).min(min, `Tối thiểu ${min}`).max(max, `Tối đa ${max}`)
const status = z.enum(['draft', 'published'])
const lines = z.array(z.string().trim().min(1))

export const loginSchema = z.object({ email, password: z.string().min(1, 'Nhập mật khẩu') })
export const registerSchema = confirmed(z.object({
  name: text('họ và tên', 80), email, password, confirm: z.string().min(1, 'Nhập lại mật khẩu'),
  terms: z.boolean().refine(Boolean, 'Bạn cần đồng ý điều khoản để tiếp tục'),
}))
export const forgotSchema = z.object({ email })
export const resetSchema = confirmed(z.object({ password, confirm: z.string().min(1, 'Nhập lại mật khẩu') }))

export const vocabularySchema = z.object({
  word: text('từ tiếng Anh', 80), meaning: text('nghĩa tiếng Việt', 200), ipa: optional(80),
  pos: optional(40), example: optional(300), exampleVi: optional(300), folderId: optional(80), note: optional(500),
})
export const folderSchema = z.object({ name: text('tên thư mục', 60), color: z.enum(['primary', 'secondary', 'accent', 'warning']) })

export const profileSchema = z.object({
  name: text('họ và tên', 80),
  phone: z.string().trim().regex(/^$|^(\+84|0)\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0 hoặc +84').default(''),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']), bio: optional(300),
})
export const goalSchema = z.object({
  dailyMinutes: number('Số phút', 5, 240), dailyWords: number('Số từ', 1, 100),
  targetLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
})

export const wordSchema = z.object({
  word: text('mục từ', 80), ipa: text('phiên âm IPA', 80), pos: text('từ loại', 40), level: text('cấp độ', 4), topic: text('chủ đề', 60),
  meanings: lines.min(1, 'Nhập ít nhất một nghĩa'), definition: text('định nghĩa tiếng Anh', 400),
  example: text('câu ví dụ', 300), exampleVi: text('bản dịch ví dụ', 300), synonyms: lines, antonyms: lines, status,
})
export const userSchema = z.object({
  name: text('họ và tên', 80), email, role: z.enum(['learner', 'editor', 'admin']),
  status: z.enum(['active', 'suspended']), level: text('cấp độ', 4),
})
export const wordSetSchema = z.object({
  title: text('tên bộ từ'), description: optional(), level: text('trình độ', 40), words: lines.min(1, 'Thêm ít nhất một từ'), status,
})
export const courseSchema = z.object({
  title: text('tên khóa học'), description: text('mô tả', 600), category: text('danh mục', 60), level: text('trình độ', 40), cover: text('ảnh bìa', 40), status,
})
export const chapterSchema = z.object({ title: text('tên chương'), courseId: text('khóa học'), position: number('Thứ tự', 1, 999) })
export const lessonSchema = z.object({
  title: text('tên bài học'), chapterId: text('chương'), position: number('Thứ tự', 1, 999), minutes: number('Thời lượng', 1, 240),
  summary: text('tóm tắt', 1000), tip: optional(), exerciseId: optional(80), status: status.optional(),
  phrases: z.array(z.object({ en: z.string().trim().min(1), vi: z.string().trim().min(1, 'Mỗi mẫu câu cần dạng: câu Anh = câu Việt') })),
})
export const exerciseSchema = z.object({
  title: text('tên bộ bài'), description: optional(), skill: text('kỹ năng', 40), level: text('trình độ', 40), status,
})
export const questionSchema = z.object({
  exerciseId: text('bộ bài tập'), type: z.enum(['multiple_choice', 'fill_blank', 'matching', 'ordering', 'listening', 'translation']),
  prompt: text('yêu cầu', 300), text: optional(3000), answer: optional(500), options: lines,
  pairs: z.array(z.object({ left: z.string().trim().min(1), right: z.string().trim().min(1, 'Mỗi cặp cần dạng: vế trái = vế phải') })),
  explanation: optional(600), position: number('Thứ tự', 1, 999),
  image: optional(500).refine((value) => !value || /^(https:\/\/|\/(?!\/))/.test(value), 'Ảnh cần bắt đầu bằng https:// hoặc /'),
  optionNotes: z.array(z.object({ option: z.string().trim().min(1), note: z.string().trim().min(1, 'Mỗi dòng cần dạng: phương án = giải thích').max(400, 'Mỗi giải thích tối đa 400 ký tự') })).default([]),
}).superRefine((data, ctx) => {
  const issue = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message })
  if (data.type === 'matching') {
    if (data.pairs.length < 2) issue('pairs', 'Cần ít nhất hai cặp')
    return
  }
  if (!data.answer) issue('answer', 'Nhập đáp án')
  if (data.type === 'multiple_choice' && data.options.length < 2) issue('options', 'Cần ít nhất hai phương án')
  if (data.options.length && data.answer && !data.options.includes(data.answer)) issue('answer', 'Đáp án phải trùng một phương án')
  if (data.optionNotes.some(({ option }) => !data.options.includes(option))) issue('optionNotes', 'Vế trái phải trùng một phương án')
  if (data.type === 'listening' && !data.text) issue('text', 'Nhập câu sẽ được đọc')
})
