import { depth as base } from '@nuti/design-system'
import { Pressable, View } from 'react-native'

const outerKeys = ['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'width', 'minWidth', 'maxWidth', 'margin', 'marginTop', 'marginBottom', 'marginHorizontal', 'marginVertical']

/** Khối bấm được có phần đế. Khi bấm, mặt trên lún xuống trùng với đế. */
export function Raised({ edge, radius, depth = base, style, children, ...props }) {
  const flat = Object.assign({}, ...[style].flat(Infinity).filter(Boolean))
  const outer = {}
  const face = {}
  for (const [key, value] of Object.entries(flat)) (outerKeys.includes(key) ? outer : face)[key] = value
  return (
    <Pressable accessibilityRole="button" {...props} style={outer}>
      {({ pressed }) => (
        <>
          <View style={{ position: 'absolute', top: depth * 2, left: 0, right: 0, bottom: 0, borderRadius: radius, backgroundColor: edge }} />
          <View style={[{ flexGrow: 1, marginBottom: depth, borderRadius: radius, transform: [{ translateY: pressed ? depth : 0 }] }, face]}>{children}</View>
        </>
      )}
    </Pressable>
  )
}
