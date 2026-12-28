import { useAuth } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator } from 'react-native'
import { Button, Screen, Text, TextField } from '../../components/ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { confirm as ask } from '../../services/feedback.js'

const labels = { google: 'Google', facebook: 'Facebook' }

/** Nơi quay lại sau khi đăng nhập Google hoặc Facebook: nuti://oauth?oauth_code=... */
export default function OAuthScreen() {
  const { auth } = useAuth()
  const { oauth_code: code, oauth_error: error } = useLocalSearchParams()
  const { colors } = useTheme()
  const { busy, run } = useAction()
  const router = useRouter()
  const [link, setLink] = useState(null)
  const [password, setPassword] = useState('')

  const leave = useCallback(() => (router.canGoBack() ? router.back() : router.replace('/')), [router])

  // Vào được thì màn hình gốc tự chuyển sang trang chủ.
  useEffect(() => {
    let active = true
    run(() => auth.finishOAuth({ code, error })).then(({ result }) => {
      if (!active || result?.user) return
      if (result?.confirm) setLink(result.confirm)
      else leave()
    })
    return () => { active = false }
  }, [auth, run, code, error, leave])

  if (!link) return <Screen title="Đang đăng nhập"><ActivityIndicator size="large" color={colors.primary} /></Screen>

  const label = labels[link.provider]
  const send = (values) => run(async () => {
    try {
      await auth.confirmOAuth({ ticket: link.ticket, ...values })
    } catch (failure) {
      if (failure.status === 410) leave()
      throw failure
    }
  })
  const reset = () => ask({
    title: `Chỉ dùng ${label} để đăng nhập?`,
    message: 'Mật khẩu và các cách đăng nhập cũ sẽ bị gỡ, các thiết bị khác phải đăng nhập lại. Dữ liệu học vẫn giữ.',
    label: 'Đồng ý',
    onConfirm: () => send({ reset: true }),
  })
  return (
    <Screen title="Email này đã có tài khoản">
      <Text>{link.hasPassword
        ? `Nhập mật khẩu Nuti của ${link.email} một lần để nối với ${label}. Lần sau bạn chỉ cần bấm nút ${label}.`
        : `${link.email} đã có tài khoản Nuti với cách đăng nhập khác. Hãy quay lại và dùng cách đó, hoặc chuyển hẳn sang ${label}.`}</Text>
      {link.hasPassword && <TextField label="Mật khẩu Nuti" secure autoCapitalize="none" autoComplete="current-password" value={password} onChangeText={setPassword} />}
      {link.hasPassword && <Button title="Nối tài khoản" loading={busy} disabled={!password} onPress={() => send({ password })} />}
      {link.canReset && <Button variant="soft" title={link.hasPassword ? 'Tôi quên mật khẩu' : `Chuyển sang ${label}`} disabled={busy} onPress={reset} />}
      <Button variant="secondary" title="Quay lại" disabled={busy} onPress={leave} />
    </Screen>
  )
}
