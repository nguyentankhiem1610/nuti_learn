import { classesOf, meaningOf } from '@nuti/shared'
import { Link } from 'react-router-dom'
import { Button, Card, Skeleton, SpeakButton } from '../ui/index.js'

const locales = { en: 'en-US', vi: 'vi-VN' }

/** Danh sách từ trong bộ từ điển lớn, bấm "Xem thêm" để tải trang tiếp. */
export function DictionaryResults({ lang, title, note, search, items }) {
  const loading = search.status === 'loading'
  if (!items.length && !loading) return null
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">{title}{note && <span className="ml-3 text-sm font-normal text-muted">{note}</span>}</h2>
      {items.length ? (
        <Card className="mt-3">
          <ul className="divide-y divide-line">{items.map((entry) => (
            <li key={entry._id} className="relative flex items-center gap-3 px-5 py-3.5 hover:bg-sunken">
              <div className="min-w-0 flex-1">
                <Link to={`/app/dictionary/${encodeURIComponent(entry._id)}${lang === 'vi' ? '?from=vi' : ''}`} lang={lang} className="font-bold text-ink after:absolute after:inset-0">{entry._id}</Link>
                <span className="ml-2 text-sm text-muted">{[entry.ipa, classesOf(entry)].filter(Boolean).join(' · ')}</span>
                <p lang={lang === 'en' ? 'vi' : 'en'} className="line-clamp-2 text-[15px] text-ink">{meaningOf(entry)}</p>
              </div>
              <div className="relative z-10"><SpeakButton text={entry._id} lang={locales[lang]} /></div>
            </li>
          ))}</ul>
        </Card>
      ) : <Skeleton className="mt-3 h-40" />}
      {search.next && items.length > 0 && <div className="mt-4 text-center"><Button variant="secondary" loading={search.status === 'more'} disabled={loading} onClick={search.loadMore}>Xem thêm</Button></div>}
    </section>
  )
}
