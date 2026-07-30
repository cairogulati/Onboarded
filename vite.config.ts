import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // Project Pages URL: https://<user>.github.io/Onboarded/
  // Local `npm run dev` stays at http://localhost:5173/
  base: command === 'serve' ? '/' : '/Onboarded/',
}))
