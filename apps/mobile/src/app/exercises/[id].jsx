import { radius } from '@nuti/design-system'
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
  const tiles = [{ label: 'Điểm XP', value: `+${correct * 10}`, color: 'warning', ink: 'warningInk' }, { label: 'Chính xác', value: `${percent}%`, color: 'success', ink: 'accentInk' }, { label: 'Câu đúng', value: `${correct}/${questions.length}`, color: 'primary', ink: 'primaryInk' }]
  return (
    <Screen footer={<Row gap={10}><Button variant="secondary" title="Làm lại" onPress={onRetry} style={{ flex: 1 }} /><Button variant="success" title="Xong" onPress={() => router.back()} style={{ flex: 1 }} /></Row>}>
      <EmptyState mood={percent >= 70 ? 'celebrate' : 'think'} title={percent >= 70 ? 'Hoàn thành bài tập!' : 'Cố thêm chút nữa nhé!'} description={scoreMessage(percent)} />
      <Row gap={10}>{tiles.map(({ label, value, color, ink }) => (
        <View key={label} accessible accessibilityLabel={`${label} ${value}`} style={{ flex: 1, borderRadius: radius.lg, padding: 2, backgroundColor: colors[color] }}>
          <Text size="xs" weight="bold" align="center" color={color === 'warning' ? '#4A2800' : '#FFFFFF'} style={{ paddingVertical: 5, textTransform: 'uppercase' }}>{label}</Text>
          <View style={{ borderRadius: radius.lg - 2, backgroundColor: colors.surface, paddingVertical: 14 }}><Text size="xl" weight="bold" align="center" color={ink}>{value}</Text></View>
        </View>
      ))}</Row>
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
    <Screen footerTone={checked ? (correct ? 'accentSoft' : 'dangerSoft') : undefined} footer={(
      <View style={{ gap: 14 }}>
        {checked && <View accessibilityLiveRegion="polite" style={{ gap: 3, paddingRight: 72 }}><Row gap={8}>{correct ? <CircleCheck size={26} color={colors.accentInk} strokeWidth={2.6} /> : <CircleX size={26} color={colors.dangerInk} strokeWidth={2.6} />}<Text size="xl" weight="bold" color={correct ? 'accentInk' : 'dangerInk'}>{correct ? 'Chính xác!' : 'Chưa đúng'}</Text></Row>{!correct && <Text weight="semibold" color="dangerInk">Đáp án: {answerText(question)}</Text>}{Boolean(question.optionNotes?.length || question.explanation) && <Text color="ink">{question.optionNotes?.length ? 'Xem vì sao đúng, sai ngay dưới từng phương án.' : question.explanation}</Text>}</View>}
        {checked ? <Button variant={correct ? 'success' : 'wrong'} title={last ? 'Xem kết quả' : 'Câu tiếp theo'} loading={busy} onPress={next} /> : <Button variant="success" title="Kiểm tra" disabled={!hasResponse(question, response)} onPress={check} />}
      </View>
    )}>
      <Row><View style={{ flex: 1 }}><Progress color="accent" value={Math.round(((index + (checked ? 1 : 0)) / questions.length) * 100)} label="Tiến độ bài tập" /></View><Text weight="bold" color="muted">{index + 1}/{questions.length}</Text></Row>
      <Question key={question.id} question={question} response={response} checked={checked} onChange={(value) => setResponses({ ...responses, [question.id]: value })} />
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
