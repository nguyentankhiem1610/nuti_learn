import { useCollection, useCourse, useExercises, useNuti } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Lightbulb, SquareCheckBig, Volume2 } from 'lucide-react-native'
import { View } from 'react-native'
import { Button, Card, EmptyState, IconButton, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { haptics } from '../../services/feedback.js'
import { speak } from '../../services/speech.js'

export default function LessonScreen() {
  const { id } = useLocalSearchParams()
  const { study } = useNuti()
  const lesson = useCollection('lessons').items.find((item) => item.id === id)
  const { query, course, progress, doneIds } = useCourse(lesson?.courseId)
  const exercises = useExercises()
  const hasExercise = Boolean(lesson?.exerciseId) && exercises.find(lesson.exerciseId).questions.length > 0
  const { colors } = useTheme()
  const { busy, run } = useAction()
  const router = useRouter()
  const index = progress.lessons.findIndex((item) => item.id === id)
  const next = progress.lessons[index + 1]
  const done = doneIds.has(id)
  const goNext = () => (next ? router.replace(`/lesson/${next.id}`) : router.back())
  const complete = async () => {
    if (!done && !(await run(() => study.completeLesson(lesson), 'Hoàn thành bài học, +30 XP')).ok) return
    haptics.success()
    goNext()
  }
  return (
    <Screen footer={course && <Row gap={10}>{hasExercise && <Button variant="secondary" icon={SquareCheckBig} title="Bài tập" onPress={() => router.push(`/exercises/${lesson.exerciseId}`)} />}<Button variant="success" style={{ flex: 1 }} loading={busy} title={done ? (next ? 'Bài tiếp theo' : 'Xong') : 'Hoàn thành'} onPress={complete} /></Row>}>
      <QueryBoundary query={query}>
        {() => !course ? <EmptyState title="Không tìm thấy bài học" /> : (
          <>
            <View style={{ gap: 6 }}><Text size="sm" color="muted">{course.title}, bài {index + 1} trên {progress.total}</Text><Text size="2xl" weight="bold" color="ink">{lesson.title}</Text><Text size="md">{lesson.summary}</Text></View>
            {lesson.phrases.length > 0 && <Section title="Mẫu câu trọng tâm">{lesson.phrases.map((phrase) => <Card key={phrase.en}><Row><View style={{ flex: 1, gap: 3 }}><Text size="md" weight="medium" color="ink">{phrase.en}</Text><Text size="sm">{phrase.vi}</Text></View><IconButton soft icon={Volume2} label="Nghe mẫu câu" onPress={() => speak(phrase.en)} /></Row></Card>)}</Section>}
            {Boolean(lesson.tip) && <Row style={{ alignItems: 'flex-start', backgroundColor: colors.warningSoft, borderRadius: 14, padding: 16 }}><Lightbulb size={20} color={colors.warningInk} /><Text color="warningInk" style={{ flex: 1 }}>{lesson.tip}</Text></Row>}
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
