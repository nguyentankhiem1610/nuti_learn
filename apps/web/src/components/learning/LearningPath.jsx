import { pathOffsets, unitTones } from '@nuti/design-system'
import { BookOpen, Check, MessageCircle, Mic, Play, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'
import { Sticker } from '../ui/index.js'

const toneClass = {
  primary: 'bg-primary [--edge:var(--nuti-primary-edge)]', success: 'bg-success [--edge:var(--nuti-success-edge)]', secondary: 'bg-secondary [--edge:var(--nuti-secondary-edge)]',
}
const icons = [BookOpen, Star, MessageCircle, Mic]
const moods = ['read', 'hello', 'think']

function Lesson({ lesson, index, to, done, active, started, tone }) {
  const Icon = done ? Check : active ? Play : icons[index % icons.length]
  return (
    <li className="flex justify-center">
      <Link to={to} aria-label={`${lesson.title}, ${lesson.minutes} phút, ${done ? 'đã học' : active ? 'bài tiếp theo' : 'chưa học'}`} aria-current={active ? 'step' : undefined}
        className="group relative flex w-44 flex-col items-center rounded-card outline-offset-4" style={{ transform: `translateX(${pathOffsets[index % pathOffsets.length]}px)` }}>
        {active && (
          <span className="animate-hop relative z-10 mb-2 rounded-control border-2 border-line bg-surface px-3.5 py-2 text-sm font-extrabold uppercase tracking-wide text-primary-ink">
            {started ? 'Học tiếp' : 'Bắt đầu'}
            <span className="absolute -bottom-[8px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-line bg-surface" />
          </span>
        )}
        <span className={cn('rounded-full', active && 'border-[7px] border-line p-1.5')}>
          <span className={cn('flex h-[66px] w-[74px] items-center justify-center rounded-[50%] shadow-[0_7px_0_var(--edge)] transition-transform group-hover:brightness-105 group-active:translate-y-[7px] group-active:shadow-none',
            done ? toneClass.success : active ? toneClass[tone] : 'bg-line [--edge:var(--nuti-line-strong)]', done || active ? 'text-white' : 'text-muted', active && 'mb-[7px]')}>
            <Icon className={cn('size-8', (active || !done) && 'fill-current')} strokeWidth={done ? 4 : 2} aria-hidden />
          </span>
        </span>
        <span className={cn('text-center text-[15px] font-bold leading-snug', active ? 'mt-2' : 'mt-3.5', done || active ? 'text-ink' : 'text-muted')}>{lesson.title}</span>
      </Link>
    </li>
  )
}

/** Đường học của một khóa: mỗi chương là một biểu ngữ, mỗi bài là một nút tròn. */
export function LearningPath({ courseId, chapters, lessons, doneIds }) {
  const next = lessons.find((lesson) => !doneIds.has(lesson.id))
  return (
    <ol className="space-y-10">
      {chapters.map((chapter, chapterIndex) => {
        const tone = unitTones[chapterIndex % unitTones.length]
        const list = lessons.filter((lesson) => lesson.chapterId === chapter.id)
        const completed = list.filter((lesson) => doneIds.has(lesson.id)).length
        return (
          <li key={chapter.id}>
            <div className={cn('press flex items-center justify-between gap-4 rounded-card px-5 py-4 text-white', toneClass[tone])}>
              <div className="min-w-0">
                <p className="text-[13px] font-bold uppercase tracking-wide text-white/85">Chương {chapterIndex + 1}</p>
                <h3 className="text-xl font-bold leading-snug text-white">{chapter.title}</h3>
              </div>
              <span className="shrink-0 rounded-control border-2 border-white/35 px-3 py-1.5 text-sm font-bold" aria-label={`Đã học ${completed} trên ${list.length} bài`}>{completed}/{list.length}</span>
            </div>
            <div className="relative overflow-x-clip pt-8">
              <ol className="space-y-6">
                {list.map((lesson, index) => (
                  <Lesson key={lesson.id} lesson={lesson} index={index} tone={tone} to={`/app/courses/${courseId}/lessons/${lesson.id}`}
                    done={doneIds.has(lesson.id)} active={lesson.id === next?.id} started={doneIds.size > 0} />
                ))}
              </ol>
              {list.length > 1 && <Sticker mood={completed === list.length ? 'celebrate' : moods[chapterIndex % moods.length]} className="pointer-events-none absolute bottom-6 left-[4%] hidden size-32 sm:block" />}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
