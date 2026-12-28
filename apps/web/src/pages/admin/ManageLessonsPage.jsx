import { chapterSchema, lessonSchema } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { useState } from 'react'
import { CrudSection } from '../../components/admin/CrudPage.jsx'
import { PageHeader, QueryBoundary, Tabs } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function ManageLessonsPage() {
  usePageTitle('Chương và bài học')
  const courses = useCollection('courses')
  const chapters = useCollection('chapters')
  const lessons = useCollection('lessons')
  const exercises = useCollection('exercises')
  const [tab, setTab] = useState('lessons')
  const courseOf = (id) => courses.items.find((item) => item.id === id)?.title ?? 'Khóa đã xóa'
  const chapterOf = (id) => chapters.items.find((item) => item.id === id)
  const courseOptions = courses.items.map(({ id, title }) => ({ value: id, label: title }))
  const byCourse = (a, b) => courseOf(a.courseId).localeCompare(courseOf(b.courseId)) || a.position - b.position

  return (
    <>
      <PageHeader title="Chương và bài học" description="Bài thêm vào khóa đã xuất bản sẽ là bản nháp. Bấm nút tên lửa khi soạn xong để học viên thấy." />
      <Tabs label="Loại nội dung" value={tab} onChange={setTab} options={[{ value: 'lessons', label: 'Bài học' }, { value: 'chapters', label: 'Chương' }]} />
      <QueryBoundary query={combine(courses, chapters, lessons, exercises)}>
        {() => tab === 'lessons' ? (
          <CrudSection key="lessons" name="lessons" noun="bài học" schema={lessonSchema} publishable
            newStatus={({ courseId }) => (courses.items.find((item) => item.id === courseId)?.status === 'published' ? 'draft' : 'published')} searchKeys={['title', 'summary']} sort={byCourse}
            filters={[{ key: 'courseId', label: 'Mọi khóa học', options: courseOptions }]}
            beforeSave={(values) => ({ ...values, courseId: chapterOf(values.chapterId).courseId })}
            fields={(active) => [
              { name: 'title', label: 'Tên bài học', wide: true },
              { name: 'chapterId', label: 'Chương', type: 'select', wide: true, placeholder: 'Chọn chương', options: chapters.items.filter((item) => !active.courseId || item.courseId === active.courseId).sort(byCourse).map((item) => ({ value: item.id, label: `${courseOf(item.courseId)}: ${item.title}` })) },
              { name: 'position', label: 'Thứ tự trong khóa', type: 'number', default: 1 }, { name: 'minutes', label: 'Thời lượng (phút)', type: 'number', default: 10 },
              { name: 'summary', label: 'Tóm tắt', type: 'textarea' }, { name: 'phrases', label: 'Mẫu câu', type: 'pairs', keys: ['en', 'vi'], hint: 'Mỗi dòng một mẫu, dạng: câu tiếng Anh = câu tiếng Việt' }, { name: 'tip', label: 'Mẹo', type: 'textarea' },
              { name: 'exerciseId', label: 'Bộ bài tập đi kèm', type: 'select', wide: true, placeholder: 'Không có', options: exercises.items.map(({ id, title }) => ({ value: id, label: title })) },
            ]}
            columns={[{ label: 'Bài học', render: (item) => item.title }, { label: 'Khóa học', render: (item) => courseOf(item.courseId) }, { label: 'Chương', render: (item) => chapterOf(item.chapterId)?.title }, { label: 'Thứ tự', render: (item) => item.position }, { label: 'Phút', render: (item) => item.minutes }]} />
        ) : (
          <CrudSection key="chapters" name="chapters" noun="chương" schema={chapterSchema} searchKeys={['title']} sort={byCourse} removeNote="Các bài học trong chương cũng bị xóa."
            filters={[{ key: 'courseId', label: 'Mọi khóa học', options: courseOptions }]}
            beforeSave={(values, item) => {
              if (item && item.courseId !== values.courseId && lessons.items.some((lesson) => lesson.chapterId === item.id)) throw new Error('Chương đang có bài học nên không thể chuyển sang khóa khác.')
              return values
            }}
            fields={[{ name: 'title', label: 'Tên chương', wide: true }, { name: 'courseId', label: 'Khóa học', type: 'select', options: courseOptions, placeholder: 'Chọn khóa học' }, { name: 'position', label: 'Thứ tự', type: 'number', default: 1 }]}
            columns={[{ label: 'Chương', render: (item) => item.title }, { label: 'Khóa học', render: (item) => courseOf(item.courseId) }, { label: 'Thứ tự', render: (item) => item.position }, { label: 'Số bài', render: (item) => lessons.items.filter((lesson) => lesson.chapterId === item.id).length }]} />
        )}
      </QueryBoundary>
    </>
  )
}
