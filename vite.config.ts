import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  base: '/CheckmaitreX-App/',

  server: {
    host: '0.0.0.0',
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      external: ['/wasm/chess-core/chess_core.js'],
    },
  },
})
