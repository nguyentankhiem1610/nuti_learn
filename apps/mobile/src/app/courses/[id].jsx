import { useCourse } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { View } from 'react-native'
import { LearningPath } from '../../components/learning/LearningPath.jsx'
import { Button, EmptyState, Progress, QueryBoundary, Screen, Text } from '../../components/ui/index.js'

export default function CourseScreen() {
  const { id } = useLocalSearchParams()
  const { query, course, chapters, progress, doneIds } = useCourse(id)
  const router = useRouter()
  const target = progress.next ?? progress.lessons[0]
  return (
    <Screen footer={course && target && <Button variant="success" title={!progress.next ? 'Ôn lại từ đầu' : progress.completed ? 'Học tiếp' : 'Bắt đầu học'} onPress={() => router.push(`/lesson/${target.id}`)} />}>
      <QueryBoundary query={query}>
        {() => !course ? <EmptyState title="Không tìm thấy khóa học" /> : (
          <>
            <View style={{ gap: 8 }}><Text size="2xl" weight="bold" color="ink">{course.title}</Text><Text>{course.description}</Text><Text size="sm" color="muted">{progress.completed}/{progress.total} bài đã học</Text><Progress value={progress.percent} label="Tiến độ khóa học" color={progress.percent === 100 ? 'accent' : 'primary'} /></View>
            <LearningPath chapters={chapters} lessons={progress.lessons} doneIds={doneIds} />
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
