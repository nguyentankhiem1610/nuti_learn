import { courseCover, toDataUri } from '@nuti/assets'
import { Play } from 'lucide-react'
import { Button, Card, Progress } from '../ui/index.js'

export function ContinueCard({ course, progress }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <img src={toDataUri(courseCover(course.cover))} alt="" className="h-32 w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-sm text-muted">Tiếp tục học</h2>
        <p className="mt-1 font-semibold text-ink">{course.title}</p>
        <p className="mt-1 text-sm">Bài {progress.next.position}: {progress.next.title}</p>
        <div className="mt-auto pt-5">
          <div className="mb-2 flex justify-between text-sm text-muted"><span>{progress.completed}/{progress.total} bài</span><span>{progress.percent}%</span></div>
          <Progress value={progress.percent} label="Tiến độ khóa học" />
          <Button to={`/app/courses/${course.id}/lessons/${progress.next.id}`} icon={Play} className="mt-4 w-full">Học tiếp</Button>
        </div>
      </div>
    </Card>
  )
}
