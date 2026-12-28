import { radius } from '@nuti/design-system'
import { useAuth, useProviders } from '@nuti/shared/react'
import * as WebBrowser from 'expo-web-browser'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { Raised, Text } from '../ui/index.js'

const GoogleLogo = () => (
  <Svg width={22} height={22} viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </Svg>
)
const FacebookLogo = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24">
    <Path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.68.24 2.68.24v2.95h-1.5c-1.5 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z" />
  </Svg>
)
const looks = { google: ['Google', GoogleLogo], facebook: ['Facebook', FacebookLogo] }

/** Mở trình duyệt của máy vì Google chặn cửa sổ nhúng. Kết quả trả về màn hình (auth)/oauth qua nuti://oauth. */
export function SocialLogin() {
  const { auth } = useAuth()
  const { busy, run } = useAction()
  const { colors } = useTheme()
  const providers = useProviders().filter((name) => looks[name])
  if (!providers.length) return null
  return (
    <View style={{ gap: 12 }}>
      <Text size="sm" color="muted" align="center">hoặc</Text>
      {providers.map((name) => {
        const [label, Logo] = looks[name]
        return (
          <Raised key={name} disabled={busy} accessibilityState={{ disabled: busy }} edge={colors.line} radius={radius.md} onPress={() => run(async () => WebBrowser.openBrowserAsync(await auth.startOAuth(name, 'mobile')))}
            style={{ minHeight: 48, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line, opacity: busy ? 0.6 : 1 }}>
            <Logo /><Text weight="bold" color="ink">Tiếp tục với {label}</Text>
          </Raised>
        )
      })}
    </View>
  )
}
