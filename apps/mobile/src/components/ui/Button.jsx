import { radius } from '@nuti/design-system'
import { ActivityIndicator, Pressable } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Text } from './Text.jsx'

const variants = {
  primary: { bg: 'primary', fg: 'onPrimary' }, secondary: { bg: 'surface', fg: 'ink', border: 'lineStrong' },
  soft: { bg: 'primarySoft', fg: 'primaryInk' }, inverse: { bg: '#FFFFFF', fg: '#1D4ED8' }, danger: { bg: 'dangerSoft', fg: 'dangerInk' },
}

export function Button({ title, icon: Icon, variant = 'primary', small, loading, disabled, style, ...props }) {
  const { colors } = useTheme()
  const { bg, fg, border } = variants[variant]
  const color = colors[fg] ?? fg
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled || loading) }} disabled={disabled || loading}
      android_ripple={{ color: 'rgba(100,116,139,0.25)' }}
      style={[{ minHeight: small ? 44 : 52, paddingHorizontal: small ? 14 : 20, borderRadius: radius.md, overflow: 'hidden', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors[bg] ?? bg, borderWidth: border ? 1 : 0, borderColor: colors[border], opacity: disabled ? 0.5 : 1 }, style]} {...props}>
      {loading ? <ActivityIndicator color={color} size="small" /> : Icon && <Icon size={18} color={color} />}
      <Text weight="semibold" color={color} numberOfLines={1}>{title}</Text>
    </Pressable>
  )
}

export function IconButton({ icon: Icon, label, active, color, soft, size = 20, style, ...props }) {
  const { colors } = useTheme()
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={4} android_ripple={{ color: 'rgba(100,116,139,0.25)', borderless: true, radius: 24 }}
      style={[{ width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: soft || active ? colors.primarySoft : 'transparent', opacity: props.disabled ? 0.4 : 1 }, style]} {...props}>
      <Icon size={size} color={color ?? (soft || active ? colors.primaryInk : colors.muted)} />
    </Pressable>
  )
}
