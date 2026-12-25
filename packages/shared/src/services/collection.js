import { createId } from '../utils/text.js'

/**
 * Một tập dữ liệu có trạng thái tải, dùng được với mọi giao diện.
 * Driver quyết định dữ liệu nằm ở đâu (thiết bị hay Supabase).
 */
export function createCollection(name, driver) {
  const initial = { status: 'idle', items: [], error: null }
  const listeners = new Set()
  let state = initial
  let loading = null
  let version = 0

  const set = (next) => {
    state = { ...state, ...next }
    for (const listener of listeners) listener()
  }

  const load = () => {
    if (loading) return loading
    const started = version
    set({ status: state.status === 'ready' ? 'ready' : 'loading', error: null })
    loading = driver.list(name)
      .then((items) => { if (started === version) set({ status: 'ready', items }) })
      .catch((error) => { if (started === version) set({ status: 'error', error }) })
      .finally(() => { if (started === version) loading = null })
    return loading
  }

  const ensure = async () => {
    if (state.status !== 'ready') await load()
    if (state.status === 'error') throw state.error
  }

  const api = {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => state,
    load,
    /** Quên dữ liệu đang giữ, dùng khi đổi người dùng. */
    reset() {
      version += 1
      loading = null
      set(initial)
    },
    async create(values) {
      await ensure()
      const item = await driver.create(name, { id: createId(), createdAt: new Date().toISOString(), ...values })
      set({ items: [item, ...state.items] })
      return item
    },
    async update(id, patch) {
      await ensure()
      const item = await driver.update(name, id, patch)
      set({ items: state.items.map((current) => (current.id === id ? item : current)) })
      return item
    },
    async save(id, values) {
      await ensure()
      return state.items.some((item) => item.id === id) ? api.update(id, values) : api.create({ id, ...values })
    },
    async remove(id) {
      await ensure()
      await driver.remove(name, id)
      set({ items: state.items.filter((item) => item.id !== id) })
    },
    async clear() {
      await driver.clear(name)
      set({ status: 'ready', items: [] })
    },
  }
  return api
}
