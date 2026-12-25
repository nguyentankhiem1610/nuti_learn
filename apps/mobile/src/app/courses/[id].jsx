import { useCourse } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { CircleCheck, CirclePlay } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { Button, Card, EmptyState, Progress, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'

export default function CourseScreen() {
  const { id } = useLocalSearchParams()
  const { query, course, chapters, progress, doneIds } = useCourse(id)
  const { colors } = useTheme()
  const router = useRouter()
  const target = progress.next ?? progress.lessons[0]
  return (
    <Screen footer={course && target && <Button title={!progress.next ? 'Ôn lại từ đầu' : progress.completed ? 'Học tiếp' : 'Bắt đầu học'} onPress={() => router.push(`/lesson/${target.id}`)} />}>
      <QueryBoundary query={query}>
        {() => !course ? <EmptyState title="Không tìm thấy khóa học" /> : (
          <>
            <View style={{ gap: 8 }}><Text size="2xl" weight="bold" color="ink">{course.title}</Text><Text>{course.description}</Text><Text size="sm" color="muted">{progress.completed}/{progress.total} bài đã học</Text><Progress value={progress.percent} label="Tiến độ khóa học" color={progress.percent === 100 ? 'accent' : 'primary'} /></View>
            {chapters.map((chapter) => <Section key={chapter.id} title={chapter.title}><Card padded={false}>{progress.lessons.filter((lesson) => lesson.chapterId === chapter.id).map((lesson) => {
              const done = doneIds.has(lesson.id)
              const Icon = done ? CircleCheck : CirclePlay
              return <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`${lesson.title}, ${done ? 'đã học' : 'chưa học'}`} android_ripple={{ color: colors.sunken }} onPress={() => router.push(`/lesson/${lesson.id}`)} style={{ padding: 16 }}><Row><Icon size={22} color={done ? colors.accentInk : colors.muted} /><Text weight="medium" color="ink" style={{ flex: 1 }}>{lesson.title}</Text><Text size="sm" color="muted">{lesson.minutes} phút</Text></Row></Pressable>
            })}</Card></Section>)}
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
