import { radius } from '@nuti/design-system'
import { ActivityIndicator, Pressable } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Raised } from './Raised.jsx'
import { Text } from './Text.jsx'

const variants = {
  primary: { bg: 'primary', fg: 'onPrimary', edge: 'primaryEdge' }, success: { bg: 'success', fg: 'onPrimary', edge: 'successEdge' },
  secondary: { bg: 'surface', fg: 'primaryInk', border: 'line', edge: 'line' }, soft: { bg: 'primarySoft', fg: 'primaryInk', edge: 'primaryLine' },
  danger: { bg: 'dangerSoft', fg: 'dangerInk', border: 'dangerSoft', edge: 'danger' }, wrong: { bg: 'danger', fg: 'onPrimary', edge: 'dangerEdge' },
}

export function Button({ title, icon: Icon, variant = 'primary', small, loading, disabled, style, ...props }) {
  const { colors } = useTheme()
  const { bg, fg, border, edge } = disabled ? { bg: 'line', fg: 'muted', edge: 'lineStrong' } : variants[variant]
  const color = colors[fg]
  return (
    <Raised accessibilityState={{ disabled: Boolean(disabled || loading) }} disabled={disabled || loading} radius={radius.md} edge={colors[edge]}
      style={[{ minHeight: small ? 40 : 48, paddingHorizontal: small ? 14 : 20, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors[bg], borderWidth: border ? 2 : 0, borderColor: colors[border] }, style]} {...props}>
      {loading ? <ActivityIndicator color={color} size="small" /> : Icon && <Icon size={20} color={color} strokeWidth={2.5} />}
      <Text size={small ? 'sm' : 'base'} weight="bold" color={color} numberOfLines={1} adjustsFontSizeToFit style={{ flexShrink: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}>{title}</Text>
    </Raised>
  )
}

export function IconButton({ icon: Icon, label, active, color, soft, size = 22, style, ...props }) {
  const { colors } = useTheme()
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={4} android_ripple={{ color: 'rgba(100,116,139,0.25)', borderless: true, radius: 24 }}
      style={[{ width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: soft || active ? colors.primarySoft : 'transparent', opacity: props.disabled ? 0.4 : 1 }, style]} {...props}>
      <Icon size={size} color={color ?? (soft || active ? colors.primaryInk : colors.muted)} strokeWidth={2.4} />
    </Pressable>
  )
}
