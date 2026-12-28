import { cardStatus, cardStatusMeta, formatDate, isDue, matches, partsOfSpeech } from '@nuti/shared'
import { combine, useCollection, useNuti, usePublished } from '@nuti/shared/react'
import { EllipsisVertical, Folder, FolderPlus, Layers, Library, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { FolderDialog } from '../../components/learning/FolderDialog.jsx'
import { VocabularyDialog } from '../../components/learning/VocabularyDialog.jsx'
import { Badge, Button, Card, Chips, ConfirmDialog, Dialog, EmptyState, IconButton, IconTile, menuItem, PageHeader, Popover, QueryBoundary, SearchInput, SpeakButton } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { cn } from '../../utils/cn.js'

const statusOptions = [{ value: '', label: 'Tất cả' }, ...Object.entries(cardStatusMeta).map(([value, { label }]) => ({ value, label })), { value: 'due', label: 'Đến hạn ôn' }]

function DetailDialog({ item, folder, onEdit, onDelete, onClose }) {
  const status = cardStatusMeta[cardStatus(item)]
  return (
    <Dialog title="Chi tiết từ vựng" onClose={onClose} footer={<><Button variant="ghost" icon={Trash2} onClick={onDelete}>Xóa</Button><Button icon={Pencil} onClick={onEdit}>Sửa</Button></>}>
      <div className="flex items-start justify-between gap-3">
        <div><h3 lang="en" className="break-words text-3xl font-bold">{item.word}</h3><p className="mt-1 text-[15px] text-muted">{[item.ipa, partsOfSpeech[item.pos]].filter(Boolean).join(' · ')}</p></div>
        <SpeakButton text={item.word} />
      </div>
      <p className="mt-4 text-lg font-medium text-ink">{item.meaning}</p>
      {item.example && <div className="mt-4 rounded-control bg-sunken p-4"><p lang="en" className="font-medium text-ink">{item.example}</p><p className="mt-1 text-[15px]">{item.exampleVi}</p></div>}
      {item.note && <p className="mt-4 text-[15px]"><strong className="text-ink">Ghi chú:</strong> {item.note}</p>}
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-[15px]">
        <div><dt className="text-sm text-muted">Trạng thái</dt><dd className="mt-1"><Badge tone={status.tone}>{status.label}</Badge></dd></div>
        <div><dt className="text-sm text-muted">Ôn lần tới</dt><dd className="mt-1 font-medium text-ink">{isDue(item) ? 'Hôm nay' : formatDate(item.due)}</dd></div>
        <div><dt className="text-sm text-muted">Thư mục</dt><dd className="mt-1 font-medium text-ink">{folder?.name ?? 'Không có'}</dd></div>
        <div><dt className="text-sm text-muted">Số lần nhớ liên tiếp</dt><dd className="mt-1 font-medium text-ink">{item.reps}</dd></div>
      </dl>
    </Dialog>
  )
}

function SuggestedSets({ vocabulary }) {
  const { study } = useNuti()
  const sets = usePublished('wordSets')
  const words = usePublished('words')
  const { busy, run } = useAction()
  const owned = new Set(vocabulary.map((item) => item.word.toLowerCase()))
  const available = sets.items
    .map((set) => ({ set, missing: words.items.filter((word) => set.words.includes(word.word) && !owned.has(word.word.toLowerCase())) }))
    .filter(({ missing }) => missing.length)
  if (!available.length) return null
  const addAll = (set, missing) => run(async () => { for (const word of missing) await study.saveWord(word) }, `Đã thêm ${missing.length} từ từ bộ “${set.title}”`)
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-semibold">Bộ từ gợi ý</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{available.map(({ set, missing }) => (
        <Card key={set.id} className="flex items-center gap-4 p-5"><IconTile icon={Library} tone="secondary" /><div className="min-w-0 flex-1"><h3 className="font-semibold">{set.title}</h3><p className="text-sm">{set.description}</p></div><Button size="sm" variant="soft" disabled={busy} onClick={() => addAll(set, missing)}>Thêm {missing.length} từ</Button></Card>
      ))}</div>
    </section>
  )
}

export default function VocabularyPage() {
  usePageTitle('Từ vựng')
  const vocabulary = useCollection('vocabulary')
  const folders = useCollection('folders')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [folderId, setFolderId] = useState('')
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)
  const folderOf = (item) => folders.items.find((folder) => folder.id === item.folderId)

  const filtered = vocabulary.items.filter((item) =>
    (!folderId || item.folderId === folderId)
    && (!status || (status === 'due' ? isDue(item) : cardStatus(item) === status))
    && matches(query, item.word, item.meaning, item.note))
  const due = vocabulary.items.filter((item) => isDue(item)).length
  const mastered = vocabulary.items.filter((item) => cardStatus(item) === 'mastered').length

  const removeFolder = async (folder) => {
    for (const item of vocabulary.items.filter((entry) => entry.folderId === folder.id)) await vocabulary.collection.update(item.id, { folderId: '' })
    await folders.collection.remove(folder.id)
    if (folderId === folder.id) setFolderId('')
  }

  return (
    <QueryBoundary query={combine(vocabulary, folders)}>
      {() => (
        <>
          <PageHeader title="Từ vựng của tôi" description={`${vocabulary.items.length} từ đã lưu, ${mastered} từ đã thuộc`}>
            <Button to="/app/flashcards" variant="secondary" icon={Layers}>{due ? `Ôn ${due} thẻ` : 'Flashcard'}</Button>
            <Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Thêm từ</Button>
          </PageHeader>

          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {folders.items.map((folder) => {
              const count = vocabulary.items.filter((item) => item.folderId === folder.id).length
              const active = folder.id === folderId
              return (
                <Card key={folder.id} className={cn('relative flex items-center gap-3 p-4 transition-colors', active ? 'border-primary bg-primary-soft' : 'hover:border-line-strong')}>
                  <IconTile icon={Folder} tone={folder.color} />
                  <button type="button" aria-pressed={active} onClick={() => setFolderId(active ? '' : folder.id)} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-card">
                    <span className="block truncate font-semibold text-ink">{folder.name}</span><span className="text-sm text-muted">{count} từ</span>
                  </button>
                  <div className="relative z-10">
                    <Popover className="w-44 p-1.5" trigger={(props) => <IconButton icon={EllipsisVertical} label={`Tùy chọn thư mục ${folder.name}`} className="-mr-2" {...props} />}>
                      {(hide) => (
                        <><button type="button" className={menuItem} onClick={() => { hide(); setModal({ type: 'folder', folder }) }}><Pencil className="size-4" />Sửa</button>
                          <button type="button" className={menuItem} onClick={() => { hide(); setModal({ type: 'deleteFolder', folder }) }}><Trash2 className="size-4" />Xóa</button></>
                      )}
                    </Popover>
                  </div>
                </Card>
              )
            })}
            <button type="button" onClick={() => setModal({ type: 'folder' })} className="flex min-h-[74px] items-center justify-center gap-2 rounded-card border-2 border-dashed border-line-strong text-[15px] font-medium text-muted hover:border-primary hover:text-primary-ink"><FolderPlus className="size-5" aria-hidden />Thư mục mới</button>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SearchInput className="w-full sm:w-72" value={query} onChange={setQuery} placeholder="Tìm từ hoặc nghĩa" label="Tìm trong từ vựng" />
            <Chips label="Trạng thái học" className="min-w-0" options={statusOptions} value={status} onChange={setStatus} />
          </div>

          {filtered.length ? (
            <Card as="ul" className="divide-y divide-line">
              {filtered.map((item) => {
                const meta = cardStatusMeta[cardStatus(item)]
                return (
                  <li key={item.id} className="relative flex items-center gap-3 px-4 py-3.5 hover:bg-sunken sm:px-5">
                    <SpeakButton text={item.word} className="relative z-10" />
                    <div className="min-w-0 flex-1">
                      <button type="button" lang="en" onClick={() => setModal({ type: 'detail', item })} className="max-w-full truncate text-left font-semibold text-ink after:absolute after:inset-0">{item.word}</button>
                      <p className="truncate text-[15px]">{item.meaning}</p>
                    </div>
                    <span className="hidden w-40 truncate text-sm text-muted md:block">{folderOf(item)?.name}</span>
                    <span className="hidden w-32 text-sm text-muted lg:block">{isDue(item) ? 'Ôn hôm nay' : `Ôn ${formatDate(item.due)}`}</span>
                    <span className="flex sm:w-24"><Badge tone={meta.tone}>{meta.label}</Badge></span>
                    <span className="relative z-10 hidden sm:flex"><IconButton icon={Pencil} label={`Sửa ${item.word}`} onClick={() => setModal({ type: 'form', item })} /><IconButton icon={Trash2} label={`Xóa ${item.word}`} onClick={() => setModal({ type: 'delete', item })} /></span>
                  </li>
                )
              })}
            </Card>
          ) : vocabulary.items.length ? (
            <EmptyState title="Không có từ nào khớp" description="Thử từ khóa khác hoặc bỏ bộ lọc."><Button variant="secondary" onClick={() => { setQuery(''); setStatus(''); setFolderId('') }}>Xóa bộ lọc</Button></EmptyState>
          ) : (
            <EmptyState mood="read" title="Bắt đầu bộ từ của bạn" description="Thêm từ thủ công, lưu từ trong từ điển hoặc chọn một bộ từ gợi ý bên dưới."><Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Thêm từ đầu tiên</Button><Button variant="secondary" to="/app/dictionary">Mở từ điển</Button></EmptyState>
          )}
          <SuggestedSets vocabulary={vocabulary.items} />

          {modal?.type === 'form' && <VocabularyDialog item={modal.item} folders={folders.items} defaultFolder={folderId} onClose={close} />}
          {modal?.type === 'folder' && <FolderDialog folder={modal.folder} onClose={close} />}
          {modal?.type === 'detail' && <DetailDialog item={modal.item} folder={folderOf(modal.item)} onClose={close} onEdit={() => setModal({ type: 'form', item: modal.item })} onDelete={() => setModal({ type: 'delete', item: modal.item })} />}
          {modal?.type === 'delete' && <ConfirmDialog title="Xóa từ này?" description={`“${modal.item.word}” và lịch ôn của từ này sẽ bị xóa.`} confirmLabel="Xóa từ" success="Đã xóa từ" onConfirm={() => vocabulary.collection.remove(modal.item.id)} onClose={close} />}
          {modal?.type === 'deleteFolder' && <ConfirmDialog title="Xóa thư mục?" description={`Thư mục “${modal.folder.name}” sẽ bị xóa. Các từ bên trong vẫn được giữ lại.`} confirmLabel="Xóa thư mục" success="Đã xóa thư mục" onConfirm={() => removeFolder(modal.folder)} onClose={close} />}
        </>
      )}
    </QueryBoundary>
  )
}
