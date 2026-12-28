import { createContext, createElement, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { defaultSettings } from '../data/user.js'
import { computeStats } from '../logic/stats.js'

const NutiContext = createContext(null)

/** Hook không phụ thuộc DOM hay React Native, nên cả hai ứng dụng dùng chung. */
export function NutiProvider({ client, children }) {
  useEffect(() => { client.auth.init() }, [client])
  return createElement(NutiContext.Provider, { value: client }, children)
}

export function useNuti() {
  const client = useContext(NutiContext)
  if (!client) throw new Error('useNuti phải nằm trong NutiProvider')
  return client
}

export function useAuth() {
  const { auth, mode } = useNuti()
  const state = useSyncExternalStore(auth.subscribe, auth.getSnapshot, auth.getSnapshot)
  return { ...state, auth, mode }
}

/** Các cách đăng nhập khác mà máy chủ đã bật, ví dụ ['google', 'facebook']. */
export function useProviders() {
  const { auth } = useNuti()
  const [providers, setProviders] = useState([])
  useEffect(() => {
    let active = true
    auth.listProviders().then((list) => { if (active) setProviders(list) })
    return () => { active = false }
  }, [auth])
  return providers
}

export function useCollection(name) {
  const collection = useNuti().collections[name]
  const state = useSyncExternalStore(collection.subscribe, collection.getSnapshot, collection.getSnapshot)
  useEffect(() => {
    if (state.status === 'idle') collection.load()
  }, [collection, state.status])
  return {
    ...state,
    loading: state.status === 'idle' || state.status === 'loading',
    collection,
  }
}

/** Gộp trạng thái của nhiều tập dữ liệu để trang chỉ cần một lần kiểm tra. */
export function combine(...queries) {
  return {
    loading: queries.some((query) => query.loading),
    error: queries.find((query) => query.error)?.error ?? null,
    retry: () => queries.filter((query) => query.error).forEach((query) => query.collection.load()),
  }
}

export function usePublished(name) {
  const query = useCollection(name)
  const items = useMemo(() => query.items.filter((item) => item.status === 'published'), [query.items])
  return { ...query, items }
}

export function useSettings() {
  const query = useCollection('settings')
  const settings = useMemo(() => ({ ...defaultSettings, bio: '', ...query.items[0] }), [query.items])
  return { ...query, settings, save: (patch) => query.collection.save('settings', query.items.length ? patch : { ...settings, ...patch }) }
}

export function useStats() {
  const activities = useCollection('activities')
  const vocabulary = useCollection('vocabulary')
  const { settings, ...settingsQuery } = useSettings()
  const stats = useMemo(
    () => computeStats({ activities: activities.items, vocabulary: vocabulary.items, settings }),
    [activities.items, vocabulary.items, settings],
  )
  return { ...combine(activities, vocabulary, settingsQuery), stats }
}

/** true khi một việc đã chạy quá `delay`, để báo người dùng rằng máy chủ đang khởi động. */
export function useSlow(active, delay = 4000) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!active) return undefined
    const timer = setTimeout(() => setSlow(true), delay)
    return () => { clearTimeout(timer); setSlow(false) }
  }, [active, delay])
  return active && slow
}

const emptySearch = { status: 'idle', total: 0, items: [], next: null }

/**
 * Tìm trong bộ từ điển lớn, từng trang một. `from` là 'en' hoặc 'vi'.
 * `pos` lọc theo từ loại. `enabled` là false thì không tìm.
 */
export function useDictionarySearch(query, { from = 'en', pos = '', enabled = true, limit = 30, delay = 200 } = {}) {
  const { searchDictionary } = useNuti()
  const text = query.trim()
  const active = Boolean(searchDictionary) && enabled
  const id = `${from}|${pos}|${limit}|${text}`
  const [state, setState] = useState({ id: '', ...emptySearch })
  const latest = useRef('')
  const options = useMemo(() => ({ limit, accept: (entry) => !pos || entry.entries.some((item) => item.pos === pos) }), [limit, pos])

  useEffect(() => {
    latest.current = active ? id : ''
    if (!active) return undefined
    const timer = setTimeout(async () => {
      try {
        const page = await searchDictionary(from, text, options)
        if (latest.current === id) setState({ id, status: 'ready', ...page })
      } catch {
        if (latest.current === id) setState({ id, ...emptySearch, status: 'error' })
      }
    }, text ? delay : 0)
    return () => clearTimeout(timer)
  }, [searchDictionary, active, id, from, text, options, delay])

  if (!active) return { ...emptySearch, loadMore: undefined }
  const current = state.id === id
  const loadMore = async () => {
    if (!current || !state.next || state.status !== 'ready') return
    setState((value) => ({ ...value, status: 'more' }))
    try {
      const page = await searchDictionary(from, text, { ...options, cursor: state.next })
      if (latest.current === id) setState((value) => ({ ...value, status: 'ready', items: [...value.items, ...page.items], next: page.next }))
    } catch {
      if (latest.current === id) setState((value) => ({ ...value, status: 'ready' }))
    }
  }
  // Đang gõ tiếp thì giữ kết quả cũ trên màn hình để đỡ nhấp nháy.
  return { ...state, status: current ? state.status : 'loading', loadMore }
}

/** Tra một từ trong bộ từ điển lớn trên máy chủ, đợi người dùng ngừng gõ rồi mới hỏi. */
export function useLookup(query, from = 'en', delay = 400) {
  const { lookup } = useNuti()
  const text = query.trim()
  const [found, setFound] = useState({ text: '', result: null })
  useEffect(() => {
    if (!text) return undefined
    let active = true
    const timer = setTimeout(async () => {
      const result = await lookup({ text, from })
      if (active) setFound({ text, result })
    }, delay)
    return () => { active = false; clearTimeout(timer) }
  }, [lookup, text, from, delay])
  return text && found.text === text ? found.result : null
}
