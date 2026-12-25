import { useExercises } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { View } from 'react-native'
import { Card, EmptyState, IconTile, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { questionIcons } from '../../constants/questionIcons.js'

export default function ExercisesScreen() {
  const { query, sets, types } = useExercises()
  const router = useRouter()
  const open = (id) => router.push(`/exercises/${id}`)
  return (
    <Screen><QueryBoundary query={query}>
      {() => !sets.length ? <EmptyState mood="sleep" title="Chưa có bài tập nào" /> : (
        <><Section title="Luyện theo dạng bài"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{types.map((item) => <Card key={item.id} onPress={() => open(item.id)} style={{ flexBasis: '30%', flexGrow: 1, padding: 14, gap: 8 }}><IconTile icon={questionIcons[item.type]} /><Text size="sm" weight="semibold" color="ink">{item.label}</Text></Card>)}</View></Section>
          <Section title="Bộ bài tập">{sets.map((item) => <Card key={item.id} onPress={() => open(item.id)}><Row><View style={{ flex: 1, gap: 2 }}><Text weight="semibold" color="ink">{item.title}</Text><Text size="sm" color="muted">{item.skill}, {item.count} câu</Text></View>{item.best !== null && <View style={{ alignItems: 'flex-end' }}><Text weight="bold" color="ink">{item.best}%</Text><Text size="xs" color="muted">cao nhất</Text></View>}</Row></Card>)}</Section></>
      )}
    </QueryBoundary></Screen>
  )
}
