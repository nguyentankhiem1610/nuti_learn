import { acceptedAnswers, grade, hasResponse, scoreMessage } from '@nuti/shared'
import { useExercises, useNuti } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { CircleCheck, CircleX } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { Keyboard, View } from 'react-native'
import { Question } from '../../components/learning/Question.jsx'
import { Button, Card, EmptyState, Progress, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { haptics } from '../../services/feedback.js'

const answerText = (question) => question.type === 'matching' ? question.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(', ') : acceptedAnswers(question)[0]

function Summary({ questions, responses, onRetry }) {
  const { colors } = useTheme()
  const router = useRouter()
  const correct = questions.filter((question) => grade(question, responses[question.id])).length
  const percent = Math.round((correct / questions.length) * 100)
  return (
    <Screen footer={<Row gap={10}><Button variant="secondary" title="Làm lại" onPress={onRetry} style={{ flex: 1 }} /><Button title="Xong" onPress={() => router.back()} style={{ flex: 1 }} /></Row>}>
      <EmptyState mood={percent >= 70 ? 'celebrate' : 'think'} title={`${correct}/${questions.length} câu đúng`} description={`${scoreMessage(percent)} Bạn nhận được ${correct * 10} XP.`} />
      <Section title="Xem lại">{questions.map((question) => {
        const ok = grade(question, responses[question.id])
        const Icon = ok ? CircleCheck : CircleX
        return <Card key={question.id}><Row style={{ alignItems: 'flex-start' }}><Icon size={20} color={ok ? colors.accentInk : colors.dangerInk} accessibilityLabel={ok ? 'Đúng' : 'Sai'} /><View style={{ flex: 1, gap: 3 }}><Text weight="medium" color="ink">{answerText(question)}</Text><Text size="sm">{question.explanation}</Text></View></Row></Card>
      })}</Section>
    </Screen>
  )
}

function Player({ exercise, questions, onRetry }) {
  const { study } = useNuti()
  const { colors } = useTheme()
  const { busy, run } = useAction()
  const [index, setIndex] = useState(0)
  const [responses, setResponses] = useState({})
  const [checked, setChecked] = useState(false)
  const [finished, setFinished] = useState(false)
  const startedAt = useRef(0)
  useEffect(() => { startedAt.current = Date.now() }, [])
  const question = questions[index]
  const response = responses[question.id]
  const correct = checked && grade(question, response)
  const last = index === questions.length - 1

  const check = () => { Keyboard.dismiss(); setChecked(true); if (grade(question, response)) haptics.success(); else haptics.error() }
  const next = async () => {
    if (!last) { setIndex(index + 1); setChecked(false); return }
    if ((await run(() => study.finishExercise({ exercise, questions, responses, startedAt: startedAt.current }))).ok) setFinished(true)
  }
  if (finished) return <Summary questions={questions} responses={responses} onRetry={onRetry} />
  return (
    <Screen footer={checked ? <Button title={last ? 'Xem kết quả' : 'Câu tiếp theo'} loading={busy} onPress={next} /> : <Button title="Kiểm tra" disabled={!hasResponse(question, response)} onPress={check} />}>
      <Row><View style={{ flex: 1 }}><Progress value={Math.round(((index + (checked ? 1 : 0)) / questions.length) * 100)} label="Tiến độ bài tập" /></View><Text weight="semibold" color="ink">{index + 1}/{questions.length}</Text></Row>
      <Question key={question.id} question={question} response={response} checked={checked} onChange={(value) => setResponses({ ...responses, [question.id]: value })} />
      {checked && <View accessibilityLiveRegion="polite" style={{ gap: 4, padding: 16, borderRadius: 16, backgroundColor: colors[correct ? 'accentSoft' : 'dangerSoft'] }}><Text size="lg" weight="semibold" color={correct ? 'accentInk' : 'dangerInk'}>{correct ? 'Chính xác!' : 'Chưa đúng'}</Text>{!correct && <Text color="dangerInk">Đáp án: {answerText(question)}</Text>}{Boolean(question.explanation) && <Text color="ink">{question.explanation}</Text>}</View>}
    </Screen>
  )
}

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams()
  const { query, find } = useExercises()
  const [attempt, setAttempt] = useState(0)
  const { exercise, questions } = find(id)
  return <QueryBoundary query={query}>{() => exercise && questions.length ? <Player key={attempt} exercise={exercise} questions={questions} onRetry={() => setAttempt(attempt + 1)} /> : <Screen><EmptyState title="Không tìm thấy bài tập" /></Screen>}</QueryBoundary>
}
