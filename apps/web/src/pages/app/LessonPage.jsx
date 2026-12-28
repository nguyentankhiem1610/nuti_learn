import { useExercises, useNuti } from '@nuti/shared/react'
import { ArrowLeft, ArrowRight, Check, Clock, Lightbulb, SquareCheckBig } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Curriculum } from '../../components/learning/Curriculum.jsx'
import { Badge, Button, Card, EmptyState, QueryBoundary, SpeakButton } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { useCourse } from '@nuti/shared/react'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function LessonPage() {
  const { courseId, lessonId } = useParams()
  const { study } = useNuti()
  const { query, course, chapters, progress, doneIds } = useCourse(courseId)
  const exercises = useExercises()
  const { busy, run } = useAction()
  const navigate = useNavigate()
  const index = progress.lessons.findIndex((item) => item.id === lessonId)
  const lesson = progress.lessons[index]
  usePageTitle(lesson?.title ?? 'Bài học')

  return (
    <QueryBoundary query={query}>
      {() => {
        if (!course || !lesson) return <EmptyState title="Không tìm thấy bài học"><Button to="/app/courses">Về danh sách khóa học</Button></EmptyState>
        const done = doneIds.has(lesson.id)
        const next = progress.lessons[index + 1]
        // Bộ bài còn là bản nháp hoặc chưa có câu hỏi thì không mời vào làm.
        const hasExercise = Boolean(lesson.exerciseId) && exercises.find(lesson.exerciseId).questions.length > 0
        const goNext = () => navigate(next ? `/app/courses/${course.id}/lessons/${next.id}` : `/app/courses/${course.id}`)
        const complete = async () => {
          if ((await run(() => study.completeLesson(lesson), 'Đã hoàn thành bài học, +30 XP')).ok) goNext()
        }
        return (
          <>
            <Button to={`/app/courses/${course.id}`} variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-4">{course.title}</Button>
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
              <Card as="article" className="p-6 sm:p-8 lg:col-span-2">
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted"><span>Bài {index + 1} trên {progress.total}</span><span className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{lesson.minutes} phút</span>{done && <Badge tone="accent"><Check className="size-3.5" aria-hidden />Đã học</Badge>}</div>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{lesson.title}</h1>
                <p className="mt-3 max-w-prose whitespace-pre-line text-[17px] leading-relaxed">{lesson.summary}</p>
                {lesson.phrases.length > 0 && <section className="mt-8"><h2 className="text-lg font-bold">Mẫu câu trọng tâm</h2><ul className="mt-3 space-y-3">{lesson.phrases.map((phrase) => (
                  <li key={phrase.en} className="flex items-start gap-4 rounded-control border-2 border-line p-4"><SpeakButton text={phrase.en} label="Nghe mẫu câu" /><div><p lang="en" className="text-[17px] font-medium text-ink">{phrase.en}</p><p className="mt-0.5 text-[15px]">{phrase.vi}</p></div></li>
                ))}</ul></section>}
                {lesson.tip && <div className="mt-6 flex gap-3 rounded-control bg-warning-soft p-4 text-[15px] text-warning-ink"><Lightbulb className="size-5 shrink-0" aria-hidden /><p><strong>Mẹo:</strong> {lesson.tip}</p></div>}
                <div className="mt-8 flex flex-wrap justify-between gap-3 border-t-2 border-line pt-6">
                  {hasExercise ? <Button to={`/app/exercises/${lesson.exerciseId}`} state={{ lesson: `/app/courses/${course.id}/lessons/${lesson.id}` }} variant="secondary" icon={SquareCheckBig}>Làm bài tập</Button> : <span />}
                  {done ? <Button iconEnd={ArrowRight} onClick={goNext}>{next ? 'Bài tiếp theo' : 'Về khóa học'}</Button> : <Button variant="success" icon={Check} loading={busy} onClick={complete}>{next ? 'Hoàn thành và học tiếp' : 'Hoàn thành khóa học'}</Button>}
                </div>
              </Card>
              <Card as="aside" className="p-3 pt-5"><Curriculum courseId={course.id} chapters={chapters} lessons={progress.lessons} doneIds={doneIds} activeId={lesson.id} /></Card>
            </div>
          </>
        )
      }}
    </QueryBoundary>
  )
}
