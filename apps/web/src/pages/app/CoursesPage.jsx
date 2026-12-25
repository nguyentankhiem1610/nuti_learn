import { matches } from '@nuti/shared'
import { useState } from 'react'
import { CourseCard } from '../../components/learning/CourseCard.jsx'
import { Button, Chips, EmptyState, PageHeader, QueryBoundary, SearchInput, Select } from '../../components/ui/index.js'
import { categoryOptions, difficultyOptions } from '../../constants/options.js'
import { useCourses } from '@nuti/shared/react'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function CoursesPage() {
  usePageTitle('Khóa học')
  const courses = useCourses()
  const [filters, setFilters] = useState({ query: '', category: '', level: '' })
  const set = (key) => (value) => setFilters({ ...filters, [key]: value })
  const shown = courses.items.filter(({ course }) =>
    (!filters.category || course.category === filters.category) && (!filters.level || course.level === filters.level) && matches(filters.query, course.title, course.description))
  return (
    <>
      <PageHeader title="Khóa học" description="Lộ trình ngắn, mỗi bài khoảng 10 phút." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SearchInput className="w-full sm:w-72" value={filters.query} onChange={set('query')} placeholder="Tìm khóa học" label="Tìm khóa học" />
        <Chips label="Danh mục" className="min-w-0" value={filters.category} onChange={set('category')} options={[{ value: '', label: 'Tất cả' }, ...categoryOptions]} />
        <Select aria-label="Trình độ" className="w-44! sm:ml-auto" placeholder="Mọi trình độ" options={difficultyOptions} value={filters.level} onChange={(event) => set('level')(event.target.value)} />
      </div>
      <QueryBoundary query={courses}>
        {() => shown.length ? <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{shown.map((item) => <CourseCard key={item.course.id} {...item} />)}</div>
          : <EmptyState title="Không có khóa học phù hợp" description="Thử chọn danh mục hoặc trình độ khác."><Button variant="secondary" onClick={() => setFilters({ query: '', category: '', level: '' })}>Xóa bộ lọc</Button></EmptyState>}
      </QueryBoundary>
    </>
  )
}
