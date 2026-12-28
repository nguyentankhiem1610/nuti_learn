import { registerSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { SocialLogin } from '../../components/auth/SocialLogin.jsx'
import { Button, Screen, Text, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { useZodForm } from '../../hooks/useZodForm.js'

export default function RegisterScreen() {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const router = useRouter()
  const form = useZodForm(registerSchema, { name: '', email: '', password: '', confirm: '', terms: true })
  const submit = async (values) => {
    const { ok, result } = await run(() => auth.signUp(values))
    if (ok && result.needsConfirmation) { await run(async () => {}, 'Kiểm tra email để xác nhận tài khoản'); router.back() }
  }
  return (
    <Screen title="Tạo tài khoản">
      <TextField label="Họ và tên" autoComplete="name" {...form.field('name')} />
      <TextField label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" {...form.field('email')} />
      <TextField label="Mật khẩu" secure autoCapitalize="none" autoComplete="new-password" hint="Ít nhất 8 ký tự, có chữ số" {...form.field('password')} />
      <TextField label="Nhập lại mật khẩu" secure autoCapitalize="none" autoComplete="new-password" {...form.field('confirm')} />
      <Text size="sm" color="muted">Khi tạo tài khoản, bạn đồng ý để Nuti lưu tiến độ học nhằm cá nhân hóa lịch ôn tập.</Text>
      <Button title="Tạo tài khoản" loading={busy} onPress={form.submit(submit)} />
      <SocialLogin />
      <Button title="Tôi đã có tài khoản" variant="secondary" onPress={() => router.back()} />
    </Screen>
  )
}
