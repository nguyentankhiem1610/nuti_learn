import { formatDate } from '@nuti/shared'
import { combine, useCollection, useNuti } from '@nuti/shared/react'
import { CloudOff, Rocket } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge, statusOf } from '../../components/admin/CrudPage.jsx'
import { Badge, Button, Card, EmptyState, PageHeader, QueryBoundary, Tabs } from '../../components/ui/index.js'
import { publishedMessage } from '../../constants/options.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const kinds = { courses: 'Khóa học', lessons: 'Bài học', exercises: 'Bộ bài tập', words: 'Mục từ', wordSets: 'Bộ từ vựng' }

export default function PublishingPage() {
  usePageTitle('Xuất bản')
  const { content } = useNuti()
  const queries = { courses: useCollection('courses'), lessons: useCollection('lessons'), exercises: useCollection('exercises'), words: useCollection('words'), wordSets: useCollection('wordSets') }
  const { busy, run } = useAction()
  const [tab, setTab] = useState('draft')
  const items = Object.entries(queries).flatMap(([kind, query]) => query.items.map((item) => ({ kind, item, title: item.title ?? item.word })))
  const count = (status) => items.filter(({ item }) => statusOf(item) === status).length
  const shown = items.filter(({ item }) => statusOf(item) === tab).sort((a, b) => (b.item.updatedAt ?? '').localeCompare(a.item.updatedAt ?? ''))
  const change = ({ kind, item }, status) => run(() => content.setStatus(kind, item, status), status === 'published' ? publishedMessage : 'Đã gỡ về bản nháp')

  return (
    <>
      <PageHeader title="Xuất bản" description="Bản nháp chỉ đội ngũ quản trị nhìn thấy. Nội dung đã xuất bản hiện ngay cho học viên." />
      <Tabs label="Trạng thái" value={tab} onChange={setTab} options={[{ value: 'draft', label: `Bản nháp (${count('draft')})` }, { value: 'published', label: `Đã xuất bản (${count('published')})` }]} />
      <QueryBoundary query={combine(...Object.values(queries))}>
        {() => shown.length ? (
          <Card as="ul" className="divide-y divide-line">{shown.map((entry) => (
            <li key={`${entry.kind}-${entry.item.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
              <Badge className="w-28 justify-center">{kinds[entry.kind]}</Badge>
              <div className="min-w-40 flex-1"><div className="font-medium text-ink">{entry.title}</div>{entry.item.updatedAt && <div className="text-sm text-muted">Cập nhật {formatDate(entry.item.updatedAt)}</div>}</div>
              <span className="hidden sm:block"><StatusBadge status={statusOf(entry.item)} /></span>
              {tab === 'draft' ? <Button size="sm" icon={Rocket} disabled={busy} onClick={() => change(entry, 'published')}>Xuất bản</Button> : <Button size="sm" variant="secondary" icon={CloudOff} disabled={busy} onClick={() => change(entry, 'draft')}>Gỡ về nháp</Button>}
            </li>
          ))}</Card>
        ) : <Card><EmptyState mood="celebrate" title={tab === 'draft' ? 'Không còn bản nháp nào' : 'Chưa có nội dung nào được xuất bản'} /></Card>}
      </QueryBoundary>
    </>
  )
}
