import { useAuth, useSettings } from '@nuti/shared/react'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect } from 'react'
import { cancelReminder, remindersAllowed, scheduleReminder } from '../services/reminders.js'

/** Giữ lịch nhắc khớp với cài đặt và mở đúng màn hình khi chạm thông báo. */
export function useReminderSync() {
  const { user } = useAuth()
  const { settings, loading, error } = useSettings()
  const router = useRouter()
  const response = Notifications.useLastNotificationResponse()
  const url = response?.notification.request.content.data?.url

  useEffect(() => {
    if (loading || error) return
    const sync = async () => {
      if (settings.remindDaily && (await remindersAllowed())) await scheduleReminder(settings.remindTime)
      else await cancelReminder()
    }
    sync().catch(() => {})
  }, [loading, error, settings.remindDaily, settings.remindTime, user?.id])

  useEffect(() => {
    if (url === '/flashcards') {
      router.push(url)
      Notifications.clearLastNotificationResponse()
    }
  }, [url, router])
}
