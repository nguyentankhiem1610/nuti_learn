import { formatDate, formatNumber } from '@nuti/shared'
import { platformStats } from '@nuti/shared/data'
import { combine, useCollection } from '@nuti/shared/react'
import { ArrowRight, BookA, FileText, GraduationCap, SquareCheckBig } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/admin/CrudPage.jsx'
import { SampleNote } from '../../components/admin/SampleNote.jsx'
import { TrendChart } from '../../components/charts/Charts.jsx'
import { Button, Card, CardHeader, PageHeader, QueryBoundary, StatTile } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function AdminDashboardPage() {
  usePageTitle('Quản trị')
  const words = useCollection('words')
  const courses = useCollection('courses')
  const lessons = useCollection('lessons')
  const questions = useCollection('questions')
  const sets = useCollection('wordSets')
  const exercises = useCollection('exercises')
  const drafts = [words, courses, sets, exercises].flatMap((query) => query.items).filter((item) => item.status === 'draft')
  const latest = platformStats.weeklyLearners.at(-1).value
  return (
    <>
      <PageHeader title="Tổng quan quản trị" description="Nội dung đang có và mức độ hoạt động của học viên."><Button to="/admin/courses" icon={GraduationCap}>Quản lý khóa học</Button></PageHeader>
      <SampleNote />
      <QueryBoundary query={combine(words, courses, lessons, questions, sets, exercises)}>
        {() => (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"><StatTile icon={GraduationCap} label="Khóa học" value={courses.items.length} /><StatTile icon={FileText} tone="secondary" label="Bài học" value={lessons.items.length} /><StatTile icon={BookA} tone="accent" label="Mục từ" value={words.items.length} /><StatTile icon={SquareCheckBig} tone="warning" label="Câu hỏi" value={questions.items.length} /></div>
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
              <Card className="p-6 lg:col-span-2"><CardHeader title="Học viên hoạt động mỗi tuần" description={`${formatNumber(latest)} học viên trong tuần này`} /><div className="mt-4"><TrendChart data={platformStats.weeklyLearners} unit="học viên" title="Học viên hoạt động mỗi tuần" height={230} /></div></Card>
              <Card className="flex flex-col p-6"><CardHeader title={`${drafts.length} bản nháp chờ xuất bản`} /><ul className="mt-3 flex-1 divide-y divide-line">{drafts.slice(0, 5).map((item) => <li key={item.id} className="py-3 font-medium text-ink">{item.title ?? item.word}</li>)}</ul><Button to="/admin/publishing" variant="secondary" className="mt-4 w-full">Mở trang xuất bản</Button></Card>
            </div>
            <Card className="mt-5 p-6"><CardHeader title="Khóa học cập nhật gần đây" action={<Link to="/admin/courses" className="flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">Tất cả<ArrowRight className="size-4" aria-hidden /></Link>} />
              <ul className="mt-2 divide-y divide-line">{[...courses.items].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')).slice(0, 4).map((course) => <li key={course.id} className="flex items-center gap-4 py-3.5"><div className="min-w-0 flex-1"><div className="truncate font-medium text-ink">{course.title}</div><div className="text-sm text-muted">{course.level}, cập nhật {formatDate(course.updatedAt)}</div></div><StatusBadge status={course.status} /></li>)}</ul></Card>
          </>
        )}
      </QueryBoundary>
    </>
  )
}
