import { cardStatusMeta, greeting } from '@nuti/shared'
import { combine, useAuth, useCollection, useStats } from '@nuti/shared/react'
import { ArrowRight, Flame, Languages, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ColumnChart } from '../../components/charts/Charts.jsx'
import { ActivityList } from '../../components/learning/ActivityList.jsx'
import { ContinueCard } from '../../components/learning/ContinueCard.jsx'
import { CourseCard } from '../../components/learning/CourseCard.jsx'
import { Button, Card, CardHeader, EmptyState, PageHeader, QueryBoundary, Sticker } from '../../components/ui/index.js'
import { useCourses } from '@nuti/shared/react'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { cn } from '../../utils/cn.js'

const more = (to, label) => <Link to={to} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">{label}<ArrowRight className="size-4" aria-hidden /></Link>

function GoalPanel({ stats }) {
  const done = stats.minutesLeft === 0
  return (
    <section className="relative flex flex-col justify-between overflow-hidden rounded-card bg-[#1d4ed8] p-6 text-blue-100 sm:p-7 lg:col-span-2">
      <div className="sm:pr-44">
        <h2 className="text-[15px] font-medium text-blue-100">Mục tiêu hôm nay</h2>
        <p className="mt-1 text-4xl font-bold tracking-tight text-white">{stats.todayMinutes}<span className="text-xl font-semibold text-blue-200"> / {stats.goalMinutes} phút</span></p>
        <div role="progressbar" aria-label="Mục tiêu hôm nay" aria-valuenow={stats.goalPercent} aria-valuemin={0} aria-valuemax={100} className="mt-5 h-3 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-[#4ade80]" style={{ width: `${stats.goalPercent}%` }} />
        </div>
        <p className="mt-3 text-[15px]">{done ? 'Bạn đã hoàn thành mục tiêu. Tuyệt vời!' : `Còn ${stats.minutesLeft} phút nữa. ${stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ đến hạn là vừa đẹp.` : 'Một bài học ngắn là đủ.'}`}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button to="/app/flashcards" variant="inverse" icon={Layers}>{stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ` : 'Mở flashcard'}</Button>
        <Button to="/app/translate" icon={Languages} className="bg-white/15! hover:bg-white/25!">Dịch nhanh</Button>
      </div>
      <Sticker mood={done ? 'celebrate' : 'read'} className="absolute -bottom-3 right-6 hidden size-44 sm:block" />
    </section>
  )
}

function StreakPanel({ stats }) {
  return (
    <Card className="flex flex-col justify-between p-6">
      <div className="flex items-start justify-between">
        <div><h2 className="text-[15px] font-medium text-muted">Chuỗi ngày học</h2><p className="mt-1 text-4xl font-bold tracking-tight text-ink">{stats.streak}<span className="text-xl font-semibold text-muted"> ngày</span></p></div>
        <Flame className="size-11 fill-warning text-warning" aria-hidden />
      </div>
      <ul className="mt-6 flex justify-between">
        {stats.week.map((day, index) => (
          <li key={day.date} className="flex flex-col items-center gap-2 text-xs text-muted">
            <span className={cn('flex size-8 items-center justify-center rounded-full', day.minutes ? 'bg-warning-soft' : 'border border-dashed border-line-strong')}>{day.minutes > 0 && <Flame className="size-4 fill-warning text-warning" aria-label="Có học" />}</span>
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
    <Card className="p-6">
      <CardHeader title="Vốn từ của bạn" action={more('/app/vocabulary', 'Xem từ')} />
      <p className="mt-5 text-4xl font-bold tracking-tight text-ink">{vocabulary.mastered}<span className="text-xl font-semibold text-muted"> từ đã thuộc</span></p>
      <div className="mt-5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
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
  usePageTitle('Tổng quan')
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
            <PageHeader title={`${greeting()}, ${user.name.split(' ').at(-1)}!`} description={stats.streak ? `Bạn đã học ${stats.streak} ngày liên tiếp với ${stats.xp.toLocaleString('vi-VN')} XP.` : 'Hôm nay là ngày đẹp để bắt đầu một chuỗi học mới.'} />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <GoalPanel stats={stats} />
              <StreakPanel stats={stats} />
              <Card className="p-6 lg:col-span-2">
                <CardHeader title="Thời gian học 7 ngày qua" description={`Tổng cộng ${stats.weekMinutes} phút`}
                  action={stats.weekChange !== null && <span className="text-sm text-body"><strong className="text-ink">{stats.weekChange > 0 ? '+' : ''}{stats.weekChange}%</strong> so với tuần trước</span>} />
                <div className="mt-4"><ColumnChart data={stats.week} dataKey="minutes" unit="phút" title="Thời gian học 7 ngày qua" goal={stats.goalMinutes} goalLabel={`Mục tiêu ${stats.goalMinutes} phút`} /></div>
              </Card>
              {courses.current ? <ContinueCard {...courses.current} /> : <Card><EmptyState mood="celebrate" title="Bạn đã học hết các khóa" description="Khóa mới sẽ xuất hiện tại đây." /></Card>}
              <Card className="p-6 lg:col-span-2">
                <CardHeader title="Hoạt động gần đây" action={more('/app/history', 'Xem lịch sử')} className="mb-2" />
                {recent.length ? <ActivityList items={recent} /> : <EmptyState mood="read" title="Chưa có hoạt động" description="Học một bài hoặc ôn vài thẻ, kết quả sẽ hiện ở đây." />}
              </Card>
              <VocabularyPanel vocabulary={stats.vocabulary} />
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
