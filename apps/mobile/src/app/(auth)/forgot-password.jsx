import { forgotSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { Button, Screen, Text, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { useZodForm } from '../../hooks/useZodForm.js'

export default function ForgotPasswordScreen() {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const router = useRouter()
  const form = useZodForm(forgotSchema, { email: '' })
  const submit = async ({ email }) => { if ((await run(() => auth.requestPasswordReset(email), 'Kiểm tra hộp thư của bạn')).ok) router.back() }
  return (
    <Screen title="Quên mật khẩu"><Text>Nhập email đã đăng ký. Liên kết đặt lại mật khẩu sẽ mở trên bản web của Nuti.</Text>
      <TextField label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" {...form.field('email')} />
      <Button title="Gửi liên kết" loading={busy} onPress={form.submit(submit)} /><Button title="Quay lại" variant="secondary" onPress={() => router.back()} />
    </Screen>
  )
}
