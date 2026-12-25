import { grade, orderingTokens, stableShuffle } from '@nuti/shared'
import { Volume2 } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { haptics } from '../../services/feedback.js'
import { speak } from '../../services/speech.js'
import { IconButton, Input, Row, Text } from '../ui/index.js'

/** state: idle | selected | right | wrong | used */
function Choice({ state = 'idle', compact, style, children, onPress, ...props }) {
  const { colors } = useTheme()
  const [border, background, color] = {
    idle: ['lineStrong', 'surface', 'ink'], selected: ['primary', 'primarySoft', 'primaryInk'], right: ['accent', 'accentSoft', 'accentInk'],
    wrong: ['danger', 'dangerSoft', 'dangerInk'], used: ['line', 'sunken', 'sunken'], empty: ['lineStrong', 'canvas', 'muted'],
  }[state]
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: state === 'selected', disabled: Boolean(props.disabled) }} onPress={() => { haptics.tap(); onPress() }} style={[{ minHeight: compact ? 46 : 54, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: colors[border], backgroundColor: colors[background] }, style]} {...props}><Text size="md" weight="medium" color={color}>{children}</Text></Pressable>
}

const Options = ({ question, response, onChange, checked }) => <View style={{ gap: 10 }}>{question.options.map((option) => <Choice key={option} disabled={checked} onPress={() => onChange(option)} state={checked && option === question.answer ? 'right' : checked && option === response ? 'wrong' : option === response ? 'selected' : 'idle'}>{option}</Choice>)}</View>

function Written({ question, response = '', onChange, checked }) {
  const blank = question.type === 'fill_blank'
  return <View style={{ gap: 12 }}>{blank && <Text size="lg" color="ink">{question.text.replace('___', '______')}</Text>}<Input multiline={!blank} value={response} onChangeText={onChange} editable={!checked} error={checked && !grade(question, response)} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Câu trả lời" placeholder={blank ? 'Từ còn thiếu' : 'Gõ bằng tiếng Anh'} /></View>
}

function Ordering({ question, response = [], onChange, checked }) {
  const { colors } = useTheme()
  const used = new Set(response.map((token) => token.id))
  return (
    <View style={{ gap: 16 }}>
      <Row gap={8} style={{ flexWrap: 'wrap', minHeight: 72, padding: 10, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: checked ? colors[grade(question, response) ? 'accent' : 'danger'] : colors.lineStrong }}>{!response.length && <Text color="muted">Chạm từng từ theo thứ tự</Text>}{response.map((token) => <Choice key={token.id} compact disabled={checked} accessibilityLabel={`Bỏ từ ${token.text}`} onPress={() => onChange(response.filter((item) => item.id !== token.id))}>{token.text}</Choice>)}</Row>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>{orderingTokens(question).map((token) => <Choice key={token.id} compact disabled={checked || used.has(token.id)} state={used.has(token.id) ? 'used' : 'idle'} onPress={() => onChange([...response, token])}>{token.text}</Choice>)}</Row>
    </View>
  )
}

function Matching({ question, response = {}, onChange, checked }) {
  const [active, setActive] = useState(null)
  const meanings = stableShuffle(question.pairs.map((pair) => pair.right), question.id).filter((meaning) => !Object.values(response).includes(meaning))
  const pick = (meaning) => { const target = active ?? question.pairs.find((pair) => !response[pair.left])?.left; if (target) { onChange({ ...response, [target]: meaning }); setActive(null) } }
  const clear = (left) => { const { [left]: _removed, ...rest } = response; onChange(rest); setActive(left) }
  return (
    <View style={{ gap: 10 }}>
      {question.pairs.map(({ left, right }) => <Row key={left} gap={10}><Choice style={{ flex: 1 }} disabled={checked} state={active === left ? 'selected' : 'idle'} onPress={() => setActive(active === left ? null : left)}>{left}</Choice><Choice style={{ flex: 1 }} disabled={checked || !response[left]} state={!response[left] ? 'empty' : !checked ? 'selected' : response[left] === right ? 'right' : 'wrong'} onPress={() => clear(left)}>{response[left] ?? 'Chọn nghĩa'}</Choice></Row>)}
      {!checked && <Row gap={8} style={{ flexWrap: 'wrap', marginTop: 10 }}>{meanings.map((meaning) => <Choice key={meaning} compact onPress={() => pick(meaning)}>{meaning}</Choice>)}</Row>}
    </View>
  )
}

export function Question({ question, ...props }) {
  const Body = question.type === 'matching' ? Matching : question.type === 'ordering' ? Ordering : question.options.length ? Options : Written
  return (
    <View style={{ gap: 18 }}>
      <Text size="lg" weight="semibold" color="ink">{question.prompt}</Text>
      {question.type === 'listening' && <IconButton soft icon={Volume2} size={30} label="Nghe câu" onPress={() => speak(question.text)} style={{ width: 76, height: 76, borderRadius: 38, alignSelf: 'center' }} />}
      {Boolean(question.text) && !['listening', 'fill_blank'].includes(question.type) && <Text size="lg" color="ink">{question.text.replace('___', '______')}</Text>}
      <Body question={question} {...props} />
    </View>
  )
}
