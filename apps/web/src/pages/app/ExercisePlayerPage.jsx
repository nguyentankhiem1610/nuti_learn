import { acceptedAnswers, grade, hasResponse, isPassage, questionTypes, scoreMessage } from '@nuti/shared'
import { useExercises, useNuti } from '@nuti/shared/react'
import { ArrowLeft, Check, CircleCheck, CircleX, RotateCw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Question } from '../../components/learning/Question.jsx'
import { Button, Card, EmptyState, IconButton, Progress, QueryBoundary, Sticker } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { cn } from '../../utils/cn.js'

const answerText = (question) => question.type === 'matching' ? question.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(', ') : acceptedAnswers(question)[0]

function Summary({ questions, responses, lesson, onRetry }) {
  const correct = questions.filter((question) => grade(question, responses[question.id])).length
  const percent = Math.round((correct / questions.length) * 100)
  const tiles = [
    { label: 'Điểm XP', value: `+${correct * 10}`, color: 'border-warning bg-warning text-warning-ink' },
    { label: 'Chính xác', value: `${percent}%`, color: 'border-success bg-success text-accent-ink' },
    { label: 'Câu đúng', value: `${correct}/${questions.length}`, color: 'border-primary bg-primary text-primary-ink' },
  ]
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <section className="flex flex-col items-center text-center">
        <Sticker mood={percent >= 70 ? 'celebrate' : 'think'} className="size-44" animation="pop" />
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">{percent >= 70 ? 'Hoàn thành bài tập!' : 'Cố thêm chút nữa nhé!'}</h1><p className="mt-2 text-[17px]">{scoreMessage(percent)}</p>
        <dl className="mt-7 grid w-full max-w-lg grid-cols-3 gap-3">
          {tiles.map(({ label, value, color }) => (
            <div key={label} className={cn('flex flex-col rounded-card border-2 p-0.5', color)}>
              <dt className={cn('py-1.5 text-xs font-bold uppercase tracking-wide', color.includes('warning') ? 'text-[#4a2800]' : 'text-white')}>{label}</dt>
              <dd className="flex-1 rounded-[14px] bg-surface py-4 text-2xl font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{lesson
          ? <><Button size="lg" variant="secondary" icon={RotateCw} onClick={onRetry}>Làm lại</Button><Button size="lg" variant="success" icon={ArrowLeft} to={lesson}>Về bài học</Button></>
          : <><Button size="lg" variant="secondary" to="/app/exercises">Chọn bài khác</Button><Button size="lg" variant="success" icon={RotateCw} onClick={onRetry}>Làm lại</Button></>}</div>
      </section>
      <h2 className="mb-3 mt-12 text-xl font-bold">Xem lại từng câu</h2>
      <Card as="ol" className="divide-y divide-line">
        {questions.map((question) => {
          const ok = grade(question, responses[question.id])
          const Icon = ok ? CircleCheck : CircleX
          return <li key={question.id} className="flex gap-3 p-5"><Icon className={cn('mt-0.5 size-5 shrink-0', ok ? 'text-accent-ink' : 'text-danger-ink')} aria-label={ok ? 'Đúng' : 'Sai'} /><div><p className="font-medium text-ink">{question.type === 'listening' || isPassage(question) ? question.prompt : question.text || question.prompt}</p><p className="mt-1 text-[15px]">Đáp án: <strong className="text-ink">{answerText(question)}</strong></p><p className="mt-1 text-sm text-muted">{question.explanation}</p></div></li>
        })}
      </Card>
    </div>
  )
}

function Player({ exercise, questions, onRetry }) {
  const { study } = useNuti()
  const { busy, run } = useAction()
  const navigate = useNavigate()
  // Trang bài học gửi kèm địa chỉ của nó, để làm xong thì quay lại đúng bài.
  const lesson = useLocation().state?.lesson
  const [index, setIndex] = useState(0)
  const [responses, setResponses] = useState({})
  const [checked, setChecked] = useState(false)
  const [finished, setFinished] = useState(false)
  const startedAt = useRef(0)
  const nextButton = useRef(null)
  useEffect(() => { startedAt.current = Date.now() }, [])
  useEffect(() => { if (checked) nextButton.current?.focus() }, [checked])

  const question = questions[index]
  const response = responses[question.id]
  const correct = checked && grade(question, response)
  const ready = hasResponse(question, response)
  const next = async () => {
    if (index < questions.length - 1) {
      setIndex(index + 1)
      setChecked(false)
      return
    }
    if ((await run(() => study.finishExercise({ exercise, questions, responses, startedAt: startedAt.current }))).ok) setFinished(true)
  }
  if (finished) return <Summary questions={questions} responses={responses} lesson={lesson} onRetry={onRetry} />

  return (
    <form className="flex flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); if (ready && !checked) setChecked(true) }}
      onKeyDown={(event) => { if (event.key === 'Enter' && event.target.tagName === 'TEXTAREA' && !event.shiftKey) { event.preventDefault(); if (ready) setChecked(true) } }}>
      <h1 className="sr-only">{exercise.title}</h1>
      <div className="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 pt-5 sm:pt-8"><IconButton icon={X} label="Thoát bài tập" onClick={() => navigate(lesson ?? '/app/exercises')} /><Progress value={Math.round(((index + (checked ? 1 : 0)) / questions.length) * 100)} label="Tiến độ bài tập" tone="accent" className="flex-1" /><span className="tabular text-[15px] font-bold text-muted">{index + 1}/{questions.length}</span></div>
      <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-12">
        <p className="mb-2 text-sm font-bold uppercase tracking-wide text-secondary-ink">{questionTypes[question.type]}</p>
        <Question key={question.id} question={question} response={response} checked={checked} onChange={(value) => setResponses({ ...responses, [question.id]: value })} />
      </div>
      <div className={cn('sticky bottom-0 border-t-2', !checked ? 'border-line bg-surface' : correct ? 'border-transparent bg-accent-soft' : 'border-transparent bg-danger-soft')}>
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:flex-row sm:items-center sm:justify-between sm:py-7">
          <div aria-live="polite" className="min-w-0 flex-1">
            {checked && (
              <div className={cn('animate-enter flex gap-4 pr-20 sm:pr-0', correct ? 'text-accent-ink' : 'text-danger-ink')}>
                <span className="hidden size-16 shrink-0 items-center justify-center rounded-full bg-surface sm:flex">{correct ? <Check className="size-9" strokeWidth={4} aria-hidden /> : <X className="size-9" strokeWidth={4} aria-hidden />}</span>
                <div>
                  <p className="text-2xl font-extrabold">{correct ? 'Chính xác!' : 'Chưa đúng'}</p>
                  {!correct && <p className="mt-0.5 text-[15px]">Đáp án: <strong>{answerText(question)}</strong></p>}
                  {(question.optionNotes?.length || question.explanation) && <p className="mt-0.5 text-[15px] text-ink">{question.optionNotes?.length ? 'Xem vì sao đúng, sai ngay dưới từng phương án.' : question.explanation}</p>}
                </div>
              </div>
            )}
          </div>
          {checked ? <Button ref={nextButton} key="next" size="lg" variant={correct ? 'success' : 'danger'} loading={busy} onClick={next} className="w-full sm:w-auto sm:min-w-40">{index < questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}</Button> : <Button key="check" type="submit" size="lg" variant="success" disabled={!ready} className="w-full sm:w-auto sm:min-w-40">Kiểm tra</Button>}
        </div>
      </div>
    </form>
  )
}

export default function ExercisePlayerPage() {
  const { exerciseId } = useParams()
  const { query, find } = useExercises()
  const [attempt, setAttempt] = useState(0)
  const { exercise, questions } = find(exerciseId)
  usePageTitle(exercise?.title ?? 'Bài tập')
  return (
    <QueryBoundary query={query}>
      {() => exercise && questions.length ? <Player key={`${exerciseId}-${attempt}`} exercise={exercise} questions={questions} onRetry={() => setAttempt(attempt + 1)} />
        : <EmptyState title="Không tìm thấy bài tập" description="Bộ bài này có thể đã được gỡ hoặc chưa có câu hỏi."><Button to="/app/exercises">Về danh sách bài tập</Button></EmptyState>}
    </QueryBoundary>
  )
}
