import { useEffect, useState } from 'react'
import { Modal, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../contexts/ThemeContext.jsx'
import { downloadUpdate, findUpdate, installUpdate } from '../services/updates.js'
import { Button, Progress, Row, Text } from './ui/index.js'

/** Hỏi một lần mỗi khi mở app. Bản chạy thử (npm run mobile) không hỏi. */
export function UpdateNotice() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [update, setUpdate] = useState(null)
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(null)
  const [failed, setFailed] = useState(false)
  const busy = progress !== null

  useEffect(() => {
    // Mất mạng thì bỏ qua, lần mở sau sẽ hỏi lại.
    if (!__DEV__) findUpdate().then(setUpdate).catch(() => {})
  }, [])

  if (!update) return null
  const close = () => { if (!busy) setUpdate(null) }
  const start = async () => {
    setFailed(false)
    try {
      let apk = file
      if (!apk) {
        setProgress(0)
        apk = await downloadUpdate(update, setProgress)
        setFile(apk)
      }
      setProgress(null)
      await installUpdate(apk)
    } catch {
      setProgress(null)
      setFile(null)
      setFailed(true)
    }
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={close}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' }}>
        <View accessibilityViewIsModal style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: insets.bottom + 20, gap: 16 }}>
          <View style={{ gap: 4 }}>
            <Text size="lg" weight="bold" color="ink" accessibilityRole="header">Đã có Nuti {update.version}</Text>
            <Text size="sm" color="muted">Tải khoảng {Math.ceil(update.size / 1e6)} MB. Tải xong, Android sẽ hỏi lại một lần, hãy bấm Cập nhật. Dữ liệu của bạn được giữ nguyên.</Text>
          </View>
          {busy && <View style={{ gap: 8 }}><Progress value={progress} label="Tiến độ tải bản cập nhật" /><Text size="sm" color="muted">Đang tải {progress}%</Text></View>}
          {failed && <Text size="sm" color="dangerInk" accessibilityLiveRegion="polite">Chưa cập nhật được. Hãy kiểm tra mạng rồi thử lại.</Text>}
          <Row>
            <Button title="Để sau" variant="secondary" disabled={busy} onPress={close} style={{ flex: 1 }} />
            <Button title={file ? 'Cài đặt' : 'Cập nhật'} loading={busy} onPress={start} style={{ flex: 1 }} />
          </Row>
        </View>
      </View>
    </Modal>
  )
}
