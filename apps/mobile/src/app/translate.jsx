import { offlineHint, translationSamples, translationSources, wakingHint } from '@nuti/shared'
import { useCollection, useNuti, useSlow } from '@nuti/shared/react'
import * as Clipboard from 'expo-clipboard'
import { useLocalSearchParams } from 'expo-router'
import { ArrowLeftRight, Bookmark, BookmarkCheck, Copy, Flag, Trash2, Volume2, X } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { Keyboard, Pressable, View } from 'react-native'
import { DictionaryEntries } from '../components/learning/DictionaryEntries.jsx'
import { DocumentTranslator } from '../components/learning/DocumentTranslator.jsx'
import { ReportSheet } from '../components/learning/ReportSheet.jsx'
import { Button, Card, Chips, IconButton, Input, Row, Screen, Section, Text } from '../components/ui/index.js'
import { useTheme } from '../contexts/ThemeContext.jsx'
import { useAction } from '../hooks/useAction.js'
import { notify } from '../services/feedback.js'
import { speak } from '../services/speech.js'

const names = { en: 'Tiếng Anh', vi: 'Tiếng Việt' }
const locales = { en: 'en-US', vi: 'vi-VN' }

export default function TranslateScreen() {
  const { text: initial = '' } = useLocalSearchParams()
  const { translate, prepare, study, mode, reports } = useNuti()
  const history = useCollection('translations')
  const { colors } = useTheme()
  const { busy, run } = useAction()
  const [view, setView] = useState('text')
  const [from, setFrom] = useState('en')
  const [text, setText] = useState(initial)
  const [output, setOutput] = useState(null)
  const [reporting, setReporting] = useState(false)
  const waking = useSlow(busy && !output)
  const latest = useRef(0)
  const to = from === 'en' ? 'vi' : 'en'

  const edit = (value) => { latest.current += 1; setText(value); setOutput(null); prepare(value) }
  const submit = async (source, language, entryId) => {
    if (!source.trim()) return
    Keyboard.dismiss()
    const turn = ++latest.current
    const target = language === 'en' ? 'vi' : 'en'
    const { ok, result } = await run(() => translate({ text: source, from: language, to: target }))
    if (!ok || turn !== latest.current) return
    setOutput({ ...result, sourceText: source.trim(), entryId: entryId ?? result.historyId })
    // Mất mạng thì không ghi được lịch sử lên máy chủ.
    if (entryId || result.quality !== 'full' || result.offline || result.historyId) return
    const saved = await run(() => study.saveTranslation({ from: language, to: target, source: source.trim(), result: result.result }))
    if (saved.ok && turn === latest.current) setOutput((current) => ({ ...current, entryId: saved.result.id }))
  }
  // Mở từ màn hình quét chữ thì dịch luôn văn bản nhận được.
  useEffect(() => { if (initial) submit(initial, 'en') }, [initial]) // eslint-disable-line react-hooks/exhaustive-deps

  const swap = () => { const next = output?.quality === 'full' ? output.result : text; setFrom(to); edit(next) }
  const open = (source, language, id) => { setFrom(language); setText(source); setOutput(null); submit(source, language, id) }
  const entry = history.items.find((item) => item.id === output?.entryId)
  const copy = async () => { await Clipboard.setStringAsync(output.result); notify('Đã sao chép') }
  const hasResult = output && output.quality !== 'none'
  const origin = translationSources[output?.source]

  return (
    <Screen>
      <Chips value={view} onChange={setView} options={[{ value: 'text', label: 'Văn bản' }, { value: 'document', label: 'Tệp PDF, Word' }]} />
      <Card padded={false}><Row style={{ justifyContent: 'space-between', padding: 6 }}><Text weight="semibold" color="ink" align="center" style={{ flex: 1 }}>{names[from]}</Text><IconButton soft icon={ArrowLeftRight} label="Đổi chiều dịch" onPress={swap} /><Text weight="semibold" color="ink" align="center" style={{ flex: 1 }}>{names[to]}</Text></Row></Card>
      {view === 'document' ? <DocumentTranslator from={from} to={to} /> : <>
      <View style={{ gap: 10 }}>
        <Input multiline value={text} onChangeText={edit} maxLength={5000} accessibilityLabel="Văn bản cần dịch" placeholder="Nhập hoặc dán văn bản" style={{ minHeight: 130 }} />
        <Row gap={4}><IconButton icon={Volume2} label="Nghe văn bản gốc" disabled={!text.trim()} onPress={() => speak(text, locales[from])} /><IconButton icon={X} label="Xóa văn bản" disabled={!text} onPress={() => edit('')} /><View style={{ flex: 1 }} /><Button small title="Dịch" loading={busy && !output} disabled={!text.trim()} onPress={() => submit(text, from)} style={{ minWidth: 110 }} /></Row>
        {waking && <Text size="sm" color="muted" accessibilityLiveRegion="polite">{wakingHint}</Text>}
      </View>
      {hasResult && (
        <View style={{ backgroundColor: colors.primary, borderBottomWidth: 4, borderBottomColor: colors.primaryEdge, borderRadius: 18, padding: 18, gap: 14 }}><Text selectable size="lg" weight="medium" color="#FFFFFF">{output.result}</Text>
          <Row gap={4} style={{ justifyContent: 'flex-end' }}>{origin && <Text size="sm" color="#FFFFFF" style={{ flex: 1 }}>{origin.label}</Text>}{reports && !output.offline && <IconButton icon={Flag} label="Báo dịch sai" color="#FFFFFF" onPress={() => setReporting(true)} />}<IconButton icon={Volume2} label="Nghe bản dịch" color="#FFFFFF" onPress={() => speak(output.result, locales[to])} /><IconButton icon={Copy} label="Sao chép" color="#FFFFFF" onPress={copy} />{entry && <IconButton icon={entry.saved ? BookmarkCheck : Bookmark} label={entry.saved ? 'Bỏ lưu' : 'Lưu bản dịch'} color="#FFFFFF" onPress={() => run(() => history.collection.update(entry.id, { saved: !entry.saved }), entry.saved ? 'Đã bỏ lưu' : 'Đã lưu')} />}</Row></View>
      )}
      {hasResult && (output.understood || output.others?.length > 0) && (
        <View style={{ gap: 8 }}>
          {output.understood && <Text color="muted">Hiểu là <Text weight="semibold" color="ink">{output.understood}</Text></Text>}
          {output.others.length > 0 && <Row gap={8} style={{ flexWrap: 'wrap' }}><Text size="sm" color="muted">Hay bạn muốn dịch:</Text>{output.others.map((other) => <Button key={other} small variant="secondary" title={other} onPress={() => open(other, from)} />)}</Row>}
        </View>
      )}
      {hasResult && output.offline && <Text size="sm" color="muted">{offlineHint}</Text>}
      {hasResult && output.entries?.length > 0 && <DictionaryEntries lang={from} word={output.understood ?? output.sourceText} {...output} />}
      {reporting && output && <ReportSheet text={output.understood ?? output.sourceText} result={output.result} from={from} onClose={() => setReporting(false)} />}
      {output?.missing.length > 0 && <Text color="warningInk">Bản dùng thử chỉ dịch được các câu mẫu. {output.quality === 'none' ? 'Câu này chưa có bản dịch.' : `Còn ${output.missing.length} câu được giữ nguyên.`}</Text>}
      {hasResult && output.grammar.length > 0 && <Section title="Giải thích ngữ pháp"><Card style={{ gap: 16 }}>{output.grammar.map((item) => <View key={item.title} style={{ gap: 3 }}><Text weight="semibold" color="ink">{item.title}</Text><Text size="sm" color="secondaryInk">{item.match}</Text><Text>{item.note}</Text></View>)}</Card></Section>}
      {mode === 'demo' && !text && <Section title="Thử một câu mẫu">{translationSamples[from].map((sample) => <Card key={sample} onPress={() => open(sample, from)}><Text color="ink">{sample}</Text></Card>)}</Section>}
      {history.items.length > 0 && (
        <Section title="Lịch sử dịch"><Card padded={false}>{history.items.slice(0, 15).map((item) => (
          <Row key={item.id} gap={0}><Pressable accessibilityRole="button" onPress={() => open(item.source, item.from, item.id)} style={{ flex: 1, padding: 14 }}><Text weight="medium" color="ink" numberOfLines={1}>{item.source}</Text><Text size="sm" numberOfLines={1}>{item.result}</Text></Pressable><IconButton icon={Trash2} label="Xóa khỏi lịch sử" onPress={() => run(() => history.collection.remove(item.id))} /></Row>
        ))}</Card></Section>
      )}
      </>}
    </Screen>
  )
}
