import { fontSize, radius } from '@nuti/design-system'
import { Eye, EyeOff, Search, X } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, ScrollView, TextInput, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { IconButton } from './Button.jsx'
import { fontFamily, Text } from './Text.jsx'

export function Input({ error, multiline, style, ...props }) {
  const { colors } = useTheme()
  const [focused, setFocused] = useState(false)
  return (
    <TextInput placeholderTextColor={colors.muted} selectionColor={colors.primary} multiline={multiline} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={[{ minHeight: multiline ? 96 : 52, borderWidth: focused ? 2 : 1, borderColor: error ? colors.danger : focused ? colors.primary : colors.lineStrong, borderRadius: radius.md, paddingHorizontal: focused ? 13 : 14, paddingVertical: 12, backgroundColor: colors.surface, color: colors.ink, fontFamily: fontFamily('regular'), fontSize: fontSize.md, textAlignVertical: multiline ? 'top' : 'center' }, style]} {...props} />
  )
}

export function TextField({ label, error, hint, secure, ...props }) {
  const [hidden, setHidden] = useState(true)
  return (
    <View style={{ gap: 6 }}>
      <Text size="sm" weight="medium" color="ink">{label}</Text>
      <View><Input accessibilityLabel={label} error={error} secureTextEntry={secure && hidden} style={secure && { paddingRight: 52 }} {...props} />
        {secure && <IconButton icon={hidden ? Eye : EyeOff} label={hidden ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'} onPress={() => setHidden(!hidden)} style={{ position: 'absolute', right: 4, top: 4 }} />}</View>
      {(error || hint) && <Text size="sm" color={error ? 'dangerInk' : 'muted'}>{error || hint}</Text>}
    </View>
  )
}

export function SearchField({ value, onChangeText, placeholder }) {
  const { colors } = useTheme()
  return (
    <View><Input value={value} onChangeText={onChangeText} placeholder={placeholder} accessibilityLabel={placeholder} returnKeyType="search" autoCapitalize="none" autoCorrect={false} style={{ paddingLeft: 46, paddingRight: 46 }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 15, top: 16 }}><Search size={20} color={colors.muted} /></View>
      {Boolean(value) && <IconButton icon={X} label="Xóa tìm kiếm" onPress={() => onChangeText('')} style={{ position: 'absolute', right: 4, top: 4 }} />}</View>
  )
}

export function Chips({ options, value, onChange }) {
  const { colors } = useTheme()
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
      {options.map((option) => {
        const active = option.value === value
        return <Pressable key={option.value} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onChange(option.value)} style={{ minHeight: 40, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.full, borderWidth: 1, borderColor: active ? colors.primary : colors.line, backgroundColor: active ? colors.primary : colors.surface }}><Text size="sm" weight="medium" color={active ? 'onPrimary' : 'body'}>{option.label}</Text></Pressable>
      })}
    </ScrollView>
  )
}
