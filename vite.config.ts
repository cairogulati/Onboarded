import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

// Repo Pages URL: https://cairogulati.github.io/Onboarded/
const PAGES_BASE = '/Onboarded/'

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'dev-entry',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/' || req.url === '/index.html') {
            req.url = '/index.dev.html'
          }
          next()
        })
      },
    },
  ],
  base: command === 'serve' ? '/' : PAGES_BASE,
  build: {
    rollupOptions: {
      input: path.resolve(rootDir, 'index.dev.html'),
    },
  },
}))
