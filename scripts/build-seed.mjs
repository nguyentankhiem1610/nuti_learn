// Tạo supabase/seed.sql từ dữ liệu mẫu trong @nuti/shared. Chạy: npm run seed:sql
import { writeFileSync } from 'node:fs'
import { chapters, courses, exercises, lessons, questions, words, wordSets } from '../packages/shared/src/data/index.js'
import { tables, toRow } from '../packages/shared/src/services/schema.js'

const JSON_COLUMNS = new Set(['phrases', 'pairs'])
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`

function literal(column, value) {
  if (value === null || value === undefined) return 'default'
  if (JSON_COLUMNS.has(column)) return `${quote(JSON.stringify(value))}::jsonb`
  if (Array.isArray(value)) return value.length ? `array[${value.map(quote).join(', ')}]` : `'{}'`
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : quote(value)
}

function insert(name, items) {
  const rows = items.map(toRow)
  const columns = [...new Set(rows.flatMap(Object.keys))].filter((column) => column !== 'created_at')
  // Ứng dụng xếp mục mới trước, nên giãn created_at để giữ nguyên thứ tự gốc.
  const values = rows.map((row, index) =>
    `  (${columns.map((column) => literal(column, row[column])).join(', ')}, now() - interval '${index} minutes')`)
  const names = [...columns, 'created_at'].map((column) => `"${column}"`).join(', ')
  return `insert into public.${tables[name]} (${names}) values\n${values.join(',\n')}\non conflict (id) do nothing;\n`
}

const content = { words, wordSets, courses, chapters, exercises, lessons, questions }
const sql = ['-- Tạo tự động bằng "npm run seed:sql". Không sửa tay.', ...Object.entries(content).map(([name, items]) => insert(name, items))].join('\n\n')

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`Đã ghi supabase/seed.sql (${Object.values(content).flat().length} dòng)`)
