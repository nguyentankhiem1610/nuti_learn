import { documentTypes, wakingHint } from '@nuti/shared'
import { useNuti, useSlow } from '@nuti/shared/react'
import { ArrowLeftRight, CircleCheck, Download, FileText, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { cn } from '../../utils/cn.js'
import { Button, Card, EmptyState, IconButton, IconTile, Progress } from '../ui/index.js'

const names = { en: 'Tiếng Anh', vi: 'Tiếng Việt' }
const accept = Object.keys(documentTypes).join(',')

export function DocumentTranslator() {
  const { documents } = useNuti()
  const { busy, run } = useAction()
  const [job, setJob] = useState(null)
  const waking = useSlow(Boolean(job) && job.status === 'queued' && !job.id)
  const picker = useRef(null)
  const turn = useRef(0)
  const [from, setFrom] = useState('en')
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const to = from === 'en' ? 'vi' : 'en'
  useEffect(() => () => { turn.current = -1 }, [])

  if (!documents) return <Card><EmptyState title="Chưa có máy chủ dịch tệp" description="Chạy máy chủ trong thư mục server, rồi đặt VITE_TRANSLATE_URL trong apps/web/.env." /></Card>

  const choose = (next) => { if (next && !busy) { setFile(next); setJob(null); documents.prepare() } }
  const start = async () => {
    const current = ++turn.current
    setJob({ status: 'queued', done: 0, total: 0 })
    const { ok, result } = await run(() => documents.translate({
      file, name: file.name, from, to,
      onProgress: (next) => { if (turn.current === current) setJob(next) },
      isCancelled: () => turn.current !== current,
    }))
    if (turn.current === current) setJob(ok ? result : null)
  }
  const cancel = () => { turn.current += 1; setJob(null) }
  const save = () => run(async () => {
    const { url, headers } = await documents.download(job.id)
    const response = await fetch(url, { headers })
    if (!response.ok) throw new Error('Bản dịch không còn trên máy chủ. Hãy dịch lại tệp.')
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await response.blob()), download: job.name })
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  })

  const done = job?.status === 'done'
  const running = job && !done
  const percent = job?.total ? Math.round((job.done / job.total) * 100) : 0

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-[15px] font-semibold text-ink">
        <span className="w-24 text-center">{names[from]}</span>
        <IconButton icon={ArrowLeftRight} label="Đổi chiều dịch" disabled={busy} onClick={() => { setFrom(to); setJob(null) }} className="border border-line" />
        <span className="w-24 text-center">{names[to]}</span>
      </div>
      <div className="p-5">
        <input ref={picker} type="file" accept={accept} className="hidden" aria-label="Tệp cần dịch" onChange={(event) => { choose(event.target.files[0]); event.target.value = '' }} />
        {!file ? (
          <button type="button" onClick={() => picker.current.click()}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)}
            onDrop={(event) => { event.preventDefault(); setDragging(false); choose(event.dataTransfer.files[0]) }}
            className={cn('flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-control border-2 border-dashed p-6 text-center transition-colors', dragging ? 'border-primary bg-primary-soft' : 'border-line-strong hover:border-primary hover:bg-sunken')}>
            <IconTile icon={Upload} className="size-12" />
            <span className="font-semibold text-ink">Chọn tệp hoặc kéo thả vào đây</span>
            <span className="text-sm text-muted">PDF, Word (.docx, .doc) hoặc .txt</span>
          </button>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-4">
              <IconTile icon={done ? CircleCheck : FileText} tone={done ? 'secondary' : 'primary'} className="size-12" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-semibold text-ink">{done ? job.name : file.name}</p>
                <p aria-live="polite" className="text-sm text-muted">
                  {done ? 'Đã dịch xong' : !job ? `${(file.size / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB` : job.total ? `Đã dịch ${job.done}/${job.total} đoạn` : waking ? wakingHint : 'Đang chuẩn bị tệp'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {running ? <Button variant="secondary" onClick={cancel}>Hủy</Button>
                  : <Button variant="secondary" onClick={() => picker.current.click()}>Chọn tệp khác</Button>}
                {done ? <Button icon={Download} loading={busy} onClick={save}>Tải bản dịch</Button>
                  : !running && <Button onClick={start}>Dịch tệp</Button>}
              </div>
            </div>
            {running && <Progress value={percent} label="Tiến độ dịch tệp" className="mt-5" />}
            {done && job.skipped > 0 && <p className="mt-4 rounded-control bg-warning-soft p-3.5 text-[15px] text-warning-ink">Còn {job.skipped} đoạn chưa dịch được và được giữ nguyên.</p>}
            {done && job.scanned > 0 && <p className="mt-4 rounded-control bg-warning-soft p-3.5 text-[15px] text-warning-ink">Có {job.scanned} trang là ảnh scan nên chưa được dịch.</p>}
          </>
        )}
        <p className="mt-4 text-sm text-muted">Giữ trang này mở trong lúc dịch. Bố cục được giữ gần giống bản gốc. Tệp được xóa khỏi máy chủ sau khoảng một giờ. Hãy đọc lại bản dịch trước khi dùng cho việc quan trọng.</p>
      </div>
    </Card>
  )
}
