import { difficultyTone } from '@nuti/shared'
import { courseCover, toDataUri } from '@nuti/assets'
import { Clock, GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card, Progress } from '../ui/index.js'

export function CourseCard({ course, progress }) {
  return (
    <Card as={Link} to={`/app/courses/${course.id}`} className="group flex flex-col overflow-hidden transition-shadow hover:shadow-raised">
      <img src={toDataUri(courseCover(course.cover))} alt="" className="h-36 w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2"><span className="text-sm text-muted">{course.category}</span><Badge tone={difficultyTone[course.level]}>{course.level}</Badge></div>
        <h3 className="mt-2 font-semibold leading-snug group-hover:text-primary-ink">{course.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm">{course.description}</p>
        <div className="mt-auto pt-4">
          <div className="flex gap-4 text-sm text-muted">
            <span className="flex items-center gap-1.5"><GraduationCap className="size-4" aria-hidden />{progress.total} bài</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{progress.minutes} phút</span>
            {progress.completed > 0 && <span className="ml-auto font-medium text-ink">{progress.percent}%</span>}
          </div>
          {progress.completed > 0 && <Progress value={progress.percent} label="Tiến độ" tone={progress.percent === 100 ? 'accent' : 'primary'} className="mt-3" />}
        </div>
      </div>
    </Card>
  )
}
