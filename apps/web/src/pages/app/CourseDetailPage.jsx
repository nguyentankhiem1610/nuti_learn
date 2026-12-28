import { difficultyTone } from '@nuti/shared'
import { courseCover, toDataUri } from '@nuti/assets'
import { ArrowLeft, Play, RotateCw } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { LearningPath } from '../../components/learning/LearningPath.jsx'
import { Badge, Button, Card, EmptyState, Progress, QueryBoundary } from '../../components/ui/index.js'
import { useCourse } from '@nuti/shared/react'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function CourseDetailPage() {
  const { courseId } = useParams()
  const { query, course, chapters, progress, doneIds } = useCourse(courseId)
  usePageTitle(course?.title ?? 'Khóa học')
  return (
    <QueryBoundary query={query}>
      {() => {
        if (!course) return <EmptyState title="Không tìm thấy khóa học" description="Khóa học này có thể đã được gỡ."><Button to="/app/courses">Về danh sách khóa học</Button></EmptyState>
        const target = progress.next ?? progress.lessons[0]
        return (
          <>
            <Button to="/app/courses" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-4">Khóa học</Button>
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
              <Card className="overflow-hidden lg:sticky lg:top-24 lg:order-2">
                <img src={toDataUri(courseCover(course.cover))} alt="" className="h-44 w-full object-cover" />
                <div className="p-6">
                  <div className="mb-2 flex justify-between text-[15px]"><span>{progress.completed}/{progress.total} bài đã học</span><strong className="text-ink">{progress.percent}%</strong></div>
                  <Progress value={progress.percent} label="Tiến độ khóa học" tone={progress.percent === 100 ? 'accent' : 'primary'} />
                  {target && <Button to={`/app/courses/${course.id}/lessons/${target.id}`} variant="success" icon={progress.next ? Play : RotateCw} className="mt-5 w-full">{!progress.next ? 'Ôn lại từ đầu' : progress.completed ? 'Học tiếp' : 'Bắt đầu học'}</Button>}
                </div>
              </Card>
              <div className="space-y-5 lg:col-span-2">
                <div><div className="flex items-center gap-2"><Badge tone={difficultyTone[course.level]}>{course.level}</Badge><span className="text-sm text-muted">{course.category}</span></div>
                  <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{course.title}</h1><p className="mt-3 text-[17px] leading-relaxed">{course.description}</p><p className="mt-3 text-sm text-muted">{chapters.length} chương, {progress.total} bài học, {progress.minutes} phút</p></div>
                <section className="pt-3"><h2 className="sr-only">Nội dung khóa học</h2>{progress.total ? <LearningPath courseId={course.id} chapters={chapters} lessons={progress.lessons} doneIds={doneIds} /> : <EmptyState mood="sleep" title="Bài học đang được soạn" />}</section>
              </div>
            </div>
          </>
        )
      }}
    </QueryBoundary>
  )
}
