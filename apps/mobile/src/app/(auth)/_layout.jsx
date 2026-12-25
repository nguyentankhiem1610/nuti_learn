import { Stack } from 'expo-router'
import { useTheme } from '../../contexts/ThemeContext.jsx'

export default function AuthLayout() {
  const { colors } = useTheme()
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} />
}
