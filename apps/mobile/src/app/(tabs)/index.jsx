import { courseCover } from '@nuti/assets'
import { greeting } from '@nuti/shared'
import { useAuth, useCourses, useStats } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { ChevronRight, Flame, GraduationCap, History, Languages, Layers, SquareCheckBig } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { WeekChart } from '../../components/learning/WeekChart.jsx'
import { Button, Card, IconTile, Progress, QueryBoundary, Row, Screen, Section, Sticker, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'

const shortcuts = [
  { label: 'Dịch', icon: Languages, tone: 'primary', to: '/translate' }, { label: 'Khóa học', icon: GraduationCap, tone: 'secondary', to: '/courses' },
  { label: 'Bài tập', icon: SquareCheckBig, tone: 'accent', to: '/exercises' }, { label: 'Lịch sử', icon: History, tone: 'warning', to: '/history' },
]

export default function HomeScreen() {
  const { user } = useAuth()
  const { stats, ...query } = useStats()
  const { current } = useCourses()
  const { colors } = useTheme()
  const router = useRouter()
  const streak = <Row gap={6} style={{ backgroundColor: colors.warningSoft, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}><Flame size={18} color={colors.warning} fill={colors.warning} /><Text weight="bold" color="warningInk" accessibilityLabel={`Chuỗi ${stats.streak} ngày`}>{stats.streak}</Text></Row>
  return (
    <Screen tab title={`${greeting()}, ${user?.name.split(' ').at(-1)}!`} action={streak}>
      <QueryBoundary query={query}>
        {() => (
          <>
            <View style={{ backgroundColor: '#1D4ED8', borderRadius: 20, padding: 20, gap: 14, overflow: 'hidden' }}>
              <View style={{ paddingRight: 100, gap: 2 }}><Text color="#DBEAFE" weight="medium">Mục tiêu hôm nay</Text><Text size="3xl" weight="bold" color="#FFFFFF">{stats.todayMinutes}<Text size="lg" weight="semibold" color="#BFDBFE"> / {stats.goalMinutes} phút</Text></Text></View>
              <View style={{ position: 'absolute', right: 10, top: 6 }}><Sticker mood={stats.minutesLeft ? 'read' : 'celebrate'} size={96} /></View>
              <Progress value={stats.goalPercent} color="#4ADE80" track="rgba(255,255,255,0.22)" label="Mục tiêu hôm nay" />
              <Button variant="inverse" icon={Layers} title={stats.vocabulary.due ? `Ôn ${stats.vocabulary.due} thẻ đến hạn` : 'Mở flashcard'} onPress={() => router.push('/flashcards')} />
            </View>
            <Row gap={8}>{shortcuts.map((item) => <Pressable key={item.to} accessibilityRole="button" onPress={() => router.push(item.to)} style={{ flex: 1, alignItems: 'center', gap: 8, paddingVertical: 4 }}><IconTile icon={item.icon} tone={item.tone} size={54} /><Text size="sm" weight="medium" color="ink">{item.label}</Text></Pressable>)}</Row>
            {current && (
              <Section title="Tiếp tục học">
                <Card padded={false} onPress={() => router.push(`/lesson/${current.progress.next.id}`)}>
                  <SvgXml xml={courseCover(current.course.cover)} width="100%" height={110} />
                  <View style={{ padding: 16, gap: 10 }}><Row><View style={{ flex: 1 }}><Text weight="semibold" color="ink">{current.course.title}</Text><Text size="sm" color="muted">Bài {current.progress.next.position}: {current.progress.next.title}</Text></View><ChevronRight size={20} color={colors.muted} /></Row><Progress value={current.progress.percent} label="Tiến độ khóa học" /></View>
                </Card>
              </Section>
            )}
            <Section title="7 ngày qua" action={<Text size="sm" color="muted">{stats.weekMinutes} phút</Text>}><Card><WeekChart data={stats.week} goal={stats.goalMinutes} /></Card></Section>
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
