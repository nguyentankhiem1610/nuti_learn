import * as Notifications from 'expo-notifications'

const CHANNEL = 'daily-reminder'
const ID = 'nuti-daily-reminder'

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
})

export const remindersAllowed = async () => (await Notifications.getPermissionsAsync()).granted

/** Android 13 trở lên cần có kênh thông báo trước khi hỏi quyền. */
export async function requestReminders() {
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Nhắc học mỗi ngày', importance: Notifications.AndroidImportance.DEFAULT })
  return (await Notifications.requestPermissionsAsync()).granted
}

export const cancelReminder = () => Notifications.cancelScheduledNotificationAsync(ID)

export async function scheduleReminder(time) {
  const [hour, minute] = time.split(':').map(Number)
  await cancelReminder()
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: 'Đến giờ học rồi!', body: 'Ôn vài thẻ để giữ chuỗi ngày học của bạn.', data: { url: '/flashcards' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  })
}
