import { relativeDay } from '@nuti/shared'
import { useCollection } from '@nuti/shared/react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../utils/cn.js'
import { EmptyState, IconButton, Popover } from '../ui/index.js'

export function NotificationMenu() {
  const { items, collection } = useCollection('notifications')
  const navigate = useNavigate()
  const unread = items.filter((item) => !item.read)
  const markAll = () => Promise.all(unread.map((item) => collection.update(item.id, { read: true })))

  return (
    <Popover className="w-[min(22rem,calc(100vw-2rem))] max-sm:-right-12" trigger={(props) => (
      <span className="relative">
        <IconButton icon={Bell} label={unread.length ? `Thông báo, ${unread.length} chưa đọc` : 'Thông báo'} {...props} />
        {unread.length > 0 && <span className="pointer-events-none absolute right-2 top-2 size-2.5 rounded-full border-2 border-surface bg-danger" />}
      </span>
    )}>
      {(close) => (
        <>
          <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
            <h2 className="font-semibold">Thông báo</h2>
            {unread.length > 0 && <button type="button" onClick={markAll} className="text-sm font-medium text-primary-ink hover:underline">Đánh dấu đã đọc</button>}
          </div>
          {items.length === 0 && <EmptyState mood="sleep" title="Chưa có thông báo" className="py-8" />}
          <ul className="max-h-80 overflow-y-auto p-2">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" className="flex w-full gap-3 rounded-control px-3 py-2.5 text-left hover:bg-sunken"
                  onClick={() => { collection.update(item.id, { read: true }); close(); navigate(`/app/${item.to}`) }}>
                  <span className={cn('mt-2 size-2 shrink-0 rounded-full', item.read ? 'bg-transparent' : 'bg-primary')} />
                  <span><span className="block text-[15px] font-medium text-ink">{item.title}</span>
                    <span className="block text-sm text-body">{item.body}</span>
                    <span className="mt-0.5 block text-xs text-muted">{relativeDay(item.createdAt)}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Popover>
  )
}
