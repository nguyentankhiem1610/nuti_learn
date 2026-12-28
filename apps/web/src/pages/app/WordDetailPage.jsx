import { offlineEmpty, partsOfSpeech, relatedWords } from '@nuti/shared'
import { combine, useLookup, usePublished } from '@nuti/shared/react'
import { ArrowLeft, Bookmark, BookmarkCheck } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { DictionaryEntries } from '../../components/learning/DictionaryEntries.jsx'
import { Badge, Button, Card, EmptyState, QueryBoundary, Skeleton, SpeakButton } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { useSaveWord } from '../../hooks/useSaveWord.js'

function WordChips({ title, items, words }) {
  if (!items.length) return null
  return (
    <div>
      <h2 className="text-base font-semibold">{title}</h2>
      <ul lang="en" className="mt-2.5 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="text-[15px]">{words.some((word) => word.word === item)
            ? <Link to={`/app/dictionary/${encodeURIComponent(item)}`} className="block rounded-lg bg-primary-soft px-3 py-1.5 font-medium text-primary-ink hover:underline">{item}</Link>
            : <span className="block rounded-lg bg-sunken px-3 py-1.5 text-ink">{item}</span>}</li>
        ))}
      </ul>
    </div>
  )
}

/** Từ chỉ có trong bộ từ điển lớn: hiện các nghĩa, không có ví dụ hay cấp độ. */
function DictionaryWord({ word, from }) {
  const found = useLookup(word, from, 0)
  if (!found) return <Skeleton className="h-60" />
  return (
    <>
      <Button to="/app/dictionary" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-4">Từ điển</Button>
      {found.entries.length
        ? <DictionaryEntries {...found} lang={from} word={found.understood ?? word} />
        : <EmptyState title={`Chưa có mục từ “${word}”`} description={found.offline ? offlineEmpty(found) : 'Từ này chưa có trong từ điển Nuti.'} />}
    </>
  )
}

export default function WordDetailPage() {
  const { word: slug } = useParams()
  const from = useSearchParams()[0].get('from') === 'vi' ? 'vi' : 'en'
  const words = usePublished('words')
  const { busy, isSaved, save } = useSaveWord()
  const word = from === 'en' && words.items.find((item) => item.word.toLowerCase() === slug.toLowerCase())
  usePageTitle(word ? word.word : slug)

  return (
    <QueryBoundary query={combine(words)}>
      {() => {
        if (!word) return <DictionaryWord key={`${from}:${slug}`} word={slug} from={from} />
        const saved = isSaved(word)
        const related = relatedWords(words.items, word)
        return (
          <>
            <Button to="/app/dictionary" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-4">Từ điển</Button>
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
              <Card className="p-6 sm:p-8 lg:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 lang="en" className="break-words text-4xl font-bold tracking-tight">{word.word}</h1>
                    <div className="mt-3 flex flex-wrap items-center gap-3"><SpeakButton text={word.word} /><span className="text-lg">{word.ipa}</span><Badge>{partsOfSpeech[word.pos] ?? word.pos}</Badge><Badge tone="secondary">{word.level}</Badge></div>
                  </div>
                  <Button variant={saved ? 'soft' : 'primary'} icon={saved ? BookmarkCheck : Bookmark} loading={busy} onClick={saved ? undefined : () => save(word)} {...(saved && { to: '/app/vocabulary' })}>{saved ? 'Đã lưu, xem từ vựng' : 'Lưu từ'}</Button>
                </div>
                <section className="mt-8 border-t border-line pt-6">
                  <h2 className="text-base font-semibold">Nghĩa tiếng Việt</h2>
                  <ol className="mt-2 list-inside list-decimal space-y-1 text-lg text-ink">{word.meanings.map((meaning) => <li key={meaning}>{meaning}</li>)}</ol>
                  <h2 className="mt-6 text-base font-semibold">Định nghĩa tiếng Anh</h2><p lang="en" className="mt-1.5 text-[17px]">{word.definition}</p>
                </section>
                <section className="mt-6 border-t border-line pt-6">
                  <h2 className="text-base font-semibold">Ví dụ</h2>
                  <div className="mt-3 flex gap-3 rounded-control bg-sunken p-4"><SpeakButton text={word.example} label="Nghe câu ví dụ" /><div><p lang="en" className="text-[17px] font-medium text-ink">{word.example}</p><p className="mt-1 text-[15px]">{word.exampleVi}</p></div></div>
                </section>
                {(word.synonyms.length > 0 || word.antonyms.length > 0) && <section className="mt-6 grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-2"><WordChips title="Từ đồng nghĩa" items={word.synonyms} words={words.items} /><WordChips title="Từ trái nghĩa" items={word.antonyms} words={words.items} /></section>}
              </Card>
              {related.length > 0 && (
                <Card className="p-6"><h2 className="text-base font-semibold">Cùng chủ đề {word.topic}</h2>
                  <ul className="mt-3 space-y-1">{related.map((item) => <li key={item.id}><Link to={`/app/dictionary/${encodeURIComponent(item.word)}`} className="-mx-3 block rounded-control px-3 py-2.5 hover:bg-sunken"><span lang="en" className="font-semibold text-ink">{item.word}</span><span className="block text-sm text-muted">{item.meanings[0]}</span></Link></li>)}</ul>
                </Card>
              )}
            </div>
          </>
        )
      }}
    </QueryBoundary>
  )
}
