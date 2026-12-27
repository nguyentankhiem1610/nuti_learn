import { formatDate, reportStatuses } from '@nuti/shared'
import { useNuti } from '@nuti/shared/react'
import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Badge, Button, Card, EmptyState, PageHeader, QueryBoundary, Tabs, Textarea, TextField } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

function Report({ item, onChange }) {
  const { reports } = useNuti()
  const { busy, run } = useAction()
  const [suggestion, setSuggestion] = useState(item.suggestion)
  const review = async (status, message) => {
    const { ok, result } = await run(() => reports.review(item.id, { status, suggestion }), message)
    if (ok) onChange(result)
  }
  const status = reportStatuses[item.status]
  return (
    <li className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted"><Badge>{item.from === 'en' ? 'Anh → Việt' : 'Việt → Anh'}</Badge><Badge tone={status.tone}>{status.label}</Badge>{item.userName}, {formatDate(item.createdAt)}</div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><div className="text-sm font-medium text-ink">Câu gốc</div><p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] font-medium text-ink">{item.source}</p>
          <div className="mt-3 text-sm font-medium text-ink">Bản dịch bị báo sai</div><p className="mt-1.5 whitespace-pre-wrap break-words text-[15px]">{item.result || 'Không có'}</p></div>
        <TextField as={Textarea} label="Bản dịch đúng" hint="Bạn có thể sửa trước khi duyệt" value={suggestion} maxLength={5000} onChange={(event) => setSuggestion(event.target.value)} />
      </div>
      {item.note && <p className="text-[15px]">Ghi chú: {item.note}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        {item.status !== 'rejected' && <Button size="sm" variant="secondary" icon={X} disabled={busy} onClick={() => review('rejected', item.status === 'approved' ? 'Đã gỡ bản dịch' : 'Đã bỏ qua báo cáo')}>{item.status === 'approved' ? 'Gỡ bản dịch này' : 'Không dùng'}</Button>}
        <Button size="sm" icon={Check} disabled={busy || !suggestion.trim() || (item.status === 'approved' && suggestion.trim() === item.suggestion)} onClick={() => review('approved', 'Đã duyệt, mọi người sẽ thấy bản dịch này')}>{item.status === 'approved' ? 'Cập nhật' : 'Duyệt'}</Button>
      </div>
    </li>
  )
}

export default function ManageReportsPage() {
  usePageTitle('Báo dịch sai')
  const { reports } = useNuti()
  const [state, setState] = useState({ items: [], loading: Boolean(reports), error: null })
  const [tab, setTab] = useState('pending')
  const load = useCallback(() => {
    if (!reports) return
    reports.list().then((items) => setState({ items, loading: false, error: null }), (error) => setState({ items: [], loading: false, error }))
  }, [reports])
  useEffect(load, [load])
  const retry = () => { setState({ items: [], loading: true, error: null }); load() }
  const change = (next) => setState((current) => ({ ...current, items: current.items.map((item) => (item.id === next.id ? next : item)) }))
  const count = (status) => state.items.filter((item) => item.status === status).length
  const shown = state.items.filter((item) => item.status === tab)

  return (
    <>
      <PageHeader title="Báo dịch sai" description="Bản sửa chỉ thay cho mọi người sau khi bạn duyệt." />
      <Tabs label="Trạng thái" value={tab} onChange={setTab} options={Object.entries(reportStatuses).map(([value, { label }]) => ({ value, label: `${label} (${count(value)})` }))} />
      <QueryBoundary query={{ ...state, retry }}>
        {() => shown.length ? <Card as="ul" className="divide-y divide-line">{shown.map((item) => <Report key={`${item.id}-${item.reviewedAt ?? ''}`} item={item} onChange={change} />)}</Card>
          : <Card><EmptyState mood="celebrate" title={reports ? 'Không có báo cáo nào ở mục này' : 'Bản dùng thử không nhận báo cáo'} /></Card>}
      </QueryBoundary>
    </>
  )
}
