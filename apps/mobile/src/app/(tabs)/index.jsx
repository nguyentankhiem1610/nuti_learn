import { greeting } from '@nuti/shared'
import { useAuth, useCourse, useCourses, useStats } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { Flame, GraduationCap, History, Languages, Layers, SquareCheckBig, Zap } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { LearningPath } from '../../components/learning/LearningPath.jsx'
import { WeekChart } from '../../components/learning/WeekChart.jsx'
import { Button, Card, IconTile, Progress, QueryBoundary, Row, Screen, Section, Sticker, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'

const shortcuts = [
  { label: 'Dịch', icon: Languages, tone: 'primary', to: '/translate' }, { label: 'Khóa học', icon: GraduationCap, tone: 'secondary', to: '/courses' },
  { label: 'Bài tập', icon: SquareCheckBig, tone: 'accent', to: '/exercises' }, { label: 'Lịch sử', icon: History, tone: 'warning', to: '/history' },
]

/** Khóa đang học, hiện thành đường học ngay trên trang chính. */
function CurrentCourse({ course: { id }, progress }) {
  const { course, chapters, doneIds, progress: detail } = useCourse(id)
  const router = useRouter()
  if (!course) return null
  return (
    <View style={{ gap: 16 }}>
      <Pressable accessibilityRole="button" accessibilityHint="Mở khóa học" onPress={() => router.push(`/courses/${id}`)}>
        <Text size="xs" weight="bold" color="muted" style={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>Đang học, {progress.completed}/{progress.total} bài</Text>
        <Text size="xl" weight="bold" color="ink">{course.title}</Text>
      </Pressable>
      <LearningPath chapters={chapters} lessons={detail.lessons} doneIds={doneIds} />
    </View>
  )
}

export default function HomeScreen() {
  const { user } = useAuth()
  const { stats, ...query } = useStats()
  const { current } = useCourses()
  const { colors } = useTheme()
  const router = useRouter()
  const done = !stats.minutesLeft
  const pills = (
    <Row gap={12}>
      <Row gap={4}><Flame size={24} color={stats.streak ? colors.warning : colors.lineStrong} fill={stats.streak ? colors.warning : colors.lineStrong} /><Text weight="bold" color="warningInk" accessibilityLabel={`Chuỗi ${stats.streak} ngày`}>{stats.streak}</Text></Row>
      <Row gap={4}><Zap size={24} color={colors.secondary} fill={colors.secondary} /><Text weight="bold" color="secondaryInk" accessibilityLabel={`${stats.xp} XP`}>{stats.xp}</Text></Row>
    </Row>
  )
  return (
    <Screen tab title={`Chào ${user?.name.split(' ').at(-1)}!`} action={pills}>
      <QueryBoundary query={query}>
        {() => (
          <>
            <Card style={{ gap: 12 }}>
              <Row>
                <Sticker mood={done ? 'celebrate' : 'read'} size={84} />
                <View style={{ flex: 1, gap: 6 }}><Text size="sm" color="muted">{greeting()}</Text><Text size="md" weight="bold" color="ink">Mục tiêu hôm nay</Text><Progress value={stats.goalPercent} color="accent" label="Mục tiêu hôm nay" /><Text size="sm" weight="semibold" color="accentInk">{stats.todayMinutes} / {stats.goalMinutes} phút</Text></View>
              </Row>
              <Button icon={Layers} title={stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ đến hạn` : 'Mở flashcard'} onPress={() => router.push('/flashcards')} />
            </Card>
            <Row gap={8}>{shortcuts.map((item) => <Pressable key={item.to} accessibilityRole="button" onPress={() => router.push(item.to)} style={{ flex: 1, alignItems: 'center', gap: 6 }}><IconTile icon={item.icon} tone={item.tone} size={56} /><Text size="sm" weight="semibold" color="ink">{item.label}</Text></Pressable>)}</Row>
            {current && <CurrentCourse {...current} />}
            <Section title="7 ngày qua" action={<Text size="sm" color="muted">{stats.weekMinutes} phút</Text>}><Card><WeekChart data={stats.week} goal={stats.goalMinutes} /></Card></Section>
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
