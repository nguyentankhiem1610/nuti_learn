import { pathOffsets, radius, unitTones } from '@nuti/design-system'
import { useRouter } from 'expo-router'
import { BookOpen, Check, MessageCircle, Mic, Play, Star } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Raised, Row, Sticker, Text } from '../ui/index.js'

const icons = [BookOpen, Star, MessageCircle, Mic]
const moods = ['read', 'hello', 'think']

function Bubble({ children }) {
  const { colors } = useTheme()
  const [hop] = useState(() => new Animated.Value(0))
  useEffect(() => {
    let running
    let mounted = true
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || !mounted) return
      const step = (toValue) => Animated.timing(hop, { toValue, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true })
      running = Animated.loop(Animated.sequence([step(-6), step(0)]))
      running.start()
    })
    return () => { mounted = false; running?.stop() }
  }, [hop])
  return (
    <Animated.View pointerEvents="none" style={{ alignItems: 'center', marginBottom: 12, transform: [{ translateY: hop }] }}>
      <View style={{ borderWidth: 2, borderColor: colors.line, borderRadius: radius.sm, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 7 }}><Text size="sm" weight="bold" color="primaryInk" style={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>{children}</Text></View>
      <View style={{ position: 'absolute', bottom: -6, width: 12, height: 12, borderRightWidth: 2, borderBottomWidth: 2, borderColor: colors.line, backgroundColor: colors.surface, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  )
}

function Lesson({ lesson, index, done, active, started, tone }) {
  const { colors } = useTheme()
  const router = useRouter()
  const Icon = done ? Check : active ? Play : icons[index % icons.length]
  const color = done ? 'success' : active ? tone : null
  const iconColor = color ? '#FFFFFF' : colors.muted
  return (
    <View style={{ width: 170, alignItems: 'center', transform: [{ translateX: pathOffsets[index % pathOffsets.length] }] }}>
      {active && <Bubble>{started ? 'Học tiếp' : 'Bắt đầu'}</Bubble>}
      <View style={active && { borderWidth: 7, borderColor: colors.line, borderRadius: 60, padding: 6 }}>
        <Raised onPress={() => router.push(`/lesson/${lesson.id}`)} accessibilityLabel={`${lesson.title}, ${done ? 'đã học' : active ? 'bài tiếp theo' : 'chưa học'}`}
          radius={38} depth={7} edge={color ? colors[`${color}Edge`] : colors.lineStrong} style={{ width: 76, height: 66, alignItems: 'center', justifyContent: 'center', backgroundColor: color ? colors[color] : colors.line }}>
          <Icon size={32} color={iconColor} fill={done ? 'none' : iconColor} strokeWidth={done ? 4 : 2} />
        </Raised>
      </View>
      <Text weight="semibold" align="center" color={color ? 'ink' : 'muted'} style={{ marginTop: 6 }}>{lesson.title}</Text>
    </View>
  )
}

/** Đường học của một khóa: mỗi chương là một biểu ngữ, mỗi bài là một nút tròn. */
export function LearningPath({ chapters, lessons, doneIds }) {
  const { colors } = useTheme()
  const next = lessons.find((lesson) => !doneIds.has(lesson.id))
  return (
    <View style={{ gap: 28 }}>
      {chapters.map((chapter, chapterIndex) => {
        const tone = unitTones[chapterIndex % unitTones.length]
        const list = lessons.filter((lesson) => lesson.chapterId === chapter.id)
        const completed = list.filter((lesson) => doneIds.has(lesson.id)).length
        return (
          <View key={chapter.id} style={{ gap: 22 }}>
            <Row style={{ backgroundColor: colors[tone], borderRadius: radius.lg, borderBottomWidth: 4, borderBottomColor: colors[`${tone}Edge`], paddingHorizontal: 18, paddingVertical: 14 }}>
              <View style={{ flex: 1 }}><Text size="xs" weight="bold" color="rgba(255,255,255,0.88)" style={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>Chương {chapterIndex + 1}</Text><Text size="lg" weight="bold" color="#FFFFFF" accessibilityRole="header">{chapter.title}</Text></View>
              <View accessible accessibilityLabel={`Đã học ${completed} trên ${list.length} bài`} style={{ borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)', borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 4 }}><Text size="sm" weight="bold" color="#FFFFFF">{completed}/{list.length}</Text></View>
            </Row>
            <View style={{ alignItems: 'center', gap: 20 }}>
              {list.length > 1 && <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 10 }}><Sticker mood={completed === list.length ? 'celebrate' : moods[chapterIndex % moods.length]} size={88} /></View>}
              {list.map((lesson, index) => <Lesson key={lesson.id} lesson={lesson} index={index} tone={tone} done={doneIds.has(lesson.id)} active={lesson.id === next?.id} started={doneIds.size > 0} />)}
            </View>
          </View>
        )
      })}
    </View>
  )
}
