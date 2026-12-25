import { Tabs } from 'expo-router/js-tabs'
import { BookA, Bookmark, House, ScanText, UserRound } from 'lucide-react-native'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fontFamily } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'

const icon = (Icon) => ({ color }) => <Icon size={23} color={color} />

export default function TabsLayout() {
  const { colors } = useTheme()
  const { bottom } = useSafeAreaInsets()
  const scanIcon = () => <View style={{ width: 52, height: 52, borderRadius: 18, marginTop: -20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, elevation: 4 }}><ScanText size={24} color="#FFFFFF" /></View>
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primaryInk, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontFamily: fontFamily('medium'), fontSize: 12, lineHeight: 18 }, tabBarStyle: { height: 68 + bottom, paddingTop: 6, paddingBottom: bottom + 6, backgroundColor: colors.surface, borderTopColor: colors.line }, sceneStyle: { backgroundColor: colors.canvas }, tabBarHideOnKeyboard: true }}>
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', tabBarIcon: icon(House) }} />
      <Tabs.Screen name="dictionary" options={{ title: 'Từ điển', tabBarIcon: icon(BookA) }} />
      <Tabs.Screen name="scan" options={{ title: 'Quét chữ', tabBarIcon: scanIcon }} />
      <Tabs.Screen name="vocabulary" options={{ title: 'Từ vựng', tabBarIcon: icon(Bookmark) }} />
      <Tabs.Screen name="profile" options={{ title: 'Hồ sơ', tabBarIcon: icon(UserRound) }} />
    </Tabs>
  )
}
