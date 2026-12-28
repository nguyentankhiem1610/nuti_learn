import { motion } from '@nuti/design-system'
import { partsOfSpeech } from '@nuti/shared'
import { Volume2 } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, PanResponder, Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { speak } from '../../services/speech.js'
import { IconButton, Text } from '../ui/index.js'

const SWIPE = 90

/** Chạm để lật. Khi đã lật, vuốt trái là "Lại", vuốt phải là "Tốt". */
export function FlipCard({ card, flipped, onFlip, onSwipe }) {
  const { colors } = useTheme()
  const [turn] = useState(() => new Animated.Value(0))
  const [drag] = useState(() => new Animated.Value(0))
  const latest = useRef({})
  useEffect(() => { latest.current = { flipped, onSwipe } })
  useEffect(() => {
    Animated.timing(turn, { toValue: flipped ? 1 : 0, duration: motion.flip, easing: Easing.bezier(...motion.easeOut), useNativeDriver: true }).start()
  }, [flipped, turn])

  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, { dx, dy }) => latest.current.flipped && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5,
    onPanResponderMove: (_event, { dx }) => drag.setValue(dx),
    onPanResponderRelease: (_event, { dx }) => {
      if (Math.abs(dx) > SWIPE) latest.current.onSwipe(dx > 0 ? 'good' : 'again')
      Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start()
    },
    onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
  }))
  const face = (range, background, edge) => [StyleSheet.absoluteFill, {
    alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28, borderRadius: 24, borderWidth: 2, borderBottomWidth: 6, borderColor: edge, backgroundColor: background, backfaceVisibility: 'hidden',
    transform: [{ perspective: 1200 }, { rotateY: turn.interpolate({ inputRange: [0, 1], outputRange: range }) }],
  }]
  return (
    <Animated.View {...pan.panHandlers} style={{ height: 340, transform: [{ translateX: drag }, { rotate: drag.interpolate({ inputRange: [-300, 300], outputRange: ['-10deg', '10deg'] }) }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={flipped ? card.meaning : `${card.word}, chạm để xem nghĩa`} onPress={onFlip} style={{ flex: 1 }}>
        <Animated.View style={face(['0deg', '180deg'], colors.surface, colors.line)} pointerEvents="none">
          {Boolean(card.pos) && <Text size="sm" color="muted">{partsOfSpeech[card.pos] ?? card.pos}</Text>}<Text size="3xl" weight="bold" color="ink" align="center">{card.word}</Text>{Boolean(card.ipa) && <Text size="lg" color="muted">{card.ipa}</Text>}<View style={{ height: 44 }} /><Text size="sm" color="muted">Chạm để lật thẻ</Text>
        </Animated.View>
        <Animated.View style={face(['180deg', '360deg'], colors.primary, colors.primaryEdge)} pointerEvents="none">
          <Text size="xl" weight="bold" color="#FFFFFF" align="center">{card.meaning}</Text>{Boolean(card.example) && <Text color="#FFFFFF" align="center">{card.example}</Text>}{Boolean(card.exampleVi) && <Text size="sm" color="rgba(255,255,255,0.85)" align="center">{card.exampleVi}</Text>}
        </Animated.View>
      </Pressable>
      <View style={{ position: 'absolute', top: 12, right: 12 }}><IconButton icon={Volume2} label={`Nghe ${card.word}`} color={flipped ? '#FFFFFF' : colors.primaryInk} onPress={() => speak(card.word)} /></View>
    </Animated.View>
  )
}
