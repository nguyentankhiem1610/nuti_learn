import englishUrl from '@nuti/assets/data/en-vi.db?url'
import vietnameseUrl from '@nuti/assets/data/vi-en.db?url'

const CACHE = 'nuti-dictionary'
const urls = { en: englishUrl, vi: vietnameseUrl }
const names = { en: '/en-vi', vi: '/vi-en' }

const openCache = async () => ('caches' in window ? caches.open(CACHE) : null)

async function download(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Chưa tải được từ điển.')
  return response
}

/** Hai bộ từ điển, tải một lần sau khi đăng nhập và nằm trong bộ nhớ đệm của trình duyệt. */
export const offlineDictionary = {
  async prepare() {
    const cache = await openCache()
    if (!cache) return
    for (const url of Object.values(urls)) if (!(await cache.match(url))) await cache.put(url, await download(url))
    // Từ điển bản mới có địa chỉ mới, nên các địa chỉ khác là bản cũ.
    const current = Object.values(urls).map((url) => new URL(url, window.location.href).href)
    for (const request of await cache.keys()) if (!current.includes(request.url)) await cache.delete(request)
  },
  async open(from) {
    const cache = await openCache()
    let saved = await cache?.match(urls[from])
    if (!saved) {
      try {
        saved = await download(urls[from])
        await cache?.put(urls[from], saved.clone()).catch(() => {})
      } catch (error) {
        // Vừa cập nhật web mà đang mất mạng thì dùng tạm bộ cũ còn trên máy.
        const old = (await cache?.keys())?.find((request) => request.url.includes(names[from]))
        if (!old) throw error
        saved = await cache.match(old)
      }
    }
    const bytes = new Uint8Array(await saved.arrayBuffer())
    return (offset, length) => bytes.subarray(offset, offset + length)
  },
}
