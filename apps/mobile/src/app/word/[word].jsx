import { offlineEmpty, partsOfSpeech, relatedWords } from '@nuti/shared'
import { combine, useCollection, useLookup, useNuti, usePublished } from '@nuti/shared/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Bookmark, BookmarkCheck, Volume2 } from 'lucide-react-native'
import { View } from 'react-native'
import { DictionaryEntries } from '../../components/learning/DictionaryEntries.jsx'
import { Badge, Button, Card, EmptyState, IconButton, QueryBoundary, Row, Screen, Section, Text } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { haptics } from '../../services/feedback.js'
import { speak } from '../../services/speech.js'

const WordList = ({ title, items }) => items.length > 0 && <View style={{ gap: 8 }}><Text weight="semibold" color="ink">{title}</Text><Row gap={8} style={{ flexWrap: 'wrap' }}>{items.map((item) => <Badge key={item}>{item}</Badge>)}</Row></View>

/** Từ chỉ có trong bộ từ điển lớn: hiện các nghĩa, không có ví dụ hay cấp độ. */
function DictionaryWord({ word, from }) {
  const found = useLookup(word, from, 0)
  if (!found) return <Text color="muted">Đang tra từ…</Text>
  return found.entries.length
    ? <DictionaryEntries {...found} lang={from} word={found.understood ?? word} />
    : <EmptyState title="Chưa có mục từ này" description={found.offline ? offlineEmpty(found) : undefined} />
}

export default function WordScreen() {
  const { word: name, from = 'en' } = useLocalSearchParams()
  const words = usePublished('words')
  const vocabulary = useCollection('vocabulary')
  const { study } = useNuti()
  const { busy, run } = useAction()
  const router = useRouter()
  const word = from === 'en' ? words.items.find((item) => item.word === name) : undefined
  const saved = vocabulary.items.some((item) => item.word.toLowerCase() === String(name).toLowerCase())
  const save = async () => { if ((await run(() => study.saveWord(word), 'Đã lưu vào từ vựng')).ok) haptics.success() }
  return (
    <Screen footer={word && <Button variant={saved ? 'soft' : 'primary'} icon={saved ? BookmarkCheck : Bookmark} title={saved ? 'Đã lưu trong từ vựng' : 'Lưu vào từ vựng'} loading={busy} disabled={saved} onPress={save} />}>
      <QueryBoundary query={word ? combine(words, vocabulary) : combine(words)}>
        {() => !word ? <DictionaryWord word={name} from={from} /> : (
          <>
            <Row><View style={{ flex: 1, gap: 4 }}><Text size="3xl" weight="bold" color="ink">{word.word}</Text><Text color="muted">{word.ipa}</Text><Row gap={8}><Badge>{partsOfSpeech[word.pos] ?? word.pos}</Badge><Badge tone="secondary">{word.level}</Badge></Row></View><IconButton soft icon={Volume2} size={26} label={`Nghe ${word.word}`} onPress={() => speak(word.word)} style={{ width: 60, height: 60, borderRadius: 30 }} /></Row>
            <Card style={{ gap: 12 }}>{word.meanings.map((meaning, index) => <Text key={meaning} size="lg" weight="medium" color="ink">{index + 1}. {meaning}</Text>)}<Text>{word.definition}</Text></Card>
            <Section title="Ví dụ"><Card><Row style={{ alignItems: 'flex-start' }}><View style={{ flex: 1, gap: 4 }}><Text weight="medium" color="ink">{word.example}</Text><Text size="sm">{word.exampleVi}</Text></View><IconButton icon={Volume2} label="Nghe câu ví dụ" onPress={() => speak(word.example)} /></Row></Card></Section>
            <WordList title="Từ đồng nghĩa" items={word.synonyms} /><WordList title="Từ trái nghĩa" items={word.antonyms} />
            <Section title={`Cùng chủ đề ${word.topic}`}>{relatedWords(words.items, word, 3).map((item) => <Card key={item.id} onPress={() => router.push({ pathname: '/word/[word]', params: { word: item.word } })}><Text weight="semibold" color="ink">{item.word}</Text><Text size="sm" color="muted">{item.meanings[0]}</Text></Card>)}</Section>
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
