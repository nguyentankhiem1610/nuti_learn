import { tabBar } from '@nuti/design-system'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Text } from './Text.jsx'

/** Khung màn hình. `title` dành cho các tab không có thanh tiêu đề, `footerTone` tô màu thanh dưới. */
export function Screen({ title, action, footer, footerTone, scroll = true, tab, children }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const bottom = insets.bottom + (tab ? tabBar.clearance : 24)
  const heading = title && (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 }}><Text size="2xl" weight="bold" color="ink" accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</Text>{action}</View>
  )
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: title ? insets.top : 0 }}>
      {scroll
        ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: footer ? 16 : bottom, gap: 20 }}>{heading}{children}</ScrollView>
        : <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16, gap: 14 }}>{heading}{children}</View>}
      {footer && <View style={{ padding: 16, paddingBottom: insets.bottom + (tab ? tabBar.clearance : 16), borderTopWidth: 2, borderTopColor: footerTone ? colors[footerTone] : colors.line, backgroundColor: colors[footerTone] ?? colors.surface }}>{footer}</View>}
    </KeyboardAvoidingView>
  )
}
