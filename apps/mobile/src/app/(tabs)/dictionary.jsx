import { tabBar } from '@nuti/design-system'
import { classesOf, dictionaryCredit, formatNumber, hasAccent, meaningOf, partsOfSpeech, searchWords } from '@nuti/shared'
import { combine, useDictionarySearch, usePublished } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { Volume2 } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, Linking, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Badge, Button, Card, Chips, EmptyState, IconButton, QueryBoundary, Row, Screen, SearchField, Text } from '../../components/ui/index.js'
import { speak } from '../../services/speech.js'

const locales = { en: 'en-US', vi: 'vi-VN' }

const PREVIEW = 6

/** Một nhóm kết quả của bộ từ điển lớn: tiêu đề, các từ, rồi nút xem thêm. */
function section(lang, title, search, items) {
  if (!items.length) return []
  return [
    { id: `${lang}-title`, title },
    ...items.map((entry) => ({ id: `${lang}:${entry._id}`, lang, entry })),
    ...(search.next ? [{ id: `${lang}-more`, search }] : []),
  ]
}

function DictionaryRow({ row, router }) {
  if (row.title) return <Text weight="semibold" color="ink" accessibilityRole="header" style={{ marginTop: 8 }}>{row.title}</Text>
  if (row.button) return <Button variant="secondary" title={row.button} onPress={row.onPress} />
  if (row.search) return <Button variant="secondary" title="Xem thêm" loading={row.search.status === 'more'} onPress={row.search.loadMore} />
  if (row.credit) return <Text size="xs" color="muted" accessibilityRole="link" onPress={() => Linking.openURL(dictionaryCredit.url)}>{dictionaryCredit.label}</Text>
  if (row.entry) {
    const { entry, lang } = row
    return (
      <Card onPress={() => router.push({ pathname: '/word/[word]', params: { word: entry._id, from: lang } })}>
        <Row><View style={{ flex: 1 }}><Text weight="bold" color="ink">{entry._id}</Text><Text size="sm" color="muted">{[entry.ipa, classesOf(entry)].filter(Boolean).join(' · ')}</Text><Text color="ink" numberOfLines={2}>{meaningOf(entry)}</Text></View><IconButton soft icon={Volume2} label={`Nghe ${entry._id}`} onPress={() => speak(entry._id, locales[lang])} /></Row>
      </Card>
    )
  }
  const item = row.word
  return <Card onPress={() => router.push({ pathname: '/word/[word]', params: { word: item.word } })}><Row><View style={{ flex: 1 }}><Row gap={8}><Text size="lg" weight="bold" color="ink">{item.word}</Text><Badge tone="secondary">{item.level}</Badge></Row><Text size="sm" color="muted">{item.ipa} · {partsOfSpeech[item.pos] ?? item.pos}</Text><Text color="ink">{item.meanings.join('; ')}</Text></View><IconButton soft icon={Volume2} label={`Nghe ${item.word}`} onPress={() => speak(item.word)} /></Row></Card>
}

export default function DictionaryScreen() {
  const words = usePublished('words')
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const [showAll, setShowAll] = useState(false)
  const topics = [...new Set(words.items.map((word) => word.topic))].sort((a, b) => a.localeCompare(b))
  const results = searchWords(words.items, query, { topic })
  const typed = Boolean(query.trim())
  // Từ điển mở rộng không có chủ đề, nên chỉ hiện khi không lọc theo chủ đề.
  const english = useDictionarySearch(query, { enabled: !topic })
  const vietnamese = useDictionarySearch(query, { from: 'vi', enabled: !topic && typed, limit: 10 })
  const curated = new Set(words.items.map((word) => word.word))
  const fromEnglish = section('en', typed ? 'Anh → Việt' : `Từ điển mở rộng, ${formatNumber(english.total)} mục từ`, english, english.items.filter((entry) => !curated.has(entry._id)))
  const fromVietnamese = section('vi', 'Việt → Anh', vietnamese, vietnamese.items)
  const extra = hasAccent(query) ? [...fromVietnamese, ...fromEnglish] : [...fromEnglish, ...fromVietnamese]
  // Lúc chưa tìm gì, chỉ hiện vài từ do Nuti soạn để thấy ngay bộ từ điển lớn ở dưới.
  const own = !typed && !topic && !showAll ? results.slice(0, PREVIEW) : results
  const rows = [
    ...own.map((word) => ({ id: word.id, word })),
    ...(own.length < results.length ? [{ id: 'own-more', button: `Xem cả ${results.length} từ có ví dụ`, onPress: () => setShowAll(true) }] : []),
    ...extra, ...(extra.length ? [{ id: 'credit', credit: true }] : []),
  ]
  const searching = [english, vietnamese].some((search) => search.status === 'loading')
  return (
    <Screen tab scroll={false} title="Từ điển">
      <SearchField value={query} onChangeText={setQuery} placeholder="Tiếng Anh hoặc tiếng Việt" />
      <Chips value={topic} onChange={setTopic} options={[{ value: '', label: 'Tất cả' }, ...topics.map((value) => ({ value, label: value }))]} />
      <QueryBoundary query={combine(words)}>
        {() => <FlatList data={rows} keyExtractor={(row) => row.id} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: insets.bottom + tabBar.clearance }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          ListEmptyComponent={searching ? <Text color="muted">Đang tìm…</Text> : <EmptyState title="Không tìm thấy từ phù hợp" description="Kiểm tra chính tả hoặc chọn chủ đề khác." />}
          renderItem={({ item: row }) => <DictionaryRow row={row} router={router} />} />}
      </QueryBoundary>
    </Screen>
  )
}
