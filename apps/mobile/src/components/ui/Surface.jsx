import { radius, tones } from '@nuti/design-system'
import { Pressable, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Text } from './Text.jsx'

export function Card({ onPress, style, padded = true, ...props }) {
  const { colors } = useTheme()
  const base = { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radius.lg, overflow: 'hidden', padding: padded ? 16 : 0 }
  if (!onPress) return <View style={[base, style]} {...props} />
  return <Pressable accessibilityRole="button" onPress={onPress} android_ripple={{ color: colors.sunken, foreground: true }} style={[base, style]} {...props} />
}

export function Badge({ tone = 'neutral', children }) {
  const { colors } = useTheme()
  return <View style={{ backgroundColor: colors[tones[tone].bg], borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}><Text size="xs" weight="semibold" color={tones[tone].fg}>{children}</Text></View>
}

export function IconTile({ icon: Icon, tone = 'primary', size = 42 }) {
  const { colors } = useTheme()
  return <View style={{ width: size, height: size, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors[tones[tone].bg] }}><Icon size={size * 0.48} color={colors[tones[tone].fg]} /></View>
}

export function Progress({ value, color = 'primary', track = 'sunken', label }) {
  const { colors } = useTheme()
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: value }} style={{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: colors[track] ?? track }}>
      <View style={{ height: '100%', borderRadius: 4, width: `${value}%`, backgroundColor: colors[color] ?? color }} />
    </View>
  )
}

export const Row = ({ gap = 12, style, ...props }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]} {...props} />

export function Section({ title, action, children }) {
  return <View style={{ gap: 12 }}><Row style={{ justifyContent: 'space-between' }}><Text size="lg" weight="semibold" color="ink" accessibilityRole="header">{title}</Text>{action}</Row>{children}</View>
}

export const Divider = () => {
  const { colors } = useTheme()
  return <View style={{ height: 1, backgroundColor: colors.line }} />
}
