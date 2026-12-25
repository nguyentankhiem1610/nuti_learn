import { Square, Volume2 } from 'lucide-react'
import { useSpeech } from '../../hooks/useSpeech.js'
import { cn } from '../../utils/cn.js'
import { IconButton } from './Button.jsx'

export function SpeakButton({ text, lang = 'en-US', label = `Nghe ${text}`, className, ...props }) {
  const { speaking, toggle } = useSpeech()
  return (
    <IconButton icon={speaking ? Square : Volume2} label={speaking ? 'Dừng đọc' : label} className={cn('bg-primary-soft text-primary-ink hover:bg-primary-line/60 hover:text-primary-ink', className)}
      {...props} onClick={(event) => { event.stopPropagation(); toggle(text, { lang }) }} />
  )
}
