import { activityLabels, questionTypes, relativeDay } from '@nuti/shared'
import { combine, useCollection, useStats } from '@nuti/shared/react'
import { Clock, Flame, Zap } from 'lucide-react'
import { useState } from 'react'
import { ColumnChart } from '../../components/charts/Charts.jsx'
import { ActivityList } from '../../components/learning/ActivityList.jsx'
import { Button, Card, CardHeader, Chips, EmptyState, PageHeader, QueryBoundary, StatTile, Tabs } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const PAGE = 12
const typeOptions = [{ value: '', label: 'Tất cả' }, ...Object.entries(activityLabels).map(([value, label]) => ({ value, label }))]
const newestFirst = (items) => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export default function HistoryPage() {
  usePageTitle('Lịch sử học')
  const { stats, ...statsQuery } = useStats()
  const activities = useCollection('activities')
  const results = useCollection('exerciseResults')
  const exercises = useCollection('exercises')
  const [tab, setTab] = useState('activity')
  const [type, setType] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const extra = combine(activities, results, exercises)
  const query = { loading: statsQuery.loading || extra.loading, error: statsQuery.error ?? extra.error, retry: () => { statsQuery.retry(); extra.retry() } }
  const filtered = newestFirst(activities.items.filter((item) => !type || item.type === type))
  const titleOf = (id) => id.startsWith('type-') ? `Luyện dạng ${questionTypes[id.slice(5)]?.toLowerCase()}` : exercises.items.find((item) => item.id === id)?.title ?? 'Bài tập đã gỡ'

  return (
    <QueryBoundary query={query}>
      {() => (
        <>
          <PageHeader title="Lịch sử học" description="Nhìn lại những gì bạn đã học và làm được." />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3"><StatTile icon={Clock} label="Tổng thời gian học" value={`${stats.totalMinutes} phút`} /><StatTile icon={Flame} tone="warning" label="Chuỗi hiện tại" value={`${stats.streak} ngày`} /><StatTile icon={Zap} tone="secondary" label="Điểm kinh nghiệm" value={`${stats.xp.toLocaleString('vi-VN')} XP`} /></div>
          <Card className="mb-8 mt-5 p-6"><CardHeader title="28 ngày gần đây" description="Số phút học mỗi ngày" /><div className="mt-4"><ColumnChart data={stats.month.map((day) => ({ ...day, label: `${day.date.slice(8)}/${day.date.slice(5, 7)}` }))} dataKey="minutes" unit="phút" title="Số phút học trong 28 ngày" height={200} interval={6} /></div></Card>
          <Tabs label="Loại lịch sử" value={tab} onChange={setTab} options={[{ value: 'activity', label: 'Hoạt động' }, { value: 'results', label: 'Kết quả bài tập' }]} />
          {tab === 'activity' ? (
            <>
              <Chips label="Loại hoạt động" options={typeOptions} value={type} onChange={(value) => { setType(value); setLimit(PAGE) }} className="mb-3" />
              <Card className="px-5 py-2">{filtered.length ? <ActivityList items={filtered.slice(0, limit)} /> : <EmptyState mood="read" title="Chưa có hoạt động" description="Hoạt động học của bạn sẽ được ghi lại tại đây." />}</Card>
              {filtered.length > limit && <div className="mt-4 text-center"><Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>Xem thêm</Button></div>}
            </>
          ) : results.items.length ? (
            <Card as="ul" className="divide-y divide-line">{newestFirst(results.items).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-4"><div className="min-w-0 flex-1"><div className="font-medium text-ink">{titleOf(item.exerciseId)}</div><div className="text-sm text-muted">{relativeDay(item.createdAt)}</div></div><strong className="tabular text-lg text-ink">{item.correct}/{item.total}</strong><Button size="sm" variant="secondary" to={`/app/exercises/${item.exerciseId}`}>Làm lại</Button></li>
            ))}</Card>
          ) : <EmptyState mood="read" title="Chưa có kết quả" description="Làm một bộ bài tập để xem điểm tại đây."><Button to="/app/exercises">Chọn bài tập</Button></EmptyState>}
        </>
      )}
    </QueryBoundary>
  )
}
