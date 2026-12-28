import { loginSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { View } from 'react-native'
import { SocialLogin } from '../../components/auth/SocialLogin.jsx'
import { Button, Card, Screen, Sticker, Text, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { useZodForm } from '../../hooks/useZodForm.js'

export default function LoginScreen() {
  const { auth, mode } = useAuth()
  const { busy, run } = useAction()
  const router = useRouter()
  const form = useZodForm(loginSchema, { email: '', password: '' })
  return (
    <Screen title="Đăng nhập">
      <View style={{ alignItems: 'center' }}><Sticker mood="hello" size={150} animation="float" /></View>
      <TextField label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" {...form.field('email')} />
      <TextField label="Mật khẩu" secure autoCapitalize="none" autoComplete="current-password" {...form.field('password')} />
      <Button title="Đăng nhập" loading={busy} onPress={form.submit((values) => run(() => auth.signIn(values)))} />
      <SocialLogin />
      <Button title="Tạo tài khoản mới" variant="secondary" onPress={() => router.push('/register')} />
      {mode === 'demo'
        ? <Card style={{ gap: 12 }}><Text weight="semibold" color="ink">Bản dùng thử</Text><Text size="sm">Dữ liệu chỉ lưu trên máy này. Mật khẩu không được kiểm tra và không được lưu.</Text><Button small variant="soft" title="Vào học ngay" onPress={() => run(() => auth.signInDemo())} /></Card>
        : <Button variant="soft" title="Quên mật khẩu" onPress={() => router.push('/forgot-password')} />}
    </Screen>
  )
}
