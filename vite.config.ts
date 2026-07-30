import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      // Local dev: serve the Vite entry, not the GitHub Pages redirect.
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
  // Relative paths so the app works under /Onboarded/docs/ after the root redirect.
  base: './',
  build: {
    rollupOptions: {
      input: path.resolve(rootDir, 'index.dev.html'),
    },
  },
  // Silence unused when command is only used for clarity in comments
  ...(command === 'serve' ? {} : {}),
}))
