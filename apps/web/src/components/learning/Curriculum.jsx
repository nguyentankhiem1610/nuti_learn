import { CircleCheck, CirclePlay } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

export function Curriculum({ courseId, chapters, lessons, doneIds, activeId }) {
  return (
    <ol className="space-y-6">
      {chapters.map((chapter, index) => (
        <li key={chapter.id}>
          <h3 className="mb-1 px-3 text-sm font-medium text-muted">Chương {index + 1}: {chapter.title}</h3>
          <ol>{lessons.filter((lesson) => lesson.chapterId === chapter.id).map((lesson) => {
            const done = doneIds.has(lesson.id)
            const Icon = done ? CircleCheck : CirclePlay
            return (
              <li key={lesson.id}><Link to={`/app/courses/${courseId}/lessons/${lesson.id}`} aria-current={lesson.id === activeId ? 'page' : undefined}
                className={cn('flex items-center gap-3 rounded-control px-3 py-3 text-[15px]', lesson.id === activeId ? 'bg-primary-soft font-semibold text-primary-ink' : 'text-ink hover:bg-sunken')}>
                <Icon className={cn('size-5 shrink-0', done ? 'text-accent-ink' : 'text-muted')} aria-label={done ? 'Đã học' : 'Chưa học'} /><span className="flex-1">{lesson.title}</span><span className="text-sm font-normal text-muted">{lesson.minutes} phút</span>
              </Link></li>
            )
          })}</ol>
        </li>
      ))}
    </ol>
  )
}
