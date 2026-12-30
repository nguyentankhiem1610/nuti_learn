import { radius } from '@nuti/design-system'
import { grade, isPassage, noteOf, orderingTokens, pictureOf, stableShuffle } from '@nuti/shared'
import { Volume2 } from 'lucide-react-native'
import { useState } from 'react'
import { Image, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { haptics } from '../../services/feedback.js'
import { speak } from '../../services/speech.js'
import { Input, Raised, Row, Sticker, Text } from '../ui/index.js'

/** state: idle | selected | right | wrong | used */
function Choice({ state = 'idle', compact, note, style, children, onPress, ...props }) {
  const { colors } = useTheme()
  const [border, background, color] = {
    idle: ['line', 'surface', 'ink'], selected: ['primaryLine', 'primarySoft', 'primaryInk'], right: ['accent', 'accentSoft', 'accentInk'],
    wrong: ['danger', 'dangerSoft', 'dangerInk'], used: ['line', 'line', 'line'], empty: ['lineStrong', 'canvas', 'muted'],
  }[state]
  return (
    <Raised accessibilityState={{ selected: state === 'selected', disabled: Boolean(props.disabled) }} radius={radius.md} edge={state === 'used' || state === 'empty' ? 'transparent' : colors[border]} onPress={() => { haptics.tap(); onPress() }}
      style={[{ minHeight: compact ? 44 : 54, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: compact ? 7 : 10, borderWidth: 2, borderColor: colors[border], backgroundColor: colors[background] }, style]} {...props}><Text size="md" weight="semibold" color={color}>{children}</Text>{Boolean(note) && <Text color="ink" style={{ marginTop: 4 }}>{note}</Text>}</Raised>
  )
}

const Options = ({ question, response, onChange, checked }) => <View style={{ gap: 10 }}>{question.options.map((option) => <Choice key={option} disabled={checked} note={checked && noteOf(question, option)} onPress={() => onChange(option)} state={checked && option === question.answer ? 'right' : checked && option === response ? 'wrong' : option === response ? 'selected' : 'idle'}>{option}</Choice>)}</View>

function Written({ question, response = '', onChange, checked }) {
  const blank = question.type === 'fill_blank'
  return <View style={{ gap: 12 }}>{blank && <Text size="lg" color="ink">{question.text.replace('___', '______')}</Text>}<Input multiline={!blank} value={response} onChangeText={onChange} editable={!checked} error={checked && !grade(question, response)} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Câu trả lời" placeholder={blank ? 'Từ còn thiếu' : 'Gõ bằng tiếng Anh'} /></View>
}

function Ordering({ question, response = [], onChange, checked }) {
  const { colors } = useTheme()
  const used = new Set(response.map((token) => token.id))
  return (
    <View style={{ gap: 16 }}>
      <Row gap={8} style={{ flexWrap: 'wrap', minHeight: 72, padding: 10, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: checked ? colors[grade(question, response) ? 'accent' : 'danger'] : colors.lineStrong }}>{!response.length && <Text color="muted">Chạm từng từ theo thứ tự</Text>}{response.map((token) => <Choice key={token.id} compact disabled={checked} accessibilityLabel={`Bỏ từ ${token.text}`} onPress={() => onChange(response.filter((item) => item.id !== token.id))}>{token.text}</Choice>)}</Row>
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

/** Ảnh của khóa học nằm trên web, nên đường dẫn ngắn cần thêm địa chỉ máy chủ. */
const imageUri = (src) => (src.startsWith('/') ? `${process.env.EXPO_PUBLIC_API_URL ?? ''}${src}` : src)

export function Question({ question, ...props }) {
  const { colors } = useTheme()
  // Mất mạng hay ảnh lỗi thì quay về yêu cầu đầy đủ, có lời tả cảnh.
  const [imageFailed, setImageFailed] = useState(false)
  const picture = imageFailed ? null : pictureOf(question)
  const Body = question.type === 'matching' ? Matching : question.type === 'ordering' ? Ordering : question.options.length ? Options : Written
  return (
    <View style={{ gap: 18 }}>
      <Text size="xl" weight="bold" color="ink">{picture?.title ?? question.prompt}</Text>
      {picture && <Image source={{ uri: imageUri(picture.src) }} accessible accessibilityLabel={picture.alt} resizeMode="contain" onError={() => setImageFailed(true)} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line }} />}
      {question.type === 'listening' && <Raised accessibilityLabel="Nghe câu" radius={radius.xl} depth={6} edge={colors.primaryEdge} onPress={() => speak(question.text)} style={{ width: 96, height: 90, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}><Volume2 size={42} color="#FFFFFF" strokeWidth={2.4} /></Raised>}
      {Boolean(question.text) && !['listening', 'fill_blank'].includes(question.type) && <Row gap={14}>{!isPassage(question) && <Sticker mood="hello" size={84} />}<View style={{ flex: 1, borderWidth: 2, borderColor: colors.line, borderRadius: radius.md, padding: 14 }}><Text size="lg" color="ink">{question.text.replace('___', '______')}</Text></View></Row>}
      <Body question={question} {...props} />
      {question.type === 'listening' && props.checked && <View style={{ gap: 4, borderWidth: 2, borderColor: colors.line, borderRadius: radius.md, padding: 14 }}><Text size="sm" weight="bold" color="muted">Lời thoại</Text><Text size="md" color="ink">{question.text}</Text></View>}
    </View>
  )
}
