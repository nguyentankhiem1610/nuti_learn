import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { dedupe: ['react', 'react-dom'] },
  // Khi VITE_API_URL=/, web chạy trên máy dùng chung API và dữ liệu Atlas với bản Vercel.
  server: {
    proxy: {
      '/api': { target: 'https://nutilearn.vercel.app', changeOrigin: true },
    },
  },
})
