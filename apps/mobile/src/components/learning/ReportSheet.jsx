import { useNuti } from '@nuti/shared/react'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { Button, Row, Text, TextField } from '../ui/index.js'

/** Gửi bản dịch đúng cho quản trị viên. Chưa duyệt thì chưa ai thấy thay đổi. */
export function ReportSheet({ text, result, from, onClose }) {
  const { reports } = useNuti()
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { busy, run } = useAction()
  const [suggestion, setSuggestion] = useState(result)
  const [note, setNote] = useState('')
  const value = suggestion.trim()
  const submit = async () => {
    if ((await run(() => reports.send({ text, from, result, suggestion: value, note }), 'Đã gửi. Cảm ơn bạn đã góp ý!')).ok) onClose()
  }
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' }}>
        <View accessibilityViewIsModal style={{ maxHeight: '90%', backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 20, gap: 16 }}>
            <View style={{ gap: 4 }}><Text size="lg" weight="bold" color="ink" accessibilityRole="header">Báo dịch sai</Text><Text size="sm" color="muted">Quản trị viên sẽ đọc câu này và bản sửa của bạn. Khi được duyệt, mọi người sẽ thấy bản dịch mới.</Text></View>
            <View style={{ gap: 4 }}><Text size="sm" weight="medium" color="ink">Câu gốc</Text><Text numberOfLines={6}>{text}</Text></View>
            <TextField label="Bản dịch đúng" hint="Sửa lại bản dịch cho đúng" multiline maxLength={5000} value={suggestion} onChangeText={setSuggestion} />
            <TextField label="Ghi chú (không bắt buộc)" multiline maxLength={500} value={note} onChangeText={setNote} />
            <Row><Button title="Hủy" variant="secondary" onPress={onClose} style={{ flex: 1 }} /><Button title="Gửi" loading={busy} disabled={!value || value === result.trim()} onPress={submit} style={{ flex: 1 }} /></Row>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
