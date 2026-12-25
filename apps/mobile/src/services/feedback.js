import * as Haptics from 'expo-haptics'
import { Alert, Platform, ToastAndroid } from 'react-native'

export function notify(message) {
  if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.SHORT)
  else Alert.alert('Nuti', message)
}

const quiet = (promise) => promise.catch(() => {})
export const haptics = {
  tap: () => quiet(Haptics.selectionAsync()),
  success: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}

export const confirm = ({ title, message, label = 'Xóa', onConfirm }) =>
  Alert.alert(title, message, [{ text: 'Hủy', style: 'cancel' }, { text: label, style: 'destructive', onPress: onConfirm }])
