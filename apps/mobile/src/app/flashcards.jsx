import { radius, tones } from '@nuti/design-system'
import { buildQueue, isDue, previewInterval, ratings } from '@nuti/shared'
import { combine, useCollection, useNuti } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { FlipCard } from '../components/learning/FlipCard.jsx'
import { Button, Chips, EmptyState, Progress, QueryBoundary, Raised, Row, Screen, Text } from '../components/ui/index.js'
import { useTheme } from '../contexts/ThemeContext.jsx'
import { useAction } from '../hooks/useAction.js'
import { haptics } from '../services/feedback.js'

const edges = { primary: 'primaryLine', warning: 'warning', danger: 'danger', accent: 'accent' }

function Session({ cards }) {
  const { study } = useNuti()
  const { colors } = useTheme()
  const { run } = useAction()
  const router = useRouter()
  const [queue, setQueue] = useState(cards)
  const [flipped, setFlipped] = useState(false)
  const [views, setViews] = useState(0)
  const progress = useRef({ startedAt: 0, done: 0, logged: false })
  const working = useRef(false)
  const card = queue[0]
  const done = cards.length - queue.length

  // Rời màn hình giữa chừng vẫn ghi lại phần đã ôn.
  useEffect(() => {
    const state = progress.current
    state.startedAt = Date.now()
    return () => { if (state.done && !state.logged) { state.logged = true; study.finishReview({ startedAt: state.startedAt, count: state.done }).catch(() => {}) } }
  }, [study])

  const rate = async (rating) => {
    if (working.current) return
    working.current = true
    haptics.tap()
    const { ok, result } = await run(() => study.reviewCard(card, rating))
    if (ok) {
      const next = rating === 'again' ? [...queue.slice(1), result] : queue.slice(1)
      progress.current.done = cards.length - next.length
      setFlipped(false)
      setViews((value) => value + 1)
      setQueue(next)
      if (!next.length) {
        progress.current.logged = true
        haptics.success()
        await run(() => study.finishReview({ startedAt: progress.current.startedAt, count: cards.length }))
      }
    }
    working.current = false
  }
  if (!card) return <Screen><EmptyState mood="celebrate" title={`Xong ${cards.length} thẻ!`} description="Nuti đã xếp lịch ôn tiếp theo cho từng từ."><Button title="Về trang chủ" onPress={() => router.back()} /></EmptyState></Screen>
  return (
    <Screen footer={flipped ? (
      <Row gap={8}>{ratings.map(({ key, label, tone }) => <Raised key={key} radius={radius.md} edge={colors[edges[tone] ?? 'lineStrong']} onPress={() => rate(key)} style={{ flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', backgroundColor: colors[tones[tone].bg] }}><Text weight="semibold" color={tones[tone].fg}>{label}</Text><Text size="xs" color={tones[tone].fg}>{previewInterval(card, key)}</Text></Raised>)}</Row>
    ) : <Button variant="success" title="Xem nghĩa" onPress={() => setFlipped(true)} />}>
      <Row><View style={{ flex: 1 }}><Progress value={Math.round((done / cards.length) * 100)} color="accent" label="Tiến độ phiên ôn" /></View><Text weight="semibold" color="ink">{done}/{cards.length}</Text></Row>
      <FlipCard key={`${card.id}-${views}`} card={card} flipped={flipped} onFlip={() => { haptics.tap(); setFlipped(!flipped) }} onSwipe={rate} />
      {flipped && <Text size="sm" color="muted" align="center">Vuốt trái nếu quên, vuốt phải nếu nhớ</Text>}
    </Screen>
  )
}

export default function FlashcardsScreen() {
  const vocabulary = useCollection('vocabulary')
  const folders = useCollection('folders')
  const router = useRouter()
  const [folderId, setFolderId] = useState('')
  const [session, setSession] = useState(null)
  if (session) return <Session cards={session} />
  const due = vocabulary.items.filter((item) => isDue(item) && (!folderId || item.folderId === folderId))
  return (
    <Screen>
      <QueryBoundary query={combine(vocabulary, folders)}>
        {() => !vocabulary.items.length ? <EmptyState mood="read" title="Chưa có thẻ nào" description="Lưu vài từ trong từ điển, chúng sẽ thành flashcard."><Button title="Mở từ điển" onPress={() => router.navigate('/dictionary')} /></EmptyState> : (
          <>
            <Chips value={folderId} onChange={setFolderId} options={[{ value: '', label: 'Tất cả' }, ...folders.items.map((folder) => ({ value: folder.id, label: folder.name }))]} />
            <EmptyState mood={due.length ? 'hello' : 'celebrate'} title={due.length ? `${due.length} thẻ đang chờ bạn` : 'Đã ôn xong nhóm này'} description={due.length ? 'Mỗi phiên tối đa 20 thẻ.' : 'Quay lại khi có thẻ đến hạn, hoặc luyện thêm 10 thẻ.'}>
              {due.length ? <Button variant="success" title="Bắt đầu ôn" onPress={() => setSession(buildQueue(vocabulary.items, { folderId }))} /> : <Button variant="secondary" title="Luyện thêm" onPress={() => setSession([...vocabulary.items].filter((item) => !folderId || item.folderId === folderId).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 10))} disabled={!vocabulary.items.some((item) => !folderId || item.folderId === folderId)} />}
            </EmptyState>
          </>
        )}
      </QueryBoundary>
    </Screen>
  )
}
