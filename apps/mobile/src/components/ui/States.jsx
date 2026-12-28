import { animations, mascot } from '@nuti/assets'
import { RotateCw } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Button } from './Button.jsx'
import { Text } from './Text.jsx'

const range = (frames) => ({ inputRange: frames.map(([at]) => at), outputRange: frames.map(([, value]) => value) })

/** `animation` là tên chuyển động trong @nuti/assets. Đứng yên khi máy bật giảm chuyển động. */
export function Sticker({ mood, size = 120, animation }) {
  const [progress] = useState(() => new Animated.Value(1))
  const motion = animations[animation]
  useEffect(() => {
    if (!motion) return
    let active = true
    let running
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!active || reduced) return
      progress.setValue(0)
      const timing = Animated.timing(progress, { toValue: 1, duration: motion.duration, easing: motion.loop ? Easing.linear : Easing.out(Easing.quad), useNativeDriver: true })
      running = motion.loop ? Animated.loop(timing) : timing
      running.start()
    })
    return () => { active = false; running?.stop() }
  }, [motion, progress])
  const transform = motion ? [
    ...(motion.scale ? [{ scale: progress.interpolate(range(motion.scale)) }] : []),
    ...(motion.translateY ? [{ translateY: progress.interpolate(range(motion.translateY)) }] : []),
  ] : []
  return <Animated.View style={{ transform }}><SvgXml xml={mascot(mood)} width={size} height={size} accessible={false} /></Animated.View>
}

export function EmptyState({ mood = 'think', title, description, children }) {
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 32, paddingHorizontal: 16 }}>
      <Sticker mood={mood} animation="pop" /><Text size="xl" weight="bold" color="ink" align="center">{title}</Text>
      {description && <Text color="muted" align="center">{description}</Text>}{children && <View style={{ alignSelf: 'stretch', marginTop: 12, gap: 10 }}>{children}</View>}
    </View>
  )
}

export function QueryBoundary({ query, children }) {
  const { colors } = useTheme()
  if (query.error) return <EmptyState mood="sleep" title="Chưa tải được dữ liệu" description={query.error.message}><Button title="Thử lại" icon={RotateCw} onPress={query.retry} /></EmptyState>
  if (query.loading) return <View style={{ paddingVertical: 64 }} accessibilityLabel="Đang tải"><ActivityIndicator size="large" color={colors.primary} /></View>
  return children()
}
