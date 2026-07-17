import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Фронтенд лежит в ./client, собирается в ./dist.
// В dev режиме Vite (порт 5173) проксирует /api на Express (порт 3001).
export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true
  }
})
