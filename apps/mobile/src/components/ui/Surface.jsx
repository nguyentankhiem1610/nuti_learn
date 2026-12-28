import { radius, tones } from '@nuti/design-system'
import { View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Raised } from './Raised.jsx'
import { Text } from './Text.jsx'

export function Card({ onPress, style, padded = true, ...props }) {
  const { colors } = useTheme()
  const base = { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 2, borderRadius: radius.lg, overflow: 'hidden', padding: padded ? 16 : 0 }
  if (!onPress) return <View style={[base, style]} {...props} />
  return <Raised onPress={onPress} radius={radius.lg} edge={colors.line} style={[base, style]} {...props} />
}

export function Badge({ tone = 'neutral', children }) {
  const { colors } = useTheme()
  return <View style={{ backgroundColor: colors[tones[tone].bg], borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}><Text size="xs" weight="bold" color={tones[tone].fg}>{children}</Text></View>
}

export function IconTile({ icon: Icon, tone = 'primary', size = 42 }) {
  const { colors } = useTheme()
  return <View style={{ width: size, height: size, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors[tones[tone].bg] }}><Icon size={size * 0.48} color={colors[tones[tone].fg]} strokeWidth={2.4} /></View>
}

export function Progress({ value, color = 'primary', track = 'line', label }) {
  const { colors } = useTheme()
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: value }} style={{ height: 16, borderRadius: 8, overflow: 'hidden', backgroundColor: colors[track] ?? track }}>
      <View style={{ height: '100%', borderRadius: 8, width: `${value}%`, backgroundColor: colors[color] ?? color }}>
        {value > 6 && <View style={{ height: 4, borderRadius: 2, marginTop: 3, marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.35)' }} />}
      </View>
    </View>
  )
}

export const Row = ({ gap = 12, style, ...props }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]} {...props} />

export function Section({ title, action, children }) {
  return <View style={{ gap: 12 }}><Row style={{ justifyContent: 'space-between' }}><Text size="lg" weight="bold" color="ink" accessibilityRole="header">{title}</Text>{action}</Row>{children}</View>
}

export const Divider = () => {
  const { colors } = useTheme()
  return <View style={{ height: 2, backgroundColor: colors.line }} />
}
