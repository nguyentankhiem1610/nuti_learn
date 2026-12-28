import { findKnownWords, offlineHint, relativeDay, translationSamples, translationSources, wakingHint } from '@nuti/shared'
import { combine, useCollection, useNuti, usePublished, useSlow } from '@nuti/shared/react'
import { ArrowLeftRight, Bookmark, BookmarkCheck, Check, Copy, Flag, Info, Trash2, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DictionaryEntries } from '../../components/learning/DictionaryEntries.jsx'
import { DocumentTranslator } from '../../components/learning/DocumentTranslator.jsx'
import { ReportDialog } from '../../components/learning/ReportDialog.jsx'
import { Badge, Button, Card, CardHeader, Chips, EmptyState, IconButton, PageHeader, QueryBoundary, Skeleton, Tabs } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { useSpeech } from '../../hooks/useSpeech.js'

const names = { en: 'Tiếng Anh', vi: 'Tiếng Việt' }
const locales = { en: 'en-US', vi: 'vi-VN' }
const MAX = 5000

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const { run } = useAction()
  const copy = async () => {
    if (!(await run(() => navigator.clipboard.writeText(text))).ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return <Button variant="secondary" size="sm" icon={copied ? Check : Copy} disabled={!text} onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép'}</Button>
}

function TextTranslator() {
  const { translate, prepare, study, mode, reports } = useNuti()
  const history = useCollection('translations')
  const words = usePublished('words')
  const { busy, run } = useAction()
  const speech = useSpeech()
  const input = useRef(null)
  const [from, setFrom] = useState('en')
  const [text, setText] = useState('')
  const [output, setOutput] = useState(null)
  const waking = useSlow(busy && !output)
  const [filter, setFilter] = useState('all')
  const [reporting, setReporting] = useState(false)
  const latest = useRef(0)
  const to = from === 'en' ? 'vi' : 'en'
  useEffect(() => () => { latest.current = -1 }, [])

  const submit = async (source = text, language = from) => {
    if (!source.trim()) return input.current?.focus()
    const turn = ++latest.current
    const target = language === 'en' ? 'vi' : 'en'
    const { ok, result } = await run(() => translate({ text: source, from: language, to: target }))
    if (!ok || turn !== latest.current) return undefined
    setOutput({ ...result, entryId: result.historyId ?? null, sourceText: source.trim() })
    // Mất mạng thì không ghi được lịch sử lên máy chủ.
    if (result.quality !== 'full' || result.offline || result.historyId) return undefined
    const { ok: stored, result: entry } = await run(() => study.saveTranslation({ from: language, to: target, source: source.trim(), result: result.result }))
    if (stored && turn === latest.current) setOutput((current) => ({ ...current, entryId: entry.id }))
    return undefined
  }
  const edit = (value) => { latest.current += 1; setText(value); setOutput(null); prepare(value) }
  const swap = () => {
    const next = output?.quality === 'full' ? output.result : text
    setFrom(to)
    edit(next.slice(0, MAX))
  }
  const trySample = (sample) => { setText(sample); submit(sample) }
  const reopen = (item) => {
    latest.current += 1
    setFrom(item.from)
    setText(item.source)
    setOutput(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    submitSaved(item)
  }
  const submitSaved = async (item) => {
    const turn = latest.current
    const { ok, result } = await run(() => translate({ text: item.source, from: item.from, to: item.to }))
    if (ok && turn === latest.current) setOutput({ ...result, sourceText: item.source, entryId: item.id })
  }

  const entry = history.items.find((item) => item.id === output?.entryId)
  const toggleSaved = (item) => run(() => history.collection.update(item.id, { saved: !item.saved }), item.saved ? 'Đã bỏ lưu' : 'Đã lưu bản dịch')
  const english = from === 'en' ? output?.sourceText : output?.result
  const known = output ? findKnownWords(english ?? '', words.items) : []
  const source = translationSources[output?.source]
  const shown = history.items.filter((item) => filter === 'all' || item.saved)

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b-2 border-line px-4 py-2.5">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <span className="w-24 text-center">{names[from]}</span>
            <IconButton icon={ArrowLeftRight} label="Đổi chiều dịch" onClick={swap} className="border border-line" />
            <span className="w-24 text-center">{names[to]}</span>
          </div>
          <span className="hidden text-sm text-muted sm:block">Ctrl + Enter để dịch</span>
        </div>
        <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex min-h-64 flex-col">
            <textarea ref={input} lang={from} value={text} maxLength={MAX} aria-label="Văn bản cần dịch" placeholder="Nhập hoặc dán đoạn văn cần dịch"
              onChange={(event) => edit(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit() }}
              className="w-full flex-1 resize-none bg-transparent p-5 text-lg leading-relaxed text-ink outline-none placeholder:text-muted" />
            <div className="flex items-center gap-1 px-4 pb-4">
              <IconButton icon={Volume2} label="Nghe văn bản gốc" disabled={!text.trim()} onClick={() => speech.toggle(text, { lang: locales[from] })} />
              <IconButton icon={X} label="Xóa văn bản" disabled={!text} onClick={() => { edit(''); input.current?.focus() }} />
              <span className="tabular ml-2 text-sm text-muted">{text.length.toLocaleString('vi-VN')}/{MAX.toLocaleString('vi-VN')}</span>
              <Button className="ml-auto" loading={busy && !output} disabled={!text.trim()} onClick={() => submit()}>Dịch</Button>
            </div>
          </div>
          <div className="flex min-h-64 flex-col bg-sunken">
            <div aria-live="polite" className="flex-1 p-5 text-lg leading-relaxed">
              {busy && !output ? <div className="space-y-3"><Skeleton className="h-5 w-11/12" /><Skeleton className="h-5 w-3/4" />{waking && <p className="text-[15px] text-muted">{wakingHint}</p>}</div>
                : output && output.quality !== 'none' ? <p lang={to} className="whitespace-pre-wrap font-medium text-ink">{output.result}</p>
                  : !output && <p className="text-muted">Bản dịch sẽ hiện ở đây</p>}
              {source && <Badge tone={source.tone} className="mt-3">{source.label}</Badge>}
              {(output?.understood || output?.others?.length > 0) && (
                <div className="mt-3 text-[15px] text-muted">
                  {output.understood && <p>Hiểu là <strong lang="vi" className="font-semibold text-ink">{output.understood}</strong></p>}
                  {output.others.length > 0 && <div className="mt-2 flex flex-wrap items-center gap-2">Hay bạn muốn dịch: {output.others.map((other) => <button key={other} type="button" lang="vi" onClick={() => { setText(other); setOutput(null); submit(other) }} className="rounded-control border border-line bg-surface px-3 py-1.5 font-medium text-primary-ink hover:border-primary">{other}</button>)}</div>}
                </div>
              )}
              {output?.offline && <p className="mt-3 text-[15px] text-muted">{offlineHint}</p>}
              {output?.missing.length > 0 && (
                <div className="mt-3 flex gap-3 rounded-control bg-warning-soft p-3.5 text-[15px] text-warning-ink">
                  <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <p>Bản dùng thử chỉ dịch được các câu mẫu. {output.quality === 'none' ? 'Câu này chưa có bản dịch.' : `Còn ${output.missing.length} câu được giữ nguyên.`} Kết nối dịch vụ dịch để dịch văn bản bất kỳ.</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
              <IconButton icon={Volume2} label="Nghe bản dịch" disabled={!output || output.quality === 'none'} onClick={() => speech.toggle(output.result, { lang: locales[to] })} />
              <span className="ml-auto" />
              {reports && output && !output.offline && <Button variant="ghost" size="sm" icon={Flag} onClick={() => setReporting(true)}>Báo dịch sai</Button>}
              <CopyButton text={output && output.quality !== 'none' ? output.result : ''} />
              <Button size="sm" variant={entry?.saved ? 'soft' : 'primary'} icon={entry?.saved ? BookmarkCheck : Bookmark} disabled={!entry} onClick={() => toggleSaved(entry)}>{entry?.saved ? 'Đã lưu' : 'Lưu'}</Button>
            </div>
          </div>
        </div>
      </Card>

      {mode === 'demo' && !text && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Thử một câu mẫu:</span>
          {translationSamples[from].map((sample) => <button key={sample} type="button" onClick={() => trySample(sample)} className="rounded-control border-2 border-line bg-surface px-3 py-2 text-left text-sm hover:border-primary hover:text-primary-ink">{sample}</button>)}
        </div>
      )}

      {output?.entries?.length > 0 && <DictionaryEntries className="mt-6" lang={from} word={output.understood ?? output.sourceText} {...output} />}
      {reporting && output && <ReportDialog text={output.understood ?? output.sourceText} result={output.result} from={from} onClose={() => setReporting(false)} />}

      {output && output.quality !== 'none' && (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <CardHeader title="Giải thích ngữ pháp" />
            {output.grammar.length ? (
              <dl className="mt-4 space-y-5">{output.grammar.map((item) => (
                <div key={item.title}><dt className="flex flex-wrap items-center gap-2 font-semibold text-ink">{item.title}<span lang="en" className="rounded-md bg-secondary-soft px-2 py-0.5 text-sm font-medium text-secondary-ink">{item.match}</span></dt><dd className="mt-1 text-[15px]">{item.note}</dd></div>
              ))}</dl>
            ) : <p className="mt-3 text-[15px] text-muted">Câu này không có cấu trúc đặc biệt cần lưu ý.</p>}
          </Card>
          <Card className="p-6">
            <CardHeader title="Từ trong câu" />
            {known.length ? <ul className="mt-3 space-y-1">{known.map((word) => (
              <li key={word.id}><Link to={`/app/dictionary/${encodeURIComponent(word.word)}`} className="-mx-2 block rounded-control px-2 py-2 hover:bg-sunken"><span className="font-semibold text-ink">{word.word}</span><span className="block text-sm text-muted">{word.meanings[0]}</span></Link></li>
            ))}</ul> : <p className="mt-3 text-[15px] text-muted">Chưa có từ nào trong từ điển Nuti.</p>}
          </Card>
        </div>
      )}

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Lịch sử dịch</h2>
          <Chips label="Lọc lịch sử" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'Tất cả' }, { value: 'saved', label: 'Đã lưu' }]} />
        </div>
        <QueryBoundary query={combine(history)} skeleton={<Skeleton className="h-40" />}>
          {() => (
            <Card>
              {shown.length ? <ul className="divide-y divide-line">{shown.map((item) => (
                <li key={item.id} className="flex items-center gap-1 pr-3">
                  <button type="button" onClick={() => reopen(item)} className="min-w-0 flex-1 rounded-control px-5 py-4 text-left hover:bg-sunken">
                    <span className="block truncate font-medium text-ink">{item.source}</span><span className="block truncate text-[15px]">{item.result}</span>
                    <span className="mt-1 flex items-center gap-2 text-sm text-muted"><Badge>{item.from === 'en' ? 'Anh → Việt' : 'Việt → Anh'}</Badge>{relativeDay(item.createdAt)}</span>
                  </button>
                  <IconButton icon={item.saved ? BookmarkCheck : Bookmark} active={item.saved} label={item.saved ? 'Bỏ lưu' : 'Lưu bản dịch'} onClick={() => toggleSaved(item)} />
                  <IconButton icon={Trash2} label="Xóa khỏi lịch sử" onClick={() => run(() => history.collection.remove(item.id), 'Đã xóa khỏi lịch sử')} />
                </li>
              ))}</ul> : <EmptyState mood="read" title={filter === 'saved' ? 'Chưa lưu bản dịch nào' : 'Chưa có lịch sử dịch'} description="Các câu bạn dịch sẽ nằm ở đây để xem lại." />}
            </Card>
          )}
        </QueryBoundary>
      </section>
    </>
  )
}

export default function TranslatePage() {
  usePageTitle('Dịch thuật')
  const [view, setView] = useState('text')
  return (
    <>
      <PageHeader title="Dịch thuật" description="Dịch Anh – Việt hai chiều cho văn bản và tệp." />
      <Tabs label="Loại nội dung cần dịch" value={view} onChange={setView} options={[{ value: 'text', label: 'Văn bản' }, { value: 'document', label: 'Tệp PDF, Word' }]} />
      {view === 'text' ? <TextTranslator /> : <DocumentTranslator />}
    </>
  )
}
