import { partsOfSpeech, wordSchema } from '@nuti/shared'
import { CrudPage } from '../../components/admin/CrudPage.jsx'
import { Badge } from '../../components/ui/index.js'
import { cefrOptions, posOptions, topicOptions } from '../../constants/options.js'

export default function ManageDictionaryPage() {
  return (
    <CrudPage title="Từ điển" description="Mục từ đã xuất bản sẽ hiện ngay trong từ điển của học viên." name="words" noun="mục từ" schema={wordSchema} publishable
      searchKeys={['word', 'meanings']} sort={(a, b) => a.word.localeCompare(b.word)}
      filters={[{ key: 'level', label: 'Mọi cấp độ', options: cefrOptions }, { key: 'topic', label: 'Mọi chủ đề', options: topicOptions }]}
      fields={[
        { name: 'word', label: 'Mục từ' }, { name: 'ipa', label: 'Phiên âm IPA' },
        { name: 'pos', label: 'Từ loại', type: 'select', options: posOptions, default: 'noun' }, { name: 'level', label: 'Cấp độ', type: 'select', options: cefrOptions, default: 'B1' },
        { name: 'topic', label: 'Chủ đề', type: 'select', options: topicOptions, default: 'Đời sống', wide: true },
        { name: 'meanings', label: 'Nghĩa tiếng Việt', type: 'lines', hint: 'Mỗi dòng một nghĩa' }, { name: 'definition', label: 'Định nghĩa tiếng Anh', type: 'textarea' },
        { name: 'example', label: 'Câu ví dụ', type: 'textarea' }, { name: 'exampleVi', label: 'Dịch câu ví dụ', type: 'textarea' },
        { name: 'synonyms', label: 'Từ đồng nghĩa', type: 'lines', hint: 'Mỗi dòng một từ' }, { name: 'antonyms', label: 'Từ trái nghĩa', type: 'lines', hint: 'Mỗi dòng một từ' },
      ]}
      columns={[
        { label: 'Từ', render: (item) => <><span lang="en">{item.word}</span><span className="block text-sm font-normal text-muted">{item.ipa}</span></> },
        { label: 'Nghĩa', render: (item) => item.meanings.join('; ') }, { label: 'Từ loại', render: (item) => partsOfSpeech[item.pos] ?? item.pos }, { label: 'Cấp độ', render: (item) => <Badge tone="secondary">{item.level}</Badge> },
      ]} />
  )
}
