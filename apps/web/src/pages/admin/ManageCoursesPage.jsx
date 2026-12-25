import { courseSchema, formatNumber } from '@nuti/shared'
import { useCollection } from '@nuti/shared/react'
import { CrudPage } from '../../components/admin/CrudPage.jsx'
import { categoryOptions, coverOptions, difficultyOptions } from '../../constants/options.js'

export default function ManageCoursesPage() {
  const lessons = useCollection('lessons')
  return (
    <CrudPage title="Khóa học" description="Tạo khóa học, sau đó thêm chương và bài học." name="courses" noun="khóa học" schema={courseSchema} publishable searchKeys={['title', 'description']} defaults={{ learners: 0 }} removeNote="Toàn bộ chương và bài học bên trong cũng bị xóa."
      filters={[{ key: 'category', label: 'Mọi danh mục', options: categoryOptions }, { key: 'level', label: 'Mọi trình độ', options: difficultyOptions }]}
      fields={[
        { name: 'title', label: 'Tên khóa học', wide: true }, { name: 'category', label: 'Danh mục', type: 'select', options: categoryOptions, default: 'Đời sống' }, { name: 'level', label: 'Trình độ', type: 'select', options: difficultyOptions, default: 'Cơ bản' },
        { name: 'cover', label: 'Ảnh bìa', type: 'select', options: coverOptions, default: 'daily' }, { name: 'description', label: 'Mô tả', type: 'textarea' },
      ]}
      columns={[
        { label: 'Khóa học', render: (item) => item.title }, { label: 'Danh mục', render: (item) => item.category }, { label: 'Trình độ', render: (item) => item.level },
        { label: 'Bài học', render: (item) => lessons.items.filter((lesson) => lesson.courseId === item.id).length }, { label: 'Học viên', render: (item) => formatNumber(item.learners) },
      ]} />
  )
}
