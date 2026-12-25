import { View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { Text } from '../ui/index.js'

const HEIGHT = 110

/** Biểu đồ cột 7 ngày, số phút ghi trên từng cột, vạch ngang là mục tiêu. */
export function WeekChart({ data, goal }) {
  const { colors } = useTheme()
  const max = Math.max(goal, ...data.map((day) => day.minutes))
  return (
    <View accessible accessibilityLabel={data.map((day) => `${day.label} ${day.minutes} phút`).join(', ')}>
      <View style={{ height: HEIGHT + 20, flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: (goal / max) * HEIGHT, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.muted }} />
        {data.map((day) => (
          <View key={day.date} style={{ flex: 1, alignItems: 'center' }}><Text size="xs" color="muted">{day.minutes}</Text><View style={{ width: 20, height: (day.minutes / max) * HEIGHT, backgroundColor: colors.primary, borderTopLeftRadius: 4, borderTopRightRadius: 4 }} /></View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.line }}>{data.map((day, index) => <View key={day.date} style={{ flex: 1 }}><Text size="xs" align="center" color={index === 6 ? 'ink' : 'muted'} weight={index === 6 ? 'bold' : 'regular'}>{day.label}</Text></View>)}</View>
    </View>
  )
}
