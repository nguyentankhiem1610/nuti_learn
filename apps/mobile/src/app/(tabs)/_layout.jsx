import { Tabs } from 'expo-router/js-tabs'
import { BookA, Bookmark, House, ScanText, UserRound } from 'lucide-react-native'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fontFamily } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'


export default function TabsLayout() {
  const { colors } = useTheme()
  const { bottom } = useSafeAreaInsets()
  const icon = (Icon, tint) => ({ focused }) => (
    <View style={{ width: 52, height: 38, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: focused ? colors.primaryLine : 'transparent', backgroundColor: focused ? colors.primarySoft : 'transparent' }}><Icon size={26} color={colors[tint]} strokeWidth={2.4} /></View>
  )
  const scanIcon = () => <View style={{ width: 58, height: 56, borderRadius: 20, marginTop: -22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderBottomWidth: 4, borderBottomColor: colors.primaryEdge }}><ScanText size={26} color="#FFFFFF" strokeWidth={2.4} /></View>
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primaryInk, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontFamily: fontFamily('semibold'), fontSize: 11, lineHeight: 16 }, tabBarIconStyle: { height: 40, width: 58 }, tabBarStyle: { height: 76 + bottom, paddingTop: 7, paddingBottom: bottom + 6, borderTopWidth: 2, elevation: 0, backgroundColor: colors.surface, borderTopColor: colors.line }, sceneStyle: { backgroundColor: colors.canvas }, tabBarHideOnKeyboard: true }}>
      <Tabs.Screen name="index" options={{ title: 'Học', tabBarIcon: icon(House, 'warning') }} />
      <Tabs.Screen name="dictionary" options={{ title: 'Từ điển', tabBarIcon: icon(BookA, 'accent') }} />
      <Tabs.Screen name="scan" options={{ title: 'Quét chữ', tabBarIcon: scanIcon }} />
      <Tabs.Screen name="vocabulary" options={{ title: 'Từ vựng', tabBarIcon: icon(Bookmark, 'danger') }} />
      <Tabs.Screen name="profile" options={{ title: 'Hồ sơ', tabBarIcon: icon(UserRound, 'secondary') }} />
    </Tabs>
  )
}
