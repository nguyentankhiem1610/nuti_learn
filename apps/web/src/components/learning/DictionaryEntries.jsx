import { dictionaryCredit, wordClasses } from '@nuti/shared'
import { cn } from '../../utils/cn.js'
import { Card, SpeakButton } from '../ui/index.js'

const locales = { en: 'en-US', vi: 'vi-VN' }

/** Các nghĩa của một từ trong từ điển lớn, chia theo từ loại. `lang` là ngôn ngữ của từ. */
export function DictionaryEntries({ word, lang = 'en', ipa, form, entries, className }) {
  return (
    <Card className={cn('p-6', className)}>
      <div className="flex flex-wrap items-center gap-3">
        <SpeakButton text={word} lang={locales[lang]} />
        <h2 lang={lang} className="break-words text-lg font-bold">{word}</h2>
        {ipa && <span className="text-[15px] text-muted">{ipa}</span>}
        {form && <span className="text-[15px] text-muted">{form.note}</span>}
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">{entries.map((entry) => (
        <div key={entry.pos}>
          <dt className="text-sm font-semibold text-secondary-ink">{wordClasses[entry.pos] ?? 'nghĩa'}</dt>
          <dd lang={lang === 'en' ? 'vi' : 'en'}><ol className="mt-1 list-inside list-decimal space-y-1 text-[15px] text-ink">{entry.meanings.map((meaning) => <li key={meaning}>{meaning}</li>)}</ol></dd>
        </div>
      ))}</dl>
      <p className="mt-4 text-sm text-muted"><a href={dictionaryCredit.url} target="_blank" rel="noreferrer" className="hover:underline">{dictionaryCredit.label}</a></p>
    </Card>
  )
}
