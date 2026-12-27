// Giữ giao diện Nuti trên máy để mở được khi mất mạng. vite.config.js điền danh sách tệp lúc build.
// Dữ liệu (/api) không đi qua đây. Từ điển nằm riêng, xem src/services/offlineDictionary.js.
const CACHE = 'nuti-app-__VERSION__'
const FILES = __FILES__
const known = new Set(FILES)

async function install() {
  const cache = await caches.open(CACHE)
  await Promise.all(FILES.map(async (file) => {
    // Tên tệp trong /assets/ đổi theo nội dung, nên bản đã có trên máy vẫn dùng được.
    const saved = file.startsWith('/assets/') && await caches.match(file)
    const response = saved || await fetch(file, { cache: 'reload' })
    if (!response.ok) throw new Error(`Không tải được ${file}`)
    await cache.put(file, response)
  }))
}

async function activate() {
  const names = await caches.keys()
  await Promise.all(names.filter((name) => name.startsWith('nuti-app-') && name !== CACHE).map((name) => caches.delete(name)))
  await self.clients.claim()
}

// Có mạng thì luôn lấy trang mới nhất. Mất mạng hoặc mạng treo quá 5 giây thì mở bản trên máy.
async function openPage(request) {
  const online = fetch(request)
  const saved = await caches.match('/')
  if (!saved) return online
  const slow = new Promise((resolve) => { setTimeout(() => resolve(saved.clone()), 5000) })
  return Promise.race([online.catch(() => saved.clone()), slow])
}

self.addEventListener('install', (event) => event.waitUntil(install()))
self.addEventListener('activate', (event) => event.waitUntil(activate()))
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  if (request.mode === 'navigate') event.respondWith(openPage(request))
  else if (known.has(url.pathname)) event.respondWith(caches.match(url.pathname).then((saved) => saved || fetch(request)))
})
