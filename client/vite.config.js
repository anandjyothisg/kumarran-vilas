import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { reactRouter } from '@react-router/dev/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    reactRouter(),
  ],
  server: {
    host: true
  },
  // Pre-bundle everything the lazily loaded chunks import, so the dev server never discovers a new
  // dependency on first use and reloads the page (that reload is what made "Ask Rani" vanish in dev).
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react-router', 'motion/react'],
  },
})
