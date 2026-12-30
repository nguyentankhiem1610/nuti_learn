import { exerciseSchema, questionSchema, questionTypes } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { useState } from 'react'
import { CrudSection } from '../../components/admin/CrudPage.jsx'
import { Badge, PageHeader, QueryBoundary, Tabs } from '../../components/ui/index.js'
import { difficultyOptions, questionTypeOptions, skillOptions } from '../../constants/options.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const not = (...types) => (values) => !types.includes(values.type)

export default function ManageExercisesPage() {
  usePageTitle('Bài tập và câu hỏi')
  const exercises = useCollection('exercises')
  const questions = useCollection('questions')
  const [tab, setTab] = useState('exercises')
  const exerciseOptions = exercises.items.map(({ id, title }) => ({ value: id, label: title }))
  const titleOf = (id) => exercises.items.find((item) => item.id === id)?.title ?? ''

  return (
    <>
      <PageHeader title="Bài tập và câu hỏi" description="Tạo bộ bài, sau đó thêm câu hỏi theo sáu dạng." />
      <Tabs label="Loại nội dung" value={tab} onChange={setTab} options={[{ value: 'exercises', label: 'Bộ bài tập' }, { value: 'questions', label: 'Câu hỏi' }]} />
      <QueryBoundary query={combine(exercises, questions)}>
        {() => tab === 'exercises' ? (
          <CrudSection key="exercises" name="exercises" noun="bộ bài" schema={exerciseSchema} publishable searchKeys={['title', 'description']} removeNote="Các câu hỏi trong bộ cũng bị xóa."
            filters={[{ key: 'level', label: 'Mọi trình độ', options: difficultyOptions }]}
            fields={[{ name: 'title', label: 'Tên bộ bài', wide: true }, { name: 'skill', label: 'Kỹ năng', type: 'select', options: skillOptions, default: 'Tổng hợp' }, { name: 'level', label: 'Trình độ', type: 'select', options: difficultyOptions, default: 'Cơ bản' }, { name: 'description', label: 'Mô tả', type: 'textarea' }]}
            columns={[{ label: 'Bộ bài', render: (item) => item.title }, { label: 'Kỹ năng', render: (item) => item.skill }, { label: 'Trình độ', render: (item) => item.level }, { label: 'Số câu', render: (item) => questions.items.filter((question) => question.exerciseId === item.id).length }]} />
        ) : (
          <CrudSection key="questions" name="questions" noun="câu hỏi" schema={questionSchema} searchKeys={['prompt', 'text', 'answer']} sort={(a, b) => titleOf(a.exerciseId).localeCompare(titleOf(b.exerciseId)) || a.position - b.position}
            filters={[{ key: 'exerciseId', label: 'Mọi bộ bài', options: exerciseOptions }, { key: 'type', label: 'Mọi dạng', options: questionTypeOptions }]}
            fields={(active) => [
              { name: 'exerciseId', label: 'Bộ bài tập', type: 'select', options: exerciseOptions, placeholder: 'Chọn bộ bài', default: active.exerciseId },
              { name: 'type', label: 'Dạng câu hỏi', type: 'select', options: questionTypeOptions, default: active.type || 'multiple_choice' },
              { name: 'prompt', label: 'Yêu cầu', wide: true },
              { name: 'text', label: 'Câu hoặc ngữ liệu', type: 'textarea', hint: 'Dùng ___ cho chỗ trống. Với dạng nghe, đây là câu sẽ được đọc.', when: not('matching') },
              { name: 'options', label: 'Phương án', type: 'lines', hint: 'Mỗi dòng một phương án. Dạng nghe có thể để trống để học viên tự gõ.', when: (values) => ['multiple_choice', 'listening'].includes(values.type) },
              { name: 'pairs', label: 'Các cặp cần nối', type: 'pairs', keys: ['left', 'right'], hint: 'Mỗi dòng một cặp, dạng: resilient = kiên cường', when: (values) => values.type === 'matching' },
              { name: 'answer', label: 'Đáp án', type: 'textarea', hint: 'Ngăn các đáp án chấp nhận được bằng dấu |', when: not('matching') },
              { name: 'explanation', label: 'Giải thích', type: 'textarea' },
              { name: 'optionNotes', label: 'Giải thích từng phương án', type: 'pairs', keys: ['option', 'note'], hint: 'Không bắt buộc. Mỗi dòng một phương án, dạng: B = vì sao đúng hoặc sai', when: (values) => ['multiple_choice', 'listening'].includes(values.type) },
              { name: 'image', label: 'Ảnh', wide: true, hint: 'Không bắt buộc. Địa chỉ ảnh bắt đầu bằng https://' },
              { name: 'position', label: 'Thứ tự', type: 'number', default: 1 },
            ]}
            columns={[{ label: 'Câu hỏi', render: (item) => <>{item.text || item.pairs.map((pair) => pair.left).join(', ') || item.prompt}<span className="block text-sm font-normal text-muted">{item.prompt}</span></> }, { label: 'Dạng', render: (item) => <Badge tone="secondary">{questionTypes[item.type]}</Badge> }, { label: 'Bộ bài', render: (item) => titleOf(item.exerciseId) }]} />
        )}
      </QueryBoundary>
    </>
  )
}
