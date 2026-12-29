import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

declare const process: { env: Record<string, string | undefined> }

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  // Vercel serves the production app from the root domain, while local dev
  // and the static preview use the repository sub-path.
  base: process.env.VERCEL ? '/' : '/CheckmaitreX-App/',

  server: {
    host: '0.0.0.0',
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
