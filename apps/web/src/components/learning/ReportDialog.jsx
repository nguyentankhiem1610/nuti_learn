import { useNuti } from '@nuti/shared/react'
import { useState } from 'react'
import { useAction } from '../../hooks/useAction.js'
import { Button, Dialog, Textarea, TextField } from '../ui/index.js'

/** Gửi bản dịch đúng cho quản trị viên. Chưa duyệt thì chưa ai thấy thay đổi. */
export function ReportDialog({ text, result, from, onClose }) {
  const { reports } = useNuti()
  const { busy, run } = useAction()
  const [suggestion, setSuggestion] = useState(result)
  const [note, setNote] = useState('')
  const value = suggestion.trim()
  const submit = async (event) => {
    event.preventDefault()
    if ((await run(() => reports.send({ text, from, result, suggestion: value, note }), 'Đã gửi. Cảm ơn bạn đã góp ý!')).ok) onClose()
  }
  return (
    <Dialog title="Báo dịch sai" description="Quản trị viên sẽ đọc câu này và bản sửa của bạn. Khi được duyệt, mọi người sẽ thấy bản dịch mới." onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Hủy</Button><Button type="submit" form="report-form" loading={busy} disabled={!value || value === result.trim()}>Gửi</Button></>}>
      <form id="report-form" onSubmit={submit} className="space-y-5">
        <div><div className="text-sm font-medium text-ink">Câu gốc</div><p lang={from} className="mt-1.5 max-h-32 overflow-y-auto whitespace-pre-wrap rounded-control bg-sunken p-3 text-[15px]">{text}</p></div>
        <TextField as={Textarea} label="Bản dịch đúng" hint="Sửa lại bản dịch này cho đúng" value={suggestion} maxLength={5000} onChange={(event) => setSuggestion(event.target.value)} />
        <TextField as={Textarea} rows={2} label="Ghi chú (không bắt buộc)" value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} />
      </form>
    </Dialog>
  )
}
