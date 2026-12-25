import { partsOfSpeech } from '@nuti/shared'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSaveWord } from '../../hooks/useSaveWord.js'
import { Badge, Card, IconButton, SpeakButton } from '../ui/index.js'

export function WordCard({ word }) {
  const { busy, isSaved, save } = useSaveWord()
  const saved = isSaved(word)
  return (
    <Card className="relative flex items-start gap-3 p-5 transition-shadow hover:shadow-raised">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/app/dictionary/${encodeURIComponent(word.word)}`} lang="en" className="text-lg font-bold text-ink after:absolute after:inset-0">{word.word}</Link>
          <Badge tone="secondary">{word.level}</Badge>
        </div>
        <div className="mt-0.5 text-sm text-muted">{word.ipa} · {partsOfSpeech[word.pos] ?? word.pos}</div>
        <p className="mt-2 text-[15px] font-medium text-ink">{word.meanings.join('; ')}</p>
      </div>
      <div className="relative z-10 flex gap-1">
        <SpeakButton text={word.word} />
        <IconButton icon={saved ? BookmarkCheck : Bookmark} active={saved} disabled={busy || saved} label={saved ? 'Đã lưu vào từ vựng' : 'Lưu vào từ vựng'} onClick={() => save(word)} className={saved ? 'opacity-100!' : ''} />
      </div>
    </Card>
  )
}
