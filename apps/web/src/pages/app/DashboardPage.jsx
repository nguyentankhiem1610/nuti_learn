import { cardStatusMeta, greeting } from '@nuti/shared'
import { combine, useAuth, useCollection, useStats } from '@nuti/shared/react'
import { ArrowRight, Flame, Languages, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ColumnChart } from '../../components/charts/Charts.jsx'
import { ActivityList } from '../../components/learning/ActivityList.jsx'
import { CourseCard } from '../../components/learning/CourseCard.jsx'
import { LearningPath } from '../../components/learning/LearningPath.jsx'
import { Button, Card, CardHeader, EmptyState, Progress, QueryBoundary, Sticker } from '../../components/ui/index.js'
import { useCourse, useCourses } from '@nuti/shared/react'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { cn } from '../../utils/cn.js'

const more = (to, label) => <Link to={to} className="flex shrink-0 items-center gap-1 text-sm font-bold uppercase tracking-wide text-primary-ink hover:underline">{label}<ArrowRight className="size-4" aria-hidden /></Link>

function GoalPanel({ stats }) {
  const done = stats.minutesLeft === 0
  return (
    <Card as="section" className="flex items-center gap-4 p-5">
      <Sticker mood={done ? 'celebrate' : 'read'} className="hidden size-28 shrink-0 sm:block" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3"><h2 className="text-lg font-bold">Mục tiêu hôm nay</h2><span className="shrink-0 font-bold text-accent-ink">{stats.todayMinutes} / {stats.goalMinutes} phút</span></div>
        <Progress value={stats.goalPercent} label="Mục tiêu hôm nay" tone="accent" className="mt-2.5" />
        <p className="mt-2.5 text-[15px]">{done ? 'Bạn đã hoàn thành mục tiêu. Tuyệt vời!' : `Còn ${stats.minutesLeft} phút nữa. ${stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ đến hạn là vừa đẹp.` : 'Một bài học ngắn là đủ.'}`}</p>
        <div className="mt-3.5 flex flex-wrap gap-2.5">
          <Button to="/app/flashcards" size="sm" icon={Layers}>{stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ` : 'Mở flashcard'}</Button>
          <Button to="/app/translate" size="sm" variant="secondary" icon={Languages}>Dịch nhanh</Button>
        </div>
      </div>
    </Card>
  )
}

/** Khóa đang học, hiện thành đường học ngay trên trang chính. */
function CurrentCourse({ course: { id }, progress }) {
  const { course, chapters, doneIds, progress: detail } = useCourse(id)
  if (!course) return null
  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0"><p className="text-[13px] font-bold uppercase tracking-wide text-muted">Đang học</p><h2 className="text-2xl font-extrabold leading-tight tracking-tight">{course.title}</h2></div>
        {more(`/app/courses/${id}`, `${progress.completed}/${progress.total} bài`)}
      </div>
      <LearningPath courseId={id} chapters={chapters} lessons={detail.lessons} doneIds={doneIds} />
    </section>
  )
}

function StreakPanel({ stats }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div><h2 className="text-[15px] font-bold text-muted">Chuỗi ngày học</h2><p className="mt-1 text-4xl font-extrabold tracking-tight text-ink">{stats.streak}<span className="text-xl font-semibold text-muted"> ngày</span></p></div>
        <Flame className="size-11 fill-warning text-warning" aria-hidden />
      </div>
      <ul className="mt-5 flex justify-between rounded-control bg-sunken p-3">
        {stats.week.map((day, index) => (
          <li key={day.date} className="flex flex-col items-center gap-2 text-xs text-muted">
            <span className={cn('flex size-8 items-center justify-center rounded-full', day.minutes ? 'bg-warning-soft' : 'bg-line')}>{day.minutes > 0 && <Flame className="size-4 fill-warning text-warning" aria-label="Có học" />}</span>
            <span className={index === 6 ? 'font-bold text-ink' : ''}>{day.label}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function VocabularyPanel({ vocabulary }) {
  const parts = [['mastered', 'bg-accent'], ['learning', 'bg-warning'], ['new', 'bg-primary']]
  return (
    <Card className="p-5">
      <CardHeader title="Vốn từ của bạn" action={more('/app/vocabulary', 'Xem từ')} />
      <p className="mt-4 text-4xl font-extrabold tracking-tight text-ink">{vocabulary.mastered}<span className="text-xl font-semibold text-muted"> từ đã thuộc</span></p>
      <div className="mt-5 flex h-4 gap-1 overflow-hidden rounded-full bg-line" aria-hidden>
        {parts.map(([key, color]) => vocabulary[key] > 0 && <span key={key} className={color} style={{ flex: vocabulary[key] }} />)}
      </div>
      <dl className="mt-5 space-y-3">
        {parts.map(([key, color]) => (
          <div key={key} className="flex items-center gap-2.5 text-[15px]"><span className={cn('size-2.5 rounded-full', color)} aria-hidden /><dt className="flex-1">{cardStatusMeta[key].label}</dt><dd className="font-semibold text-ink">{vocabulary[key]}</dd></div>
        ))}
      </dl>
    </Card>
  )
}

export default function DashboardPage() {
  usePageTitle('Học')
  const { user } = useAuth()
  const { stats, ...statsQuery } = useStats()
  const courses = useCourses()
  const activities = useCollection('activities')
  const base = combine(activities)
  const query = {
    loading: statsQuery.loading || courses.loading || base.loading, error: statsQuery.error ?? courses.error ?? base.error,
    retry: () => { statsQuery.retry(); courses.retry(); base.retry() },
  }

  return (
    <QueryBoundary query={query}>
      {() => {
        const recent = [...activities.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
        const suggested = courses.items.filter((item) => item.course.id !== courses.current?.course.id && item.progress.percent < 100).slice(0, 3)
        return (
          <>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px] xl:gap-12">
              <div className="min-w-0 space-y-8">
                <div>
                  <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">{greeting()}, {user.name.split(' ').at(-1)}!</h1>
                  <p className="mt-1 text-[15px] text-muted">{stats.streak ? `Bạn đã học ${stats.streak} ngày liên tiếp với ${stats.xp.toLocaleString('vi-VN')} XP.` : 'Hôm nay là ngày đẹp để bắt đầu một chuỗi học mới.'}</p>
                </div>
                <GoalPanel stats={stats} />
                {courses.current ? <CurrentCourse {...courses.current} /> : <Card><EmptyState mood="celebrate" title="Bạn đã học hết các khóa" description="Khóa mới sẽ xuất hiện tại đây." /></Card>}
              </div>
              <div className="min-w-0 space-y-5">
                <StreakPanel stats={stats} />
                <Card className="p-5">
                  <CardHeader title="7 ngày qua" description={`${stats.weekMinutes} phút, vạch ngang là mục tiêu`}
                    action={stats.weekChange !== null && <span className="text-right text-sm text-body"><strong className="text-ink">{stats.weekChange > 0 ? '+' : ''}{stats.weekChange}%</strong><br />so với tuần trước</span>} />
                  <div className="mt-3"><ColumnChart data={stats.week} dataKey="minutes" unit="phút" title="Thời gian học 7 ngày qua" goal={stats.goalMinutes} height={190} /></div>
                </Card>
                <VocabularyPanel vocabulary={stats.vocabulary} />
                <Card className="p-5">
                  <CardHeader title="Gần đây" action={more('/app/history', 'Xem lịch sử')} className="mb-2" />
                  {recent.length ? <ActivityList items={recent} /> : <EmptyState mood="read" title="Chưa có hoạt động" description="Học một bài hoặc ôn vài thẻ, kết quả sẽ hiện ở đây." />}
                </Card>
              </div>
            </div>
            {suggested.length > 0 && (
              <section className="mt-10">
                <CardHeader title="Gợi ý cho bạn" action={more('/app/courses', 'Tất cả khóa học')} className="mb-4" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{suggested.map((item) => <CourseCard key={item.course.id} {...item} />)}</div>
              </section>
            )}
          </>
        )
      }}
    </QueryBoundary>
  )
}
