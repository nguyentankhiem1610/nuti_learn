import { vocabularySchema } from '@nuti/shared'
import { combine, useCollection } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { View } from 'react-native'
import { Button, Chips, QueryBoundary, Screen, Text, TextField } from '../components/ui/index.js'
import { useAction } from '../hooks/useAction.js'
import { useZodForm } from '../hooks/useZodForm.js'
import { confirm } from '../services/feedback.js'

const empty = { word: '', meaning: '', ipa: '', pos: '', example: '', exampleVi: '', folderId: '', note: '' }

function Form({ item, items, folders, collection }) {
  const router = useRouter()
  const { busy, run } = useAction()
  const form = useZodForm(vocabularySchema, Object.fromEntries(Object.keys(empty).map((key) => [key, item?.[key] ?? ''])))
  const finish = async (task, message) => { if ((await run(task, message)).ok) router.back() }
  const save = (values) => finish(() => {
    if (items.some((other) => other.id !== item?.id && other.word.toLowerCase() === values.word.toLowerCase())) throw new Error('Từ này đã có trong bộ của bạn.')
    return item ? collection.update(item.id, values) : collection.create({ ...values, interval: 0, ease: 2.5, reps: 0, lapses: 0, due: new Date().toISOString() })
  }, item ? 'Đã cập nhật' : 'Đã thêm từ mới')
  const folder = form.field('folderId')
  return (
    <Screen footer={<Button title={item ? 'Lưu thay đổi' : 'Thêm từ'} loading={busy} onPress={form.submit(save)} />}>
      <TextField label="Từ tiếng Anh" autoCapitalize="none" autoFocus={!item} {...form.field('word')} />
      <TextField label="Nghĩa tiếng Việt" {...form.field('meaning')} />
      <TextField label="Phiên âm (không bắt buộc)" autoCapitalize="none" {...form.field('ipa')} />
      <TextField label="Câu ví dụ" multiline {...form.field('example')} />
      <TextField label="Dịch câu ví dụ" multiline {...form.field('exampleVi')} />
      <TextField label="Ghi chú" {...form.field('note')} />
      <View style={{ gap: 8 }}><Text size="sm" weight="medium" color="ink">Thư mục</Text><Chips value={folder.value} onChange={folder.onChangeText} options={[{ value: '', label: 'Không có' }, ...folders.map(({ id, name }) => ({ value: id, label: name }))]} /></View>
      {item && <Button variant="danger" title="Xóa từ này" onPress={() => confirm({ title: `Xóa “${item.word}”?`, message: 'Từ và lịch ôn của từ này sẽ bị xóa.', onConfirm: () => finish(() => collection.remove(item.id), 'Đã xóa từ') })} />}
    </Screen>
  )
}

export default function VocabularyFormScreen() {
  const { id } = useLocalSearchParams()
  const vocabulary = useCollection('vocabulary')
  const folders = useCollection('folders')
  return <QueryBoundary query={combine(vocabulary, folders)}>{() => <Form item={vocabulary.items.find((item) => item.id === id)} items={vocabulary.items} folders={folders.items} collection={vocabulary.collection} />}</QueryBoundary>
}
