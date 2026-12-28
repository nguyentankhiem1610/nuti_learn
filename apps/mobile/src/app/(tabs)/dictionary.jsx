import { tabBar } from '@nuti/design-system'
import { offlineEmpty, partsOfSpeech, searchWords } from '@nuti/shared'
import { combine, useLookup, usePublished } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { Volume2 } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DictionaryEntries } from '../../components/learning/DictionaryEntries.jsx'
import { Badge, Card, Chips, EmptyState, IconButton, QueryBoundary, Row, Screen, SearchField, Text } from '../../components/ui/index.js'
import { speak } from '../../services/speech.js'

export default function DictionaryScreen() {
  const words = usePublished('words')
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const topics = [...new Set(words.items.map((word) => word.topic))].sort((a, b) => a.localeCompare(b))
  const found = useLookup(query)
  const results = searchWords(words.items, query, { topic })
  return (
    <Screen tab scroll={false} title="Từ điển">
      <SearchField value={query} onChangeText={setQuery} placeholder="Tiếng Anh hoặc tiếng Việt" />
      <Chips value={topic} onChange={setTopic} options={[{ value: '', label: 'Tất cả' }, ...topics.map((value) => ({ value, label: value }))]} />
      <QueryBoundary query={combine(words)}>
        {() => <FlatList data={results} keyExtractor={(word) => word.id} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: insets.bottom + tabBar.clearance }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          ListHeaderComponent={found?.entries.length > 0 ? <DictionaryEntries word={query.trim()} {...found} /> : null}
          ListEmptyComponent={found?.entries.length > 0 ? null : <EmptyState title="Không tìm thấy từ phù hợp" description={found?.offline ? offlineEmpty(found) : 'Kiểm tra chính tả hoặc chọn chủ đề khác.'} />}
          renderItem={({ item }) => <Card onPress={() => router.push({ pathname: '/word/[word]', params: { word: item.word } })}><Row><View style={{ flex: 1 }}><Row gap={8}><Text size="lg" weight="bold" color="ink">{item.word}</Text><Badge tone="secondary">{item.level}</Badge></Row><Text size="sm" color="muted">{item.ipa} · {partsOfSpeech[item.pos] ?? item.pos}</Text><Text color="ink">{item.meanings.join('; ')}</Text></View><IconButton soft icon={Volume2} label={`Nghe ${item.word}`} onPress={() => speak(item.word)} /></Row></Card>} />}
      </QueryBoundary>
    </Screen>
  )
}
