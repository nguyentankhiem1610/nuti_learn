import { difficultyTone } from '@nuti/shared'
import { useExercises } from '@nuti/shared/react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, IconTile, PageHeader, QueryBoundary } from '../../components/ui/index.js'
import { questionIcons } from '../../constants/questionIcons.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function ExercisesPage() {
  usePageTitle('Bài tập')
  const { query, sets, types } = useExercises()

  return (
    <>
      <PageHeader title="Bài tập" description="Luyện theo dạng bài bạn cần, hoặc làm trọn một bộ." />
      <QueryBoundary query={query}>
        {() => !sets.length ? <EmptyState mood="sleep" title="Chưa có bài tập nào" description="Các bộ bài mới sẽ xuất hiện tại đây." /> : (
          <>
            <h2 className="mb-4 text-lg font-semibold">Luyện theo dạng bài</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {types.map(({ id, type, label, count }) => <Card key={id} as={Link} to={`/app/exercises/${id}`} className="p-4 transition-shadow hover:shadow-raised"><IconTile icon={questionIcons[type]} /><div className="mt-3 font-semibold text-ink">{label}</div><div className="text-sm text-muted">{count} câu</div></Card>)}
            </div>
            <h2 className="mb-4 mt-10 text-lg font-semibold">Bộ bài tập</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {sets.map((item) => {
                const tried = item.best !== null
                return (
                  <Card key={item.id} className="flex flex-col p-5">
                    <div className="flex items-center gap-2"><Badge tone={difficultyTone[item.level]}>{item.level}</Badge><span className="text-sm text-muted">{item.skill}, {item.count} câu</span></div>
                    <h3 className="mt-3 text-lg font-semibold">{item.title}</h3><p className="mt-1 text-[15px]">{item.description}</p>
                    <div className="mt-auto flex items-center justify-between pt-5"><span className="text-[15px] text-muted">{tried ? <>Điểm cao nhất <strong className="text-ink">{item.best}%</strong></> : 'Chưa làm'}</span><Button size="sm" variant={tried ? 'secondary' : 'primary'} to={`/app/exercises/${item.id}`}>{tried ? 'Làm lại' : 'Bắt đầu'}</Button></div>
                  </Card>
                )
              })}
            </div>
          </>
        )}
      </QueryBoundary>
    </>
  )
}
