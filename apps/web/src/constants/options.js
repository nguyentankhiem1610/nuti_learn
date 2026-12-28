import { partsOfSpeech, questionTypes } from '@nuti/shared'

const same = (list) => list.map((value) => ({ value, label: value }))
export const cefrOptions = same(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
export const difficultyOptions = same(['Cơ bản', 'Trung cấp', 'Nâng cao'])
export const categoryOptions = same(['Công việc', 'Luyện thi', 'Ngữ pháp', 'Đời sống'])
export const topicOptions = same(['Cảm xúc', 'Công việc', 'Du lịch', 'Giao tiếp', 'Tính cách', 'Đời sống'])
export const skillOptions = same(['Tổng hợp', 'Từ vựng', 'Giao tiếp', 'Ngữ pháp', 'Nghe', 'Dịch'])
export const posOptions = Object.entries(partsOfSpeech).map(([value, label]) => ({ value, label }))
export const questionTypeOptions = Object.entries(questionTypes).map(([value, label]) => ({ value, label }))
export const coverOptions = [
  { value: 'work', label: 'Công sở' }, { value: 'speaking', label: 'Hội thoại' }, { value: 'grammar', label: 'Ngữ pháp' },
  { value: 'listening', label: 'Nghe' }, { value: 'travel', label: 'Du lịch' }, { value: 'daily', label: 'Hằng ngày' },
]
export const roleOptions = [
  { value: 'learner', label: 'Học viên' }, { value: 'editor', label: 'Biên tập viên' }, { value: 'admin', label: 'Quản trị viên' },
]
export const userStatusOptions = [{ value: 'active', label: 'Hoạt động' }, { value: 'suspended', label: 'Tạm khóa' }]
export const folderColors = [
  { value: 'primary', label: 'Xanh dương' }, { value: 'secondary', label: 'Chàm' }, { value: 'accent', label: 'Xanh lá' }, { value: 'warning', label: 'Vàng' },
]
export const contentStatusMeta = {
  draft: { label: 'Bản nháp', tone: 'warning' }, published: { label: 'Đã xuất bản', tone: 'accent' },
}
export const publishedMessage = ({ exercises }) => (exercises ? `Đã xuất bản, kèm ${exercises} bộ bài tập` : 'Đã xuất bản')
export const labelOf = (options, value) => options.find((option) => option.value === value)?.label ?? value
