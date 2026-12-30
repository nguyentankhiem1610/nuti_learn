import { accentOptions, initials, sameRegion } from '@nuti/shared'
import { combine, useAuth, useNuti, useSettings, useStats } from '@nuti/shared/react'
import { useEffect, useState } from 'react'
import { AppState, Linking, Switch, View } from 'react-native'
import { Button, Card, Chips, Divider, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { confirm, notify } from '../../services/feedback.js'
import { cancelReminder, remindersAllowed, requestReminders, scheduleReminder } from '../../services/reminders.js'
import { findVoice, getAccent, saveAccent, speak } from '../../services/speech.js'

const times = ['07:00', '12:00', '18:00', '20:00', '21:30']
const asOptions = (values, label = String) => values.map((value) => ({ value, label: label(value) }))

function useReminderPermission() {
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    const refresh = () => remindersAllowed().then(setAllowed).catch(() => setAllowed(false))
    refresh()
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') refresh() })
    return () => subscription.remove()
  }, [])
  return [allowed, setAllowed]
}

function VoiceSection() {
  const [accent, setAccent] = useState(null)
  useEffect(() => { getAccent().then(setAccent) }, [])
  const change = async (value) => {
    setAccent(value)
    await saveAccent(value)
    const voice = await findVoice('en-US')
    if (voice && !sameRegion(voice, value)) notify('Máy chưa có giọng này nên Nuti dùng tạm giọng tiếng Anh khác.')
    speak('Practice makes perfect.')
  }
  return <Section title="Giọng đọc tiếng Anh"><Chips value={accent} onChange={change} options={accentOptions} /></Section>
}

export default function ProfileScreen() {
  const { user, auth } = useAuth()
  const { clearLearningData } = useNuti()
  const { settings, save, ...query } = useSettings()
  const { stats } = useStats()
  const { colors, preference, changeTheme } = useTheme()
  const { run } = useAction()
  const [allowed, setAllowed] = useReminderPermission()
  const reminding = settings.remindDaily && allowed

  const toggleReminder = (enabled) => run(async () => {
    if (enabled) {
      const granted = await requestReminders()
      setAllowed(granted)
      if (!granted) {
        notify('Hãy bật thông báo cho Nuti trong cài đặt máy.')
        await Linking.openSettings()
        return
      }
      await scheduleReminder(settings.remindTime)
    } else await cancelReminder()
    await save({ remindDaily: enabled })
  })
  const signOut = () => run(async () => { await cancelReminder().catch(() => {}); await auth.signOut() })
  const clear = () => confirm({ title: 'Xóa toàn bộ dữ liệu học?', message: 'Từ vựng, lịch sử và tiến độ sẽ mất vĩnh viễn.', label: 'Xóa vĩnh viễn', onConfirm: () => run(clearLearningData, 'Đã xóa dữ liệu học') })
  const numbers = [['Chuỗi ngày', stats.streak], ['Từ đã thuộc', stats.vocabulary.mastered], ['XP', stats.xp]]

  return (
    <Screen tab title="Hồ sơ">
      <Row><View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center' }}><Text size="xl" weight="bold" color="secondaryInk">{initials(user?.name)}</Text></View><View style={{ flex: 1 }}><Text size="lg" weight="semibold" color="ink">{user?.name}</Text><Text size="sm" color="muted">{user?.email}</Text></View></Row>
      <QueryBoundary query={combine(query)}>
        {() => (
          <>
            <Card><Row>{numbers.map(([label, value]) => <View key={label} style={{ flex: 1, alignItems: 'center' }}><Text size="xl" weight="bold" color="ink">{value}</Text><Text size="sm" color="muted">{label}</Text></View>)}</Row></Card>
            <Section title="Mục tiêu mỗi ngày"><Chips value={settings.dailyMinutes} onChange={(value) => run(() => save({ dailyMinutes: value }))} options={asOptions([...new Set([10, 20, 30, 45, 60, settings.dailyMinutes])].sort((a, b) => a - b), (value) => `${value} phút`)} /></Section>
            <Section title="Nhắc học">
              <Card style={{ gap: 14 }}>
                <Row><View style={{ flex: 1 }}><Text weight="medium" color="ink">Nhắc mỗi ngày</Text><Text size="sm" color="muted">Thông báo vào giờ bạn chọn</Text></View><Switch accessibilityLabel="Nhắc mỗi ngày" value={reminding} onValueChange={toggleReminder} trackColor={{ true: colors.primary, false: colors.lineStrong }} thumbColor="#FFFFFF" /></Row>
                {reminding && <><Divider /><Chips value={settings.remindTime} onChange={(value) => run(() => save({ remindTime: value }), `Sẽ nhắc lúc ${value}`)} options={asOptions([...new Set([...times, settings.remindTime])].sort())} /></>}
              </Card>
            </Section>
          </>
        )}
      </QueryBoundary>
      <VoiceSection />
      <Section title="Giao diện"><Chips value={preference} onChange={changeTheme} options={[{ value: 'system', label: 'Theo máy' }, { value: 'light', label: 'Sáng' }, { value: 'dark', label: 'Tối' }]} /></Section>
      <View style={{ gap: 10 }}><Button variant="secondary" title="Đăng xuất" onPress={signOut} /><Button variant="danger" title="Xóa dữ liệu học" onPress={clear} /></View>
    </Screen>
  )
}
