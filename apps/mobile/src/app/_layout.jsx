import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular'
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium'
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold'
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold'
import { useFonts } from 'expo-font'
import { NutiProvider, useAuth } from '@nuti/shared/react'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationTheme } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { View } from 'react-native'
import { FloatingAssistant } from '../components/assistant/FloatingAssistant.jsx'
import { UpdateNotice } from '../components/UpdateNotice.jsx'
import { fontFamily } from '../components/ui/index.js'
import { ThemeProvider, useTheme } from '../contexts/ThemeContext.jsx'
import { useReminderSync } from '../hooks/useReminderSync.js'
import { nuti } from '../services/nuti.js'

SplashScreen.preventAutoHideAsync()

function ReminderSync() {
  useReminderSync()
  return null
}

function Navigator() {
  const { status, user } = useAuth()
  const { colors, dark } = useTheme()
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold })
  const ready = status !== 'loading' && (fontsLoaded || fontError)

  useEffect(() => { if (ready) SplashScreen.hideAsync() }, [ready])
  useEffect(() => { SystemUI.setBackgroundColorAsync(colors.canvas) }, [colors.canvas])
  if (!ready) return null

  const base = dark ? DarkTheme : DefaultTheme
  const theme = { ...base, colors: { ...base.colors, primary: colors.primary, background: colors.canvas, card: colors.surface, text: colors.ink, border: colors.line } }
  return (
    <NavigationTheme value={theme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {user && <ReminderSync key={user.id} />}
      <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: colors.canvas }, headerTitleStyle: { fontFamily: fontFamily('semibold'), fontSize: 18 }, headerTintColor: colors.ink, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user)}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Trang chủ' }} />
          <Stack.Screen name="translate" options={{ title: 'Dịch thuật' }} />
          <Stack.Screen name="word/[word]" options={{ title: '' }} />
          <Stack.Screen name="vocabulary-form" options={{ title: 'Từ vựng', presentation: 'modal' }} />
          <Stack.Screen name="flashcards" options={{ title: 'Flashcard' }} />
          <Stack.Screen name="courses/index" options={{ title: 'Khóa học' }} />
          <Stack.Screen name="courses/[id]" options={{ title: '' }} />
          <Stack.Screen name="lesson/[id]" options={{ title: '' }} />
          <Stack.Screen name="exercises/index" options={{ title: 'Bài tập' }} />
          <Stack.Screen name="exercises/[id]" options={{ title: '' }} />
          <Stack.Screen name="history" options={{ title: 'Lịch sử học' }} />
        </Stack.Protected>
      </Stack>
      <FloatingAssistant />
      <UpdateNotice />
      </View>
    </NavigationTheme>
  )
}

export default function RootLayout() {
  return <ThemeProvider><NutiProvider client={nuti}><Navigator /></NutiProvider></ThemeProvider>
}
