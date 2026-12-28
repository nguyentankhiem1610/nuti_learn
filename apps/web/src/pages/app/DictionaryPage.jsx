import { dictionaryClass, dictionaryCredit, formatNumber, hasAccent, searchWords } from '@nuti/shared'
import { combine, useDictionarySearch, usePublished } from '@nuti/shared/react'
import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { DictionaryResults } from '../../components/learning/DictionaryResults.jsx'
import { WordCard } from '../../components/learning/WordCard.jsx'
import { WordSearch } from '../../components/navigation/WordSearch.jsx'
import { Button, Chips, EmptyState, PageHeader, QueryBoundary, Select } from '../../components/ui/index.js'
import { cefrOptions, posOptions, topicOptions } from '../../constants/options.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const PREVIEW = 6

export default function DictionaryPage() {
  usePageTitle('Từ điển')
  const words = usePublished('words')
  const [params, setParams] = useSearchParams()
  const get = (key) => params.get(key) ?? ''
  const set = (key, value) => setParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true })
  // Ô nhập giữ giá trị riêng vì cập nhật URL diễn ra chậm hơn tốc độ gõ.
  const [query, setQuery] = useState(get('q'))
  const [showAll, setShowAll] = useState(false)
  const urlQuery = get('q')
  const { key } = useLocation()
  const navigation = useNavigationType()
  const type = (value) => { setQuery(value); set('q', value) }
  const reset = () => { setQuery(''); setParams({}, { replace: true }) }
  // Tìm từ thanh trên cùng khi đang ở trang này sẽ mở URL mới (PUSH).
  const [seenKey, setSeenKey] = useState(key)
  if (key !== seenKey) {
    setSeenKey(key)
    if (navigation === 'PUSH') setQuery(urlQuery)
  }
  const results = searchWords(words.items, query, { pos: get('pos'), level: get('level'), topic: get('topic') })
  // Từ điển mở rộng không có chủ đề và cấp độ, nên chỉ hiện khi không lọc theo hai mục đó.
  const wide = !get('topic') && !get('level')
  const pos = dictionaryClass(get('pos'))
  const curated = new Set(words.items.map((word) => word.word))
  const english = useDictionarySearch(query, { pos, enabled: wide })
  const vietnamese = useDictionarySearch(query, { from: 'vi', pos, enabled: wide && Boolean(query.trim()), limit: 10 })
  const englishItems = english.items.filter((entry) => !curated.has(entry._id))
  const searching = [english, vietnamese].some((search) => search.status === 'loading')
  const nothing = !results.length && !englishItems.length && !vietnamese.items.length
  // Lúc chưa tìm gì, chỉ hiện vài từ do Nuti soạn để thấy ngay bộ từ điển lớn ở dưới.
  const brief = wide && !pos && !query.trim() && !showAll
  const own = brief ? results.slice(0, PREVIEW) : results
  const fromEnglish = <DictionaryResults key="en" lang="en" title={query.trim() ? 'Anh → Việt' : 'Từ điển mở rộng'} note={query.trim() ? '' : `${formatNumber(english.total)} mục từ`} search={english} items={englishItems} />
  const fromVietnamese = <DictionaryResults key="vi" lang="vi" title="Việt → Anh" search={vietnamese} items={vietnamese.items} />

  return (
    <>
      <PageHeader title="Từ điển Anh – Việt" description={`Tra ${english.total ? `trong ${formatNumber(english.total)} từ ` : ''}bằng tiếng Anh hoặc tiếng Việt, gõ không dấu cũng được.`} />
      <WordSearch large className="max-w-3xl" query={query} onQueryChange={type} />
      <div className="mb-6 mt-4 flex flex-wrap items-center gap-3">
        <Chips label="Chủ đề" className="min-w-0 flex-1" value={get('topic')} onChange={(value) => set('topic', value)} options={[{ value: '', label: 'Mọi chủ đề' }, ...topicOptions]} />
        <Select aria-label="Từ loại" className="w-40!" value={get('pos')} onChange={(event) => set('pos', event.target.value)} placeholder="Mọi từ loại" options={posOptions} />
        <Select aria-label="Cấp độ" className="w-36!" value={get('level')} onChange={(event) => set('level', event.target.value)} placeholder="Mọi cấp độ" options={cefrOptions} />
      </div>
      <QueryBoundary query={combine(words)}>
        {() => nothing && !searching ? (
          <EmptyState title="Không tìm thấy từ phù hợp" description={english.status === 'error' ? 'Từ điển chưa tải được về máy. Hãy kiểm tra mạng rồi thử lại.' : 'Kiểm tra lại chính tả hoặc bỏ bớt bộ lọc.'}><Button variant="secondary" onClick={reset}>Xóa bộ lọc</Button></EmptyState>
        ) : results.length > 0 && (
          <><p className="mb-3 text-sm text-muted" aria-live="polite">{results.length} từ do Nuti soạn, có ví dụ và cấp độ</p><div className="grid grid-cols-1 gap-4 md:grid-cols-2">{own.map((word) => <WordCard key={word.id} word={word} />)}</div>{own.length < results.length && <div className="mt-4 text-center"><Button variant="secondary" onClick={() => setShowAll(true)}>Xem cả {results.length} từ</Button></div>}</>
        )}
      </QueryBoundary>
      {hasAccent(query) ? [fromVietnamese, fromEnglish] : [fromEnglish, fromVietnamese]}
      {(englishItems.length > 0 || vietnamese.items.length > 0) && <p className="mt-6 text-sm text-muted"><a href={dictionaryCredit.url} target="_blank" rel="noreferrer" className="hover:underline">{dictionaryCredit.label}</a></p>}
    </>
  )
}
