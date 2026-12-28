import { formatTime, relativeDay } from '@nuti/shared'
import { BookOpen, Layers, SquareCheckBig } from 'lucide-react'
import { IconTile } from '../ui/index.js'

const meta = {
  flashcards: { icon: Layers, tone: 'secondary', unit: 'thẻ' }, lesson: { icon: BookOpen, tone: 'primary', unit: 'bài' }, exercise: { icon: SquareCheckBig, tone: 'accent', unit: 'câu' },
}

export function ActivityList({ items }) {
  return (
    <ul className="divide-y-2 divide-line">
      {items.map((item) => {
        const { icon, tone, unit } = meta[item.type] ?? meta.lesson
        return (
          <li key={item.id} className="flex items-center gap-3.5 py-3">
            <IconTile icon={icon} tone={tone} />
            <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-medium text-ink">{item.title}</div><div className="text-sm text-muted">{relativeDay(item.createdAt)} lúc {formatTime(item.createdAt)}, {item.count} {unit}</div></div>
            <div className="shrink-0 text-right text-sm"><div className="font-semibold text-ink">{item.minutes} phút</div><div className="text-muted">+{item.xp} XP</div></div>
          </li>
        )
      })}
    </ul>
  )
}
