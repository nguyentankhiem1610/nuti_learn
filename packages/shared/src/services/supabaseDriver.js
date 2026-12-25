import { fromRow, isUserCollection, tables, toRow } from './schema.js'

const PAGE = 1000

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

/** Quyền đọc và ghi do Row Level Security quyết định, xem supabase/migrations. */
export function createSupabaseDriver({ client, getUserId }) {
  const owned = (query, name) => (isUserCollection(name) ? query.eq('user_id', getUserId()) : query)

  return {
    async list(name) {
      const rows = []
      for (let from = 0; ; from += PAGE) {
        const page = unwrap(await owned(client.from(tables[name]).select('*'), name)
          .order('created_at', { ascending: false }).order('id').range(from, from + PAGE - 1))
        rows.push(...page)
        if (page.length < PAGE) return rows.map(fromRow)
      }
    },
    create: async (name, item) => fromRow(unwrap(await client.from(tables[name]).insert(toRow(item)).select().single())),
    update: async (name, id, patch) =>
      fromRow(unwrap(await owned(client.from(tables[name]).update(toRow(patch)).eq('id', id), name).select().single())),
    async remove(name, id) {
      unwrap(await owned(client.from(tables[name]).delete().eq('id', id), name))
    },
    async clear(name) {
      if (!isUserCollection(name)) throw new Error('Chỉ xóa được dữ liệu của chính bạn.')
      unwrap(await client.from(tables[name]).delete().eq('user_id', getUserId()))
    },
  }
}
