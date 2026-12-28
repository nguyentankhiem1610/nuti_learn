import { hasAccent, meaningOf, searchWords } from '@nuti/shared'
import { useDictionarySearch, usePublished } from '@nuti/shared/react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../utils/cn.js'
import { SearchInput } from '../ui/index.js'

const MAX_SUGGESTIONS = 8

/** Từ do Nuti soạn đứng trước, rồi tới bộ từ điển lớn. Gõ có dấu thì ưu tiên chiều Việt → Anh. */
function suggest(curated, english, vietnamese, accented) {
  const own = curated.slice(0, 4)
  const taken = new Set(own.map((word) => word.word))
  const wrap = (entries, from) => entries.map((entry) => ({ id: `${from}:${entry._id}`, word: entry._id, meanings: [meaningOf(entry)], from }))
  const en = wrap(english.filter((entry) => !taken.has(entry._id)), 'en')
  const vi = wrap(vietnamese, 'vi')
  const [first, second] = accented ? [vi, en] : [en, vi]
  const room = MAX_SUGGESTIONS - own.length
  return [...own, ...first.slice(0, Math.max(room - Math.min(second.length, 2), 0)), ...second].slice(0, MAX_SUGGESTIONS)
}

/** Ô tra từ có gợi ý, điều khiển được bằng phím mũi tên. */
export function WordSearch({ large, className, onQueryChange, query: controlled }) {
  const { items: words } = usePublished('words')
  const [local, setLocal] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const navigate = useNavigate()
  const listId = useId()
  const query = controlled ?? local
  const typed = Boolean(query.trim())
  const english = useDictionarySearch(query, { enabled: typed && open, limit: 8 })
  const vietnamese = useDictionarySearch(query, { from: 'vi', enabled: typed && open, limit: 8 })
  const suggestions = typed ? suggest(searchWords(words, query), english.items, vietnamese.items, hasAccent(query)) : []

  const change = (value) => {
    setLocal(value)
    onQueryChange?.(value)
    setOpen(true)
    setActive(-1)
  }
  const choose = (word) => {
    setOpen(false)
    if (!onQueryChange) setLocal('')
    navigate(`/app/dictionary/${encodeURIComponent(word.word)}${word.from === 'vi' ? '?from=vi' : ''}`)
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape') return setOpen(false)
    if (event.key === 'Enter') {
      if (suggestions[Math.max(active, 0)]) return choose(suggestions[Math.max(active, 0)])
      if (query.trim() && !onQueryChange) navigate(`/app/dictionary?q=${encodeURIComponent(query)}`)
      return setOpen(false)
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step || !suggestions.length) return undefined
    event.preventDefault()
    setOpen(true)
    return setActive((active + step + suggestions.length) % suggestions.length)
  }
  const showList = open && suggestions.length > 0

  return (
    <div className={cn('relative', className)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <SearchInput value={query} onChange={change} label="Tra từ" placeholder={large ? 'Nhập từ tiếng Anh hoặc tiếng Việt' : 'Tra từ nhanh'}
        role="combobox" aria-expanded={showList} aria-controls={listId} aria-autocomplete="list" autoComplete="off"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onFocus={() => setOpen(true)} onKeyDown={onKeyDown} {...(large && { style: { height: 54, fontSize: 17 } })} />
      {showList && (
        <ul id={listId} role="listbox" aria-label="Gợi ý" className="animate-enter absolute inset-x-0 top-full z-30 mt-2 rounded-card border-2 border-line bg-surface p-2 shadow-raised">
          {suggestions.map((word, index) => (
            <li key={word.id} id={`${listId}-${index}`} role="option" aria-selected={index === active}
              onPointerDown={(event) => event.preventDefault()} onClick={() => choose(word)} onPointerEnter={() => setActive(index)}
              className={cn('flex cursor-pointer items-baseline gap-3 rounded-control px-3 py-2', index === active && 'bg-sunken')}>
              <span className="font-semibold text-ink">{word.word}</span>
              <span className="truncate text-sm text-muted">{word.meanings.join(', ')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
