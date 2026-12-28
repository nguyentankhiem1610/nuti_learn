import { tabBar, tabBarPath } from '@nuti/design-system'
import { useEffect, useState } from 'react'
import { Keyboard, Pressable, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Text } from '../ui/index.js'

/** Thanh điều hướng nổi, lõm cong ở giữa. Mục chính giữa là nút tròn nhô lên. */
export function TabBar({ state, descriptors, navigation }) {
  const { colors } = useTheme()
  const { bottom } = useSafeAreaInsets()
  const window = useWindowDimensions()
  const [typing, setTyping] = useState(false)
  const width = Math.min(window.width - tabBar.margin * 2, tabBar.maxWidth)
  const center = Math.floor(state.routes.length / 2)

  useEffect(() => {
    const events = [Keyboard.addListener('keyboardDidShow', () => setTyping(true)), Keyboard.addListener('keyboardDidHide', () => setTyping(false))]
    return () => events.forEach((event) => event.remove())
  }, [])
  if (typing) return null

  const fade = bottom + tabBar.clearance
  return (
    <>
      {/* Nội dung mờ dần sau thanh; màn quét chữ thì để thấy trọn khung camera. */}
      {state.routes[state.index].name !== 'scan' && (
        <Svg pointerEvents="none" width={window.width} height={fade} style={{ position: 'absolute', left: 0, bottom: 0 }}>
          <Defs><LinearGradient id="tab-fade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.canvas} stopOpacity={0} /><Stop offset="0.45" stopColor={colors.canvas} stopOpacity={1} /></LinearGradient></Defs>
          <Rect width={window.width} height={fade} fill="url(#tab-fade)" />
        </Svg>
      )}
      <View accessibilityRole="tablist" style={{ position: 'absolute', bottom: bottom + tabBar.margin, alignSelf: 'center', left: (window.width - width) / 2, width, height: tabBar.height, flexDirection: 'row', paddingHorizontal: 6 }}>
        <Svg pointerEvents="none" width={width} height={tabBar.height} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Path d={tabBarPath(width)} fill={colors.sunken} stroke={colors.line} strokeWidth={2} />
        </Svg>
        {state.routes.map((route, index) => {
          const { title, tabBarIcon } = descriptors[route.key].options
          const focused = state.index === index
          const raised = index === center
          const press = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params)
          }
          return (
            <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: focused }} onPress={press} hitSlop={raised ? { top: tabBar.rise } : undefined}
              style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8, opacity: pressed ? 0.7 : 1 })}>
              {raised
                ? <View style={{ position: 'absolute', top: -tabBar.rise, width: tabBar.circle, height: tabBar.circle, borderRadius: tabBar.circle / 2, borderWidth: 3, borderColor: colors.primary, backgroundColor: focused ? colors.primarySoft : colors.surface, alignItems: 'center', justifyContent: 'center' }}>{tabBarIcon({ focused, size: 30 })}</View>
                : <View style={{ marginBottom: 3 }}>{tabBarIcon({ focused, size: 27 })}</View>}
              <Text size="xs" weight="bold" numberOfLines={1} color={focused ? 'primaryInk' : 'muted'} style={{ lineHeight: 16 }}>{title}</Text>
            </Pressable>
          )
        })}
      </View>
    </>
  )
}
