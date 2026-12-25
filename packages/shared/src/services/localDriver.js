import { chapters, courses, exercises, lessons, questions, users, wordSets, words } from '../data/index.js'
import { buildUserSeed, demoAdmin, demoUser } from '../data/user.js'
import { isUserCollection } from './schema.js'

const content = { words, wordSets, courses, chapters, lessons, exercises, questions, users }
const starterFolders = [{ id: 'folder-general', name: 'Từ vựng chung', color: 'primary' }]

/** Lưu trên thiết bị qua giao diện getItem/setItem (localStorage hoặc AsyncStorage). */
export function createLocalDriver({ storage, getUserId }) {
  const queues = new Map()

  const keyOf = (name) => (isUserCollection(name) ? `nuti:v1:user:${getUserId()}:${name}` : `nuti:v1:content:${name}`)

  const seedFor = (name) => {
    if (!isUserCollection(name)) return content[name]
    if ([demoUser.id, demoAdmin.id].includes(getUserId())) return buildUserSeed()[name]
    return name === 'folders' ? starterFolders : []
  }

  const read = async (key, name) => {
    const raw = await storage.getItem(key)
    if (raw) return JSON.parse(raw)
    const seed = seedFor(name)
    await storage.setItem(key, JSON.stringify(seed))
    return seed
  }

  /** Xếp hàng theo khóa để hai lần ghi liên tiếp không đè nhau. */
  const run = (name, task) => {
    const key = keyOf(name)
    const next = (queues.get(key) ?? Promise.resolve()).catch(() => {}).then(async () => {
      const items = await read(key, name)
      return task(items, (updated) => storage.setItem(key, JSON.stringify(updated)))
    })
    queues.set(key, next)
    return next
  }

  return {
    list: (name) => run(name, (items) => items),
    create: (name, item) => run(name, async (items, write) => {
      await write([item, ...items])
      return item
    }),
    update: (name, id, patch) => run(name, async (items, write) => {
      const current = items.find((item) => item.id === id)
      if (!current) throw new Error('Mục này không còn tồn tại.')
      const next = { ...current, ...patch }
      await write(items.map((item) => (item.id === id ? next : item)))
      return next
    }),
    remove: (name, id) => run(name, (items, write) => write(items.filter((item) => item.id !== id))),
    clear: (name) => run(name, (_items, write) => write([])),
  }
}
