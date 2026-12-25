import { wordSetSchema } from '@nuti/shared'
import { useCollection } from '@nuti/shared/react'
import { CrudPage } from '../../components/admin/CrudPage.jsx'
import { difficultyOptions } from '../../constants/options.js'

export default function ManageWordSetsPage() {
  const dictionary = useCollection('words')
  const checkWords = (values) => {
    const known = new Set(dictionary.items.map((item) => item.word))
    const missing = values.words.filter((word) => !known.has(word))
    if (missing.length) throw new Error(`Chưa có trong từ điển: ${missing.join(', ')}`)
    return values
  }
  return (
    <CrudPage title="Bộ từ vựng" description="Bộ từ theo chủ đề để học viên thêm vào kho từ của mình." name="wordSets" noun="bộ từ" schema={wordSetSchema} publishable searchKeys={['title', 'description', 'words']} beforeSave={checkWords}
      filters={[{ key: 'level', label: 'Mọi trình độ', options: difficultyOptions }]}
      fields={[
        { name: 'title', label: 'Tên bộ từ' }, { name: 'level', label: 'Trình độ', type: 'select', options: difficultyOptions, default: 'Cơ bản' },
        { name: 'description', label: 'Mô tả', type: 'textarea' }, { name: 'words', label: 'Danh sách từ', type: 'lines', hint: 'Mỗi dòng một từ đã có trong từ điển' },
      ]}
      columns={[{ label: 'Bộ từ', render: (item) => item.title }, { label: 'Mô tả', render: (item) => item.description }, { label: 'Số từ', render: (item) => item.words.length }, { label: 'Trình độ', render: (item) => item.level }]} />
  )
}
