import { offlineEmpty, searchWords } from '@nuti/shared'
import { combine, useLookup, usePublished } from '@nuti/shared/react'
import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { DictionaryEntries } from '../../components/learning/DictionaryEntries.jsx'
import { WordCard } from '../../components/learning/WordCard.jsx'
import { WordSearch } from '../../components/navigation/WordSearch.jsx'
import { Button, Chips, EmptyState, PageHeader, QueryBoundary, Select } from '../../components/ui/index.js'
import { cefrOptions, posOptions, topicOptions } from '../../constants/options.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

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
  const found = useLookup(query)
  const results = searchWords(words.items, query, { pos: get('pos'), level: get('level'), topic: get('topic') })

  return (
    <>
      <PageHeader title="Từ điển Anh – Việt" description="Tra bằng tiếng Anh hoặc tiếng Việt, gõ không dấu cũng được." />
      <WordSearch large className="max-w-3xl" query={query} onQueryChange={type} />
      <div className="mb-6 mt-4 flex flex-wrap items-center gap-3">
        <Chips label="Chủ đề" className="min-w-0 flex-1" value={get('topic')} onChange={(value) => set('topic', value)} options={[{ value: '', label: 'Mọi chủ đề' }, ...topicOptions]} />
        <Select aria-label="Từ loại" className="w-40!" value={get('pos')} onChange={(event) => set('pos', event.target.value)} placeholder="Mọi từ loại" options={posOptions} />
        <Select aria-label="Cấp độ" className="w-36!" value={get('level')} onChange={(event) => set('level', event.target.value)} placeholder="Mọi cấp độ" options={cefrOptions} />
      </div>
      {found?.entries.length > 0 && <DictionaryEntries className="mb-5" word={query.trim()} {...found} />}
      <QueryBoundary query={combine(words)}>
        {() => results.length ? (
          <><p className="mb-3 text-sm text-muted" aria-live="polite">{results.length} mục từ</p><div className="grid grid-cols-1 gap-4 md:grid-cols-2">{results.map((word) => <WordCard key={word.id} word={word} />)}</div></>
        ) : !found?.entries.length && (
          <EmptyState title="Không tìm thấy từ phù hợp" description={found?.offline ? offlineEmpty(found) : 'Kiểm tra lại chính tả hoặc bỏ bớt bộ lọc.'}><Button variant="secondary" onClick={reset}>Xóa bộ lọc</Button></EmptyState>
        )}
      </QueryBoundary>
    </>
  )
}
