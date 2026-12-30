import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Tạo sw.js với danh sách mọi tệp giao diện vừa build, để web mở được khi mất mạng. Ảnh bài học chỉ tải khi làm bài. */
function offlineApp() {
  let outDir
  return {
    name: 'nuti-offline-app',
    apply: 'build',
    configResolved: (config) => { outDir = resolve(config.root, config.build.outDir) },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== 'sw.js' && !entry.name.endsWith('.db'))
        .map((entry) => join(entry.parentPath, entry.name))
        .filter((file) => !file.startsWith(join(outDir, 'toeic')))
        .sort()
      const template = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8')
      const hash = createHash('sha256').update(template)
      for (const file of files) hash.update(file.slice(outDir.length)).update(readFileSync(file))
      const urls = files.map((file) => file.slice(outDir.length).replaceAll('\\', '/').replace(/^\/index\.html$/, '/'))
      writeFileSync(join(outDir, 'sw.js'), template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(urls)))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), offlineApp()],
  resolve: { dedupe: ['react', 'react-dom'] },
  // Khi VITE_API_URL=/, web chạy trên máy dùng chung API và dữ liệu Atlas với bản Vercel.
  server: {
    proxy: {
      '/api': { target: 'https://nutilearn.vercel.app', changeOrigin: true },
    },
  },
})
