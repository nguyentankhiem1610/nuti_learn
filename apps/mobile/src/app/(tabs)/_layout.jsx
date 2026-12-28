import { Tabs } from 'expo-router/js-tabs'
import { BookA, Bookmark, House, ScanText, UserRound } from 'lucide-react-native'
import { TabBar } from '../../components/navigation/TabBar.jsx'
import { useTheme } from '../../contexts/ThemeContext.jsx'

/** Bấm Back ở tab khác thì về Học. expo-router chỉ đọc tab gốc ở đây, không đọc prop của <Tabs>. */
export const unstable_settings = { anchor: 'index' }

export default function TabsLayout() {
  const { colors } = useTheme()
  const icon = (Icon, tint, fill) => ({ size }) => <Icon size={size} color={colors[tint]} fill={fill ? colors[fill] : 'none'} strokeWidth={2.4} />
  return (
    <Tabs backBehavior="initialRoute" tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas } }}>
      <Tabs.Screen name="dictionary" options={{ title: 'Từ điển', tabBarIcon: icon(BookA, 'accent', 'accentSoft') }} />
      <Tabs.Screen name="vocabulary" options={{ title: 'Từ vựng', tabBarIcon: icon(Bookmark, 'danger', 'dangerSoft') }} />
      <Tabs.Screen name="index" options={{ title: 'Học', tabBarIcon: icon(House, 'warning', 'warningSoft') }} />
      <Tabs.Screen name="scan" options={{ title: 'Quét chữ', tabBarIcon: icon(ScanText, 'primary') }} />
      <Tabs.Screen name="profile" options={{ title: 'Hồ sơ', tabBarIcon: icon(UserRound, 'secondary', 'secondarySoft') }} />
    </Tabs>
  )
}
