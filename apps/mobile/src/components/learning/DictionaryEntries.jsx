import { dictionaryCredit, wordClasses } from '@nuti/shared'
import { Volume2 } from 'lucide-react-native'
import { Linking, View } from 'react-native'
import { speak } from '../../services/speech.js'
import { Card, IconButton, Row, Text } from '../ui/index.js'

/** Các nghĩa của một từ trong từ điển lớn, chia theo từ loại. */
export function DictionaryEntries({ word, ipa, form, entries }) {
  return (
    <Card style={{ gap: 14 }}>
      <Row><View style={{ flex: 1 }}><Text size="lg" weight="bold" color="ink">{word}</Text>{Boolean(ipa) && <Text size="sm" color="muted">{ipa}</Text>}{form && <Text size="sm" color="muted">{form.note}</Text>}</View><IconButton soft icon={Volume2} label={`Nghe ${word}`} onPress={() => speak(word)} /></Row>
      {entries.map((entry) => (
        <View key={entry.pos} style={{ gap: 3 }}><Text size="sm" weight="semibold" color="secondaryInk">{wordClasses[entry.pos] ?? 'nghĩa'}</Text>{entry.meanings.map((meaning, index) => <Text key={meaning} color="ink">{index + 1}. {meaning}</Text>)}</View>
      ))}
      <Text size="xs" color="muted" accessibilityRole="link" onPress={() => Linking.openURL(dictionaryCredit.url)}>{dictionaryCredit.label}</Text>
    </Card>
  )
}
