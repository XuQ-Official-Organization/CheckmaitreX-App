import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

declare const process: { env: Record<string, string | undefined> }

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
