import { documentTypes, wakingHint } from '@nuti/shared'
import { useNuti, useSlow } from '@nuti/shared/react'
import * as DocumentPicker from 'expo-document-picker'
import { Directory, File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { FileText, Share2, Upload } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { useAction } from '../../hooks/useAction.js'
import { Button, Card, EmptyState, IconTile, Progress, Row, Text } from '../ui/index.js'

const extensionOf = (name) => name.slice(name.lastIndexOf('.')).toLowerCase()

export function DocumentTranslator({ from, to }) {
  const { documents } = useNuti()
  const { busy, run } = useAction()
  const [job, setJob] = useState(null)
  const waking = useSlow(Boolean(job) && job.status === 'queued' && !job.id)
  const turn = useRef(0)
  const [file, setFile] = useState(null)
  useEffect(() => () => { turn.current = -1 }, [])
  // Đổi chiều dịch thì bản dịch cũ không còn đúng chiều đang chọn.
  useEffect(() => { turn.current += 1; setJob(null) }, [from])

  if (!documents) return <EmptyState title="Chưa có máy chủ dịch tệp" description="Đặt EXPO_PUBLIC_TRANSLATE_URL trong apps/mobile/.env rồi mở lại ứng dụng." />

  const choose = () => run(async () => {
    const picked = await DocumentPicker.getDocumentAsync({ type: Object.values(documentTypes) })
    if (picked.canceled) return
    const [{ name, uri }] = picked.assets
    if (!documentTypes[extensionOf(name)]) throw new Error('Hãy chọn tệp PDF, Word hoặc .txt.')
    setFile({ name, uri })
    documents.prepare()
    setJob(null)
  })
  const start = async () => {
    const current = ++turn.current
    setJob({ status: 'queued', done: 0, total: 0 })
    const { ok, result } = await run(() => documents.translate({
      file: new File(file.uri), name: file.name, from, to,
      onProgress: (next) => { if (turn.current === current) setJob(next) },
      isCancelled: () => turn.current !== current,
    }))
    if (turn.current === current) setJob(ok ? result : null)
  }
  const cancel = () => { turn.current += 1; setJob(null) }
  const share = () => run(async () => {
    const { url, headers } = await documents.download(job.id)
    const folder = new Directory(Paths.cache, 'translations')
    folder.create({ idempotent: true, intermediates: true })
    const saved = await File.downloadFileAsync(url, new File(folder, job.name.replace(/[%#?/]/g, '_')), { headers, idempotent: true })
    await Sharing.shareAsync(saved.uri, { mimeType: documentTypes[extensionOf(job.name)], dialogTitle: 'Lưu hoặc chia sẻ bản dịch' })
  })

  const done = job?.status === 'done'
  const running = job && !done
  const status = done ? 'Đã dịch xong' : !job ? 'Sẵn sàng dịch' : job.total ? `Đã dịch ${job.done}/${job.total} đoạn` : waking ? wakingHint : 'Đang chuẩn bị tệp'

  return (
    <Card style={{ gap: 16 }}>
      {file ? (
        <>
          <Row><IconTile icon={FileText} /><View style={{ flex: 1 }}><Text weight="semibold" color="ink" numberOfLines={2}>{done ? job.name : file.name}</Text><Text size="sm" color="muted" accessibilityLiveRegion="polite">{status}</Text></View></Row>
          {running && <Progress value={job.total ? Math.round((job.done / job.total) * 100) : 0} label="Tiến độ dịch tệp" />}
          {done && job.skipped > 0 && <Text size="sm" color="warningInk">Còn {job.skipped} đoạn chưa dịch được và được giữ nguyên.</Text>}
          {done && job.scanned > 0 && <Text size="sm" color="warningInk">Có {job.scanned} trang là ảnh scan nên chưa được dịch.</Text>}
          {running ? <Button title="Hủy" variant="secondary" onPress={cancel} />
            : done ? <Button title="Lưu hoặc chia sẻ" icon={Share2} loading={busy} onPress={share} /> : <Button title="Dịch tệp" loading={busy} onPress={start} />}
          {!running && <Button title="Chọn tệp khác" variant="secondary" disabled={busy} onPress={choose} />}
        </>
      ) : (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <IconTile icon={Upload} size={52} />
          <Text color="muted" align="center">PDF, Word (.docx, .doc) hoặc .txt</Text>
          <Button title="Chọn tệp" loading={busy} onPress={choose} style={{ alignSelf: 'stretch' }} />
        </View>
      )}
      <Text size="sm" color="muted">Giữ ứng dụng mở trong lúc dịch. Tệp được xóa khỏi máy chủ sau khoảng một giờ.</Text>
    </Card>
  )
}
