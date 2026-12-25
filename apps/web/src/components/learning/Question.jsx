import { grade, orderingTokens, stableShuffle } from '@nuti/shared'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../utils/cn.js'
import { Input, SpeakButton, Textarea } from '../ui/index.js'

const choice = 'rounded-control border px-4 py-3 text-left text-[17px] font-medium transition-colors'
const idle = 'border-line-strong bg-surface text-ink hover:border-primary hover:bg-primary-soft disabled:hover:border-line-strong disabled:hover:bg-surface'
const selected = 'border-primary bg-primary-soft text-primary-ink'
const right = 'border-accent bg-accent-soft text-accent-ink'
const wrong = 'border-danger bg-danger-soft text-danger-ink'

function Options({ question, response, onChange, checked }) {
  return (
    <div role="group" aria-label="Các phương án" className="grid grid-cols-1 gap-3">
      {question.options.map((option) => {
        const isAnswer = option === question.answer
        const isPicked = option === response
        return (
          <button key={option} type="button" lang="en" disabled={checked} aria-pressed={isPicked} onClick={() => onChange(option)}
            className={cn(choice, 'flex items-center justify-between gap-3', checked && isAnswer ? right : checked && isPicked ? wrong : isPicked ? selected : idle)}>
            {option}{checked && isAnswer && <Check className="size-5 shrink-0" aria-label="Đáp án đúng" />}{checked && isPicked && !isAnswer && <X className="size-5 shrink-0" aria-label="Bạn chọn sai" />}
          </button>
        )
      })}
    </div>
  )
}

function Blank({ question, response, onChange, checked }) {
  const [before, after = ''] = question.text.split('___')
  const state = checked && (grade(question, response) ? right : wrong)
  return (
    <p lang="en" className="text-xl leading-[2.6] text-ink">{before}
      <Input aria-label="Từ còn thiếu" autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={checked} value={response ?? ''} onChange={(event) => onChange(event.target.value)} className={cn('mx-1 inline-block w-44! text-center text-xl! font-semibold disabled:opacity-100!', state)} />{after}</p>
  )
}

function Written({ question, response, onChange, checked }) {
  return <Textarea aria-label="Câu trả lời của bạn" autoFocus lang="en" rows={2} spellCheck={false} disabled={checked} value={response ?? ''} placeholder="Gõ câu trả lời bằng tiếng Anh" onChange={(event) => onChange(event.target.value)} className={cn('text-lg! disabled:opacity-100!', checked && (grade(question, response) ? right : wrong))} />
}

function Ordering({ question, response = [], onChange, checked }) {
  const tokens = orderingTokens(question)
  const used = new Set(response.map((token) => token.id))
  const chip = 'rounded-control border px-3.5 py-2 text-[17px] font-medium'
  return (
    <div lang="en">
      <div className={cn('flex min-h-16 flex-wrap items-center gap-2 rounded-control border border-dashed p-3', checked ? (grade(question, response) ? right : wrong) : 'border-line-strong')}>
        {response.length === 0 && <span lang="vi" className="px-1 text-[15px] text-muted">Bấm vào từng từ theo thứ tự</span>}
        {response.map((token) => <button key={token.id} type="button" disabled={checked} aria-label={`Bỏ từ ${token.text}`} onClick={() => onChange(response.filter((item) => item.id !== token.id))} className={cn(chip, 'border-line-strong bg-surface text-ink')}>{token.text}</button>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {tokens.map((token) => <button key={token.id} type="button" disabled={checked || used.has(token.id)} onClick={() => onChange([...response, token])} className={cn(chip, used.has(token.id) ? 'border-transparent bg-sunken text-transparent' : idle)}>{token.text}</button>)}
      </div>
    </div>
  )
}

function Matching({ question, response = {}, onChange, checked }) {
  const [active, setActive] = useState(null)
  const meanings = stableShuffle(question.pairs.map((pair) => pair.right), question.id)
  const answerOf = (left) => question.pairs.find((pair) => pair.left === left).right
  const pick = (meaning) => {
    const target = active ?? question.pairs.find((pair) => !response[pair.left])?.left
    if (!target) return
    onChange({ ...Object.fromEntries(Object.entries(response).filter(([, value]) => value !== meaning)), [target]: meaning })
    setActive(null)
  }
  return (
    <div>
      <ul className="grid grid-cols-1 gap-2.5">
        {question.pairs.map(({ left }) => (
          <li key={left} className="grid grid-cols-2 gap-2.5">
            <button type="button" lang="en" disabled={checked} aria-pressed={active === left} onClick={() => setActive(active === left ? null : left)} className={cn(choice, active === left ? selected : idle)}>{left}</button>
            <button type="button" disabled={checked || !response[left]} onClick={() => { const { [left]: _removed, ...rest } = response; onChange(rest); setActive(left) }}
              className={cn(choice, 'border-dashed', !response[left] ? 'border-line-strong text-muted' : checked ? (response[left] === answerOf(left) ? right : wrong) : selected)}>{response[left] ?? 'Chọn nghĩa'}</button>
          </li>
        ))}
      </ul>
      {!checked && <div role="group" aria-label="Các nghĩa" className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">{meanings.filter((meaning) => !Object.values(response).includes(meaning)).map((meaning) => <button key={meaning} type="button" onClick={() => pick(meaning)} className={cn(choice, idle, 'px-3.5 py-2')}>{meaning}</button>)}</div>}
    </div>
  )
}

/** Vẽ một câu hỏi theo dạng bài. Việc chấm điểm nằm ở @nuti/shared. */
export function Question({ question, ...props }) {
  const showsText = question.text && !['fill_blank', 'listening'].includes(question.type)
  const Body = question.type === 'matching' ? Matching : question.type === 'ordering' ? Ordering : question.type === 'fill_blank' ? Blank : question.options.length ? Options : Written
  return (
    <>
      <h2 className="text-lg font-semibold">{question.prompt}</h2>
      {question.type === 'listening' && <div className="my-6 flex items-center gap-4"><SpeakButton text={question.text} label="Nghe câu" className="size-16! rounded-full!" /><span className="text-[15px] text-muted">Bấm để nghe, nghe lại bao nhiêu lần cũng được</span></div>}
      {showsText && <p className="mt-2 text-xl leading-relaxed text-ink">{question.text.replace('___', '______')}</p>}
      <div className="mt-6"><Body question={question} {...props} /></div>
    </>
  )
}
