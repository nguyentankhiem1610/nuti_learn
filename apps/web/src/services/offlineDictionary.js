import dictionaryUrl from '@nuti/assets/data/en-vi.db?url'

const CACHE = 'nuti-dictionary'
const supported = 'caches' in window

/** Từ điển khoảng 3,4 MB, tải một lần sau khi đăng nhập và nằm trong bộ nhớ đệm của trình duyệt. */
export const offlineDictionary = supported ? {
  async prepare() {
    const cache = await caches.open(CACHE)
    if (!(await cache.match(dictionaryUrl))) await cache.add(dictionaryUrl)
    // Từ điển bản mới có địa chỉ mới, nên các địa chỉ khác là bản cũ.
    const current = new URL(dictionaryUrl, window.location.href).href
    for (const request of await cache.keys()) if (request.url !== current) await cache.delete(request)
  },
  async open() {
    const cache = await caches.open(CACHE)
    // Vừa cập nhật web mà chưa kịp tải bản mới thì dùng tạm bản đang có.
    const saved = (await cache.match(dictionaryUrl)) ?? (await cache.matchAll())[0]
    if (!saved) throw new Error('Chưa tải từ điển về máy.')
    const bytes = new Uint8Array(await saved.arrayBuffer())
    return (offset, length) => bytes.subarray(offset, offset + length)
  },
} : undefined
