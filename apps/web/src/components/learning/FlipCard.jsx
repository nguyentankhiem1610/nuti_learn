import { partsOfSpeech } from '@nuti/shared'
import { RotateCw } from 'lucide-react'
import { useState } from 'react'
import { SpeakButton } from '../ui/index.js'

/** Thẻ hai mặt. Truyền `flipped` và `onFlip` để điều khiển từ ngoài. */
export function FlipCard({ card, flipped: controlled, onFlip }) {
  const [local, setLocal] = useState(false)
  const flipped = controlled ?? local
  const flip = onFlip ?? (() => setLocal(!local))
  const face = 'flip-face absolute inset-0 flex flex-col items-center justify-center rounded-[24px] border-2 p-8 text-center'
  return (
    <div className="flip-scene relative h-80">
      <div className="flip-card relative size-full" data-flipped={flipped}>
        <div className={`${face} border-line bg-surface shadow-[0_6px_0_var(--nuti-line)]`} inert={flipped}>
          {card.pos && <span className="text-sm text-muted">{partsOfSpeech[card.pos] ?? card.pos}</span>}
          <span lang="en" className="mt-2 break-words text-4xl font-extrabold tracking-tight text-ink">{card.word}</span>
          {card.ipa && <span className="mt-2 text-lg text-muted">{card.ipa}</span>}
          <SpeakButton text={card.word} className="relative z-10 mt-5" />
          <button type="button" onClick={flip} className="absolute inset-0 rounded-[24px]" aria-label="Lật thẻ để xem nghĩa" />
          <span className="absolute bottom-5 flex items-center gap-1.5 text-sm text-muted"><RotateCw className="size-3.5" aria-hidden />Bấm để lật thẻ</span>
        </div>
        <div className={`${face} flip-back border-transparent bg-primary text-white shadow-[0_6px_0_var(--nuti-primary-edge)]`} inert={!flipped}>
          <span className="text-2xl font-bold">{card.meaning}</span>
          {card.example && <span lang="en" className="mt-5 text-[17px] leading-relaxed">{card.example}</span>}
          {card.exampleVi && <span className="mt-2 text-[15px] text-white/85">{card.exampleVi}</span>}
          <button type="button" onClick={flip} className="absolute inset-0 rounded-[24px]" aria-label="Lật lại mặt trước" />
        </div>
      </div>
    </div>
  )
}
