import { activityLabels, formatTime, relativeDay } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { BookOpen, Layers, SquareCheckBig } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Card, Chips, EmptyState, IconTile, QueryBoundary, Row, Screen, Text } from '../components/ui/index.js'

const icons = { flashcards: [Layers, 'secondary'], lesson: [BookOpen, 'primary'], exercise: [SquareCheckBig, 'accent'] }

export default function HistoryScreen() {
  const activities = useCollection('activities')
  const insets = useSafeAreaInsets()
  const [type, setType] = useState('')
  const items = activities.items.filter((item) => !type || item.type === type).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <Screen scroll={false}>
      <Chips value={type} onChange={setType} options={[{ value: '', label: 'Tất cả' }, ...Object.entries(activityLabels).map(([value, label]) => ({ value, label }))]} />
      <QueryBoundary query={combine(activities)}>
        {() => <FlatList data={items} keyExtractor={(item) => item.id} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: insets.bottom + 24 }} ListEmptyComponent={<EmptyState mood="read" title="Chưa có hoạt động" description="Hoạt động học của bạn sẽ được ghi lại tại đây." />}
          renderItem={({ item }) => { const [icon, tone] = icons[item.type] ?? icons.lesson; return <Card><Row><IconTile icon={icon} tone={tone} /><View style={{ flex: 1 }}><Text weight="medium" color="ink" numberOfLines={1}>{item.title}</Text><Text size="sm" color="muted">{relativeDay(item.createdAt)} lúc {formatTime(item.createdAt)}</Text></View><View style={{ alignItems: 'flex-end' }}><Text size="sm" weight="semibold" color="ink">{item.minutes} phút</Text><Text size="sm" color="muted">+{item.xp} XP</Text></View></Row></Card> }} />}
      </QueryBoundary>
    </Screen>
  )
}
