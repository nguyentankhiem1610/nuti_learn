import { fontSize } from '@nuti/design-system'
import { Text as NativeText } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'

const families = { regular: 'Nunito_500Medium', medium: 'Nunito_600SemiBold', semibold: 'Nunito_700Bold', bold: 'Nunito_800ExtraBold' }

export const fontFamily = (weight) => families[weight]

export function Text({ size = 'base', weight = 'regular', color = 'body', align, style, ...props }) {
  const { colors } = useTheme()
  const px = fontSize[size]
  return <NativeText style={[{ fontFamily: families[weight], fontSize: px, lineHeight: Math.round(px * 1.45), color: colors[color] ?? color, textAlign: align }, style]} {...props} />
}
