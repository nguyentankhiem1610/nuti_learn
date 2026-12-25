import { courseCover } from '@nuti/assets'
import { difficultyTone } from '@nuti/shared'
import { useCourses } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { Badge, Card, Chips, EmptyState, Progress, QueryBoundary, Row, Screen, Text } from '../../components/ui/index.js'

export default function CoursesScreen() {
  const courses = useCourses()
  const router = useRouter()
  const [category, setCategory] = useState('')
  const categories = [...new Set(courses.items.map(({ course }) => course.category))]
  const shown = courses.items.filter(({ course }) => !category || course.category === category)
  return (
    <Screen><QueryBoundary query={courses}>
      {() => (
        <><Chips value={category} onChange={setCategory} options={[{ value: '', label: 'Tất cả' }, ...categories.map((value) => ({ value, label: value }))]} />
          {shown.map(({ course, progress }) => (
            <Card key={course.id} padded={false} onPress={() => router.push(`/courses/${course.id}`)}><SvgXml xml={courseCover(course.cover)} width="100%" height={130} /><View style={{ padding: 16, gap: 8 }}><Row style={{ justifyContent: 'space-between' }}><Text size="sm" color="muted">{progress.total} bài, {progress.minutes} phút</Text><Badge tone={difficultyTone[course.level]}>{course.level}</Badge></Row><Text size="lg" weight="semibold" color="ink">{course.title}</Text><Text size="sm" numberOfLines={2}>{course.description}</Text>{progress.completed > 0 && <Progress value={progress.percent} label="Tiến độ" color={progress.percent === 100 ? 'accent' : 'primary'} />}</View></Card>
          ))}{!shown.length && <EmptyState title="Chưa có khóa học" />}</>
      )}
    </QueryBoundary></Screen>
  )
}
