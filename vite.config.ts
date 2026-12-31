import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

declare const process: { env: Record<string, string | undefined> }

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  root: '.',
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@landing/styles': path.resolve(__dirname, 'frontend/landing/frontend/styles'),
    },
  },

  // Vercel serves the production app from the root domain, while local dev
  // and the static preview use the repository sub-path.
  base: process.env.VERCEL ? '/' : '/CheckmaitreX-App/',

  // Environment variables exposed to frontend
  define: {
    'import.meta.env.VITE_TURNSTILE_SITE_KEY': JSON.stringify(process.env.VITE_TURNSTILE_SITE_KEY || ''),
    'import.meta.env.VITE_API_BASE': JSON.stringify(process.env.VITE_API_BASE || '/api/v1/cmx'),
  },

  server: {
    host: '0.0.0.0',
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
      external: ['/wasm/chess-core/chess_core.js'],
    },
  },
})