import { acceptedAnswers, grade, hasResponse, questionTypes, scoreMessage } from '@nuti/shared'
import { useExercises, useNuti } from '@nuti/shared/react'
import { CircleCheck, CircleX, RotateCw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Question } from '../../components/learning/Question.jsx'
import { Button, Card, EmptyState, IconButton, Progress, QueryBoundary, Sticker } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { cn } from '../../utils/cn.js'

const answerText = (question) => question.type === 'matching' ? question.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(', ') : acceptedAnswers(question)[0]

function Summary({ questions, responses, onRetry }) {
  const correct = questions.filter((question) => grade(question, responses[question.id])).length
  const percent = Math.round((correct / questions.length) * 100)
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="flex flex-col items-center p-8 text-center">
        <Sticker mood={percent >= 70 ? 'celebrate' : 'think'} className="size-36" animation="pop" />
        <h1 className="mt-4 text-5xl font-bold tracking-tight">{correct}/{questions.length}</h1><p className="mt-2 text-[17px]">{scoreMessage(percent)}</p><p className="mt-1 text-[15px] text-muted">Bạn nhận được {correct * 10} XP</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2"><Button variant="secondary" to="/app/exercises">Chọn bài khác</Button><Button icon={RotateCw} onClick={onRetry}>Làm lại</Button></div>
      </Card>
      <h2 className="mb-3 mt-8 text-lg font-semibold">Xem lại từng câu</h2>
      <Card as="ol" className="divide-y divide-line">
        {questions.map((question) => {
          const ok = grade(question, responses[question.id])
          const Icon = ok ? CircleCheck : CircleX
          return <li key={question.id} className="flex gap-3 p-5"><Icon className={cn('mt-0.5 size-5 shrink-0', ok ? 'text-accent-ink' : 'text-danger-ink')} aria-label={ok ? 'Đúng' : 'Sai'} /><div><p className="font-medium text-ink">{question.type === 'listening' ? question.prompt : question.text || question.prompt}</p><p className="mt-1 text-[15px]">Đáp án: <strong className="text-ink">{answerText(question)}</strong></p><p className="mt-1 text-sm text-muted">{question.explanation}</p></div></li>
        })}
      </Card>
    </div>
  )
}

function Player({ exercise, questions, onRetry }) {
  const { study } = useNuti()
  const { busy, run } = useAction()
  const navigate = useNavigate()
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
  if (finished) return <Summary questions={questions} responses={responses} onRetry={onRetry} />

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">{exercise.title}</h1>
      <div className="mb-5 flex items-center gap-4"><IconButton icon={X} label="Thoát bài tập" onClick={() => navigate('/app/exercises')} /><Progress value={Math.round(((index + (checked ? 1 : 0)) / questions.length) * 100)} label="Tiến độ bài tập" className="flex-1" /><span className="tabular text-sm font-semibold text-ink">{index + 1}/{questions.length}</span></div>
      <form onSubmit={(event) => { event.preventDefault(); if (ready && !checked) setChecked(true) }}
        onKeyDown={(event) => { if (event.key === 'Enter' && event.target.tagName === 'TEXTAREA' && !event.shiftKey) { event.preventDefault(); if (ready) setChecked(true) } }}>
        <Card className="p-6 sm:p-8">
          <p className="mb-2 text-sm text-muted">{questionTypes[question.type]}</p>
          <Question key={question.id} question={question} response={response} checked={checked} onChange={(value) => setResponses({ ...responses, [question.id]: value })} />
        </Card>
        <div aria-live="polite">
          {checked && (
            <div className={cn('animate-enter mt-4 rounded-card p-5', correct ? 'bg-accent-soft text-accent-ink' : 'bg-danger-soft text-danger-ink')}>
              <p className="flex items-center gap-2 text-lg font-semibold">{correct ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}{correct ? 'Chính xác!' : 'Chưa đúng'}</p>
              {!correct && <p className="mt-1.5 text-[15px]">Đáp án: <strong>{answerText(question)}</strong></p>}
              {question.explanation && <p className="mt-1.5 text-[15px] text-ink">{question.explanation}</p>}
            </div>
          )}
        </div>
        <div className="mt-5 flex justify-end">
          {checked ? <Button ref={nextButton} key="next" size="lg" loading={busy} onClick={next}>{index < questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}</Button> : <Button key="check" type="submit" size="lg" disabled={!ready}>Kiểm tra</Button>}
        </div>
      </form>
    </div>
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
