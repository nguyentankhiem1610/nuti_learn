import { tabBar } from '@nuti/design-system'
import { cardStatus, cardStatusMeta, isDue, matches } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { Layers, Plus, Volume2 } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Badge, Button, Card, Chips, EmptyState, IconButton, QueryBoundary, Row, Screen, SearchField, Text } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { confirm } from '../../services/feedback.js'
import { speak } from '../../services/speech.js'

export default function VocabularyScreen() {
  const vocabulary = useCollection('vocabulary')
  const folders = useCollection('folders')
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { run } = useAction()
  const [query, setQuery] = useState('')
  const [folderId, setFolderId] = useState('')
  const [status, setStatus] = useState('')
  const items = vocabulary.items.filter((item) => (!folderId || item.folderId === folderId) && (!status || cardStatus(item) === status) && matches(query, item.word, item.meaning))
  const due = vocabulary.items.filter((item) => isDue(item)).length
  const remove = (item) => confirm({ title: `Xóa “${item.word}”?`, message: 'Từ và lịch ôn của từ này sẽ bị xóa.', onConfirm: () => run(() => vocabulary.collection.remove(item.id), 'Đã xóa từ') })
  return (
    <Screen tab scroll={false} title="Từ vựng" action={<Button small icon={Plus} title="Thêm" onPress={() => router.push('/vocabulary-form')} />}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Tìm từ hoặc nghĩa" />
      <Chips value={folderId} onChange={setFolderId} options={[{ value: '', label: `Tất cả (${vocabulary.items.length})` }, ...folders.items.map((folder) => ({ value: folder.id, label: folder.name }))]} />
      <Chips value={status} onChange={setStatus} options={[{ value: '', label: 'Mọi trạng thái' }, ...Object.entries(cardStatusMeta).map(([value, { label }]) => ({ value, label }))]} />
      <QueryBoundary query={combine(vocabulary, folders)}>
        {() => <FlatList data={items} keyExtractor={(item) => item.id} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: due > 0 ? 16 : insets.bottom + tabBar.clearance }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState mood="read" title={vocabulary.items.length ? 'Không có từ nào khớp' : 'Bắt đầu bộ từ của bạn'} description={vocabulary.items.length ? 'Thử từ khóa hoặc bộ lọc khác.' : 'Thêm từ mới hoặc lưu từ trong từ điển.'} />}
          renderItem={({ item }) => {
            const meta = cardStatusMeta[cardStatus(item)]
            return <Card accessibilityHint="Chạm để sửa, giữ để xóa" onPress={() => router.push({ pathname: '/vocabulary-form', params: { id: item.id } })} onLongPress={() => remove(item)}><Row><IconButton soft icon={Volume2} label={`Nghe ${item.word}`} onPress={() => speak(item.word)} /><View style={{ flex: 1 }}><Text weight="bold" color="ink">{item.word}</Text><Text size="sm" numberOfLines={1}>{item.meaning}</Text></View><Badge tone={meta.tone}>{meta.label}</Badge></Row></Card>
          }} />}
      </QueryBoundary>
      {due > 0 && <Button icon={Layers} title={`Ôn ${due} thẻ đến hạn`} onPress={() => router.push('/flashcards')} style={{ marginBottom: insets.bottom + tabBar.clearance }} />}
    </Screen>
  )
}
