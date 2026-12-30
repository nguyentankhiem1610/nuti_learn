import { grade, isPassage, noteOf, orderingTokens, pictureOf, stableShuffle } from '@nuti/shared'
import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'
import { Input, SpeakButton, Sticker, Textarea } from '../ui/index.js'

const choice = 'press rounded-control border-2 px-4 py-3 text-left text-[17px] font-semibold'
const idle = 'border-line bg-surface text-ink [--edge:var(--nuti-line)] hover:bg-sunken disabled:hover:bg-surface'
const selected = 'border-primary-line bg-primary-soft text-primary-ink [--edge:var(--nuti-primary-line)]'
const right = 'border-accent bg-accent-soft text-accent-ink [--edge:var(--nuti-accent)]'
const wrong = 'border-danger bg-danger-soft text-danger-ink [--edge:var(--nuti-danger)]'

function Options({ question, response, onChange, checked }) {
  const group = useRef(null)
  const explained = checked && Boolean(question.optionNotes?.length)
  // Thanh kết quả che gần nửa màn hình điện thoại, nên đưa phần giải thích lên đầu trang.
  useEffect(() => { if (explained) group.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [explained])
  return (
    <div ref={group} role="group" aria-label="Các phương án" className="grid scroll-mt-4 grid-cols-1 gap-3">
      {question.options.map((option) => {
        const isAnswer = option === question.answer
        const isPicked = option === response
        const note = checked && noteOf(question, option)
        return (
          <button key={option} type="button" lang="en" disabled={checked} aria-pressed={isPicked} onClick={() => onChange(option)}
            className={cn(choice, 'flex items-center justify-between gap-3', checked && isAnswer ? right : checked && isPicked ? wrong : isPicked ? selected : idle)}>
            <span className="min-w-0">{option}{note && <span lang="vi" className="mt-1 block text-[15px] font-normal leading-relaxed text-ink">{note}</span>}</span>{checked && isAnswer && <Check className="size-5 shrink-0" aria-label="Đáp án đúng" />}{checked && isPicked && !isAnswer && <X className="size-5 shrink-0" aria-label="Bạn chọn sai" />}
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
  const chip = 'press rounded-control border-2 px-3.5 py-2 text-[17px] font-semibold'
  return (
    <div lang="en">
      <div className={cn('flex min-h-16 flex-wrap items-center gap-2 rounded-control border-2 border-dashed p-3', checked ? (grade(question, response) ? right : wrong) : 'border-line-strong')}>
        {response.length === 0 && <span lang="vi" className="px-1 text-[15px] text-muted">Bấm vào từng từ theo thứ tự</span>}
        {response.map((token) => <button key={token.id} type="button" disabled={checked} aria-label={`Bỏ từ ${token.text}`} onClick={() => onChange(response.filter((item) => item.id !== token.id))} className={cn(chip, 'border-line bg-surface text-ink [--edge:var(--nuti-line)]')}>{token.text}</button>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {tokens.map((token) => <button key={token.id} type="button" disabled={checked || used.has(token.id)} onClick={() => onChange([...response, token])} className={cn(chip, used.has(token.id) ? 'border-transparent bg-line text-transparent [--edge:transparent]' : idle)}>{token.text}</button>)}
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
              className={cn(choice, 'border-dashed', !response[left] ? 'border-line-strong text-muted [--edge:transparent]' : checked ? (response[left] === answerOf(left) ? right : wrong) : selected)}>{response[left] ?? 'Chọn nghĩa'}</button>
          </li>
        ))}
      </ul>
      {!checked && <div role="group" aria-label="Các nghĩa" className="mt-5 flex flex-wrap gap-2 border-t-2 border-line pt-5">{meanings.filter((meaning) => !Object.values(response).includes(meaning)).map((meaning) => <button key={meaning} type="button" onClick={() => pick(meaning)} className={cn(choice, idle, 'px-3.5 py-2')}>{meaning}</button>)}</div>}
    </div>
  )
}

/** Vẽ một câu hỏi theo dạng bài. Việc chấm điểm nằm ở @nuti/shared. */
export function Question({ question, ...props }) {
  const showsText = question.text && !['fill_blank', 'listening'].includes(question.type)
  const passage = isPassage(question)
  // Mất mạng hay ảnh lỗi thì quay về yêu cầu đầy đủ, có lời tả cảnh.
  const [imageFailed, setImageFailed] = useState(false)
  const picture = imageFailed ? null : pictureOf(question)
  const Body = question.type === 'matching' ? Matching : question.type === 'ordering' ? Ordering : question.type === 'fill_blank' ? Blank : question.options.length ? Options : Written
  return (
    <>
      <h2 className="text-2xl font-extrabold leading-snug sm:text-[28px]">{picture?.title ?? question.prompt}</h2>
      {picture && <img src={picture.src} alt={picture.alt} width={960} height={640} onError={() => setImageFailed(true)} className="mx-auto mt-6 h-auto w-full max-w-md rounded-card border-2 border-line" />}
      {question.type === 'listening' && <div className="my-6 flex items-center gap-4"><SpeakButton text={question.text} label="Nghe câu" className="press size-20! rounded-card! bg-primary! text-white! [--edge:var(--nuti-primary-edge)] [&_svg]:size-9" /><span className="text-[15px] text-muted">Bấm để nghe, nghe lại bao nhiêu lần cũng được</span></div>}
      {showsText && (
        <div className="mt-6 flex items-center gap-5">
          {!passage && <Sticker mood="hello" className="size-24 shrink-0 sm:size-28" />}
          <p className={cn('relative whitespace-pre-line rounded-card border-2 border-line bg-surface px-4 py-3 text-lg leading-relaxed text-ink', passage ? 'w-full' : 'sm:text-xl')}>
            {!passage && <span className="absolute -left-[8px] top-1/2 size-3 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-line bg-surface" aria-hidden />}
            {question.text.replace('___', '______')}
          </p>
        </div>
      )}
      <div className="mt-6"><Body question={question} {...props} /></div>
      {question.type === 'listening' && props.checked && <div className="mt-6 rounded-card border-2 border-line p-4"><p className="text-sm font-bold text-muted">Lời thoại</p><p lang="en" className="mt-1 whitespace-pre-line text-[17px] leading-relaxed text-ink">{question.text}</p></div>}
    </>
  )
}
