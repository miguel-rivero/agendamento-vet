import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Plugins do Vite: React (JSX + Fast Refresh) e Tailwind v4.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
