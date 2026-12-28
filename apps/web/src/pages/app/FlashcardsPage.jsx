import { addDays, buildQueue, cardStatus, dayKey, isDue, weekdayLabel } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { CalendarCheck, CircleCheckBig, Folder, Layers, Sprout } from 'lucide-react'
import { useState } from 'react'
import { ColumnChart } from '../../components/charts/Charts.jsx'
import { ReviewSession } from '../../components/learning/ReviewSession.jsx'
import { Button, Card, CardHeader, EmptyState, IconTile, PageHeader, QueryBoundary, StatTile } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const forecast = (cards) => Array.from({ length: 7 }, (_, index) => {
  const date = addDays(new Date(), index)
  const value = cards.filter((card) => (index === 0 ? isDue(card) || dayKey(card.due) === dayKey(date) : dayKey(card.due) === dayKey(date) && !isDue(card))).length
  return { label: index ? weekdayLabel(date) : 'Nay', date: dayKey(date), value }
})

export default function FlashcardsPage() {
  usePageTitle('Flashcard')
  const vocabulary = useCollection('vocabulary')
  const folders = useCollection('folders')
  const [session, setSession] = useState(null)
  const cards = vocabulary.items
  const due = cards.filter((card) => isDue(card))
  const count = (status) => cards.filter((card) => cardStatus(card) === status).length
  const start = (folderId) => setSession({ key: Date.now(), cards: buildQueue(cards, { folderId }) })
  const startExtra = () => setSession({ key: Date.now(), cards: [...cards].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 10) })

  if (session) return <ReviewSession key={session.key} cards={session.cards} onExit={() => setSession(null)} />
  return (
    <QueryBoundary query={combine(vocabulary, folders)}>
      {() => (
        <>
          <PageHeader title="Flashcard" description="Mỗi lần bạn đánh giá, Nuti tính lại ngày ôn cho từng từ." />
          {cards.length === 0 ? (
            <Card><EmptyState mood="read" title="Chưa có thẻ nào" description="Lưu vài từ vào bộ từ vựng, chúng sẽ thành flashcard."><Button to="/app/dictionary">Tìm từ để lưu</Button><Button to="/app/vocabulary" variant="secondary">Mở từ vựng</Button></EmptyState></Card>
          ) : (
            <>
              <Card className="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-7">
                <div><h2 className="text-3xl font-extrabold tracking-tight">{due.length ? `${due.length} thẻ đang chờ bạn` : 'Hôm nay đã ôn xong'}</h2><p className="mt-1.5 text-[15px]">{due.length ? `Khoảng ${Math.max(1, Math.ceil(Math.min(due.length, 20) / 4))} phút cho một phiên tối đa 20 thẻ.` : 'Bạn vẫn có thể luyện thêm 10 thẻ sắp đến hạn.'}</p></div>
                {due.length ? <Button size="lg" variant="success" icon={Layers} onClick={() => start()}>Bắt đầu ôn</Button> : <Button size="lg" variant="secondary" icon={Layers} onClick={startExtra}>Luyện thêm</Button>}
              </Card>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <StatTile icon={Sprout} label="Từ mới" value={count('new')} /><StatTile icon={CalendarCheck} tone="warning" label="Đang học" value={count('learning')} /><StatTile icon={CircleCheckBig} tone="accent" label="Đã thuộc" value={count('mastered')} />
              </div>
              <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
                <Card className="p-6 lg:col-span-2"><CardHeader title="Lịch ôn 7 ngày tới" description="Số thẻ đến hạn mỗi ngày" /><div className="mt-4"><ColumnChart data={forecast(cards)} unit="thẻ" title="Lịch ôn 7 ngày tới" height={220} /></div></Card>
                <Card className="p-6"><CardHeader title="Ôn theo thư mục" />
                  <ul className="mt-3 divide-y divide-line">{folders.items.map((folder) => {
                    const waiting = due.filter((card) => card.folderId === folder.id).length
                    return <li key={folder.id} className="flex items-center gap-3 py-3"><IconTile icon={Folder} tone={folder.color} /><div className="min-w-0 flex-1"><div className="truncate font-medium text-ink">{folder.name}</div><div className="text-sm text-muted">{waiting ? `${waiting} thẻ đến hạn` : 'Đã ôn xong'}</div></div><Button size="sm" variant="soft" disabled={!waiting} onClick={() => start(folder.id)}>Ôn</Button></li>
                  })}</ul>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </QueryBoundary>
  )
}
