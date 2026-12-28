import { matches } from '@nuti/shared'
import { combine, useCollection, useNuti } from '@nuti/shared/react'
import { ChevronLeft, ChevronRight, CloudOff, Pencil, Plus, Rocket, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { contentStatusMeta, publishedMessage } from '../../constants/options.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { Badge, Button, Card, ConfirmDialog, EmptyState, IconButton, PageHeader, QueryBoundary, SearchInput, Select } from '../ui/index.js'
import { EntityDialog } from './EntityDialog.jsx'

const PAGE_SIZE = 10

/** Bài học cũ chưa có trạng thái thì học viên vẫn đang thấy, nên hiện là đã xuất bản. */
export const statusOf = (item) => item.status ?? 'published'
export const StatusBadge = ({ status }) => <Badge tone={contentStatusMeta[status]?.tone}>{contentStatusMeta[status]?.label ?? status}</Badge>

/**
 * Bảng quản lý dùng chung: tìm, lọc, phân trang, thêm, sửa, xóa, xuất bản.
 * columns: [{ label, render, className }], cột đầu là tên mục.
 * filters: [{ key, label, options, test? }].
 * newStatus: trạng thái của mục mới thêm, mặc định là bản nháp.
 */
export function CrudSection({ name, noun, fields, schema, columns, searchKeys, filters = [], defaults, beforeSave = (values) => values, publishable, newStatus = () => 'draft', canCreate = true, canRemove = true, removeNote, sort, heading }) {
  const query = useCollection(name)
  const { content } = useNuti()
  const { busy, run } = useAction()
  const [search, setSearch] = useState('')
  const [active, setActive] = useState({})
  const [page, setPage] = useState(0)
  const [modal, setModal] = useState(null)

  const allFilters = publishable ? [...filters, { key: 'status', label: 'Mọi trạng thái', test: (item, value) => statusOf(item) === value, options: Object.entries(contentStatusMeta).map(([value, { label }]) => ({ value, label })) }] : filters
  const rows = query.items.filter((item) =>
    matches(search, ...searchKeys.map((key) => [item[key]].flat().join(' ')))
    && allFilters.every(({ key, test = (entry, value) => entry[key] === value }) => !active[key] || test(item, active[key])))
  if (sort) rows.sort(sort)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)

  const save = (values) => {
    const data = beforeSave(values, modal.item)
    if (modal.item) return query.collection.update(modal.item.id, { ...data, ...(publishable && { updatedAt: new Date().toISOString() }) })
    return query.collection.create({ ...defaults, ...(publishable && { status: newStatus(data), updatedAt: new Date().toISOString() }), ...data })
  }
  const formFields = typeof fields === 'function' ? fields(active) : fields
  const formSchema = publishable ? schema.omit({ status: true }) : schema

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {heading && <h2 className="mr-auto text-lg font-semibold">{heading}</h2>}
        <SearchInput className="w-full sm:w-64" value={search} onChange={(value) => { setSearch(value); setPage(0) }} placeholder={`Tìm ${noun}`} label={`Tìm ${noun}`} />
        {allFilters.map(({ key, label, options }) => <Select key={key} aria-label={label} className="w-auto! max-w-56" placeholder={label} options={options} value={active[key] ?? ''} onChange={(event) => { setActive({ ...active, [key]: event.target.value }); setPage(0) }} />)}
        {canCreate && <Button icon={Plus} className={heading ? '' : 'sm:ml-auto'} onClick={() => setModal({ type: 'form' })}>Thêm {noun}</Button>}
      </div>
      <QueryBoundary query={combine(query)}>
        {() => rows.length ? (
          <Card className="overflow-hidden">
            <div className="relative overflow-x-auto">
              <table className="w-full text-left text-[15px]">
                <thead><tr className="border-b-2 border-line bg-sunken text-sm text-muted">
                  {columns.map((column) => <th key={column.label} scope="col" className={`whitespace-nowrap px-5 py-3 font-medium ${column.className ?? ''}`}>{column.label}</th>)}
                  {publishable && <th scope="col" className="px-5 py-3 font-medium">Trạng thái</th>}
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Thao tác</span></th>
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {visible.map((item) => (
                    <tr key={item.id} className="hover:bg-sunken">
                      {columns.map((column, index) => <td key={column.label} className={`px-5 py-3.5 ${index ? '' : 'min-w-52 font-semibold text-ink'} ${column.className ?? ''}`}>{column.render(item)}</td>)}
                      {publishable && <td className="px-5 py-3.5"><StatusBadge status={statusOf(item)} /></td>}
                      <td className="px-3 py-2"><div className="flex justify-end">
                        {publishable && <IconButton disabled={busy} icon={statusOf(item) === 'published' ? CloudOff : Rocket} label={statusOf(item) === 'published' ? 'Gỡ về bản nháp' : 'Xuất bản'} onClick={() => run(() => content.setStatus(name, item, statusOf(item) === 'published' ? 'draft' : 'published'), statusOf(item) === 'published' ? 'Đã gỡ về bản nháp' : publishedMessage)} />}
                        <IconButton icon={Pencil} label="Sửa" onClick={() => setModal({ type: 'form', item })} />
                        {(typeof canRemove === 'function' ? canRemove(item) : canRemove) && <IconButton icon={Trash2} label="Xóa" onClick={() => setModal({ type: 'delete', item })} />}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-line px-5 py-2 text-sm text-muted"><span>{rows.length} mục</span>
              {pages > 1 && <div className="flex items-center gap-1"><IconButton icon={ChevronLeft} label="Trang trước" disabled={current === 0} onClick={() => setPage(current - 1)} /><span className="tabular">{current + 1}/{pages}</span><IconButton icon={ChevronRight} label="Trang sau" disabled={current === pages - 1} onClick={() => setPage(current + 1)} /></div>}</div>
          </Card>
        ) : query.items.length ? <Card><EmptyState title="Không có mục nào khớp" description="Thử từ khóa khác hoặc bỏ bộ lọc."><Button variant="secondary" onClick={() => { setSearch(''); setActive({}) }}>Xóa bộ lọc</Button></EmptyState></Card>
          : <Card><EmptyState mood="read" title={`Chưa có ${noun} nào`} description={canCreate ? `Thêm ${noun} đầu tiên để bắt đầu.` : undefined} /></Card>}
      </QueryBoundary>
      {modal?.type === 'form' && <EntityDialog title={modal.item ? `Sửa ${noun}` : `Thêm ${noun}`} fields={formFields} schema={formSchema} item={modal.item} onSave={save} onClose={() => setModal(null)} />}
      {modal?.type === 'delete' && <ConfirmDialog title={`Xóa ${noun} này?`} description={`“${modal.item.title ?? modal.item.word ?? modal.item.name ?? modal.item.prompt}” sẽ bị xóa vĩnh viễn. ${removeNote ?? ''}`} success="Đã xóa" onConfirm={() => content.remove(name, modal.item.id)} onClose={() => setModal(null)} />}
    </>
  )
}

export function CrudPage({ title, description, ...props }) {
  usePageTitle(title)
  return <><PageHeader title={title} description={description} /><CrudSection {...props} /></>
}
