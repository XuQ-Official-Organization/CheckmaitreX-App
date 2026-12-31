import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

declare const process: { env: Record<string, string | undefined> }

export default defineConfig({
  root: '.',
  plugins: [
    react(),
    tailwindcss(),
  ],

  // Production and preview both serve the app from the root path.
  base: '/',

  server: {
    host: '0.0.0.0',
  },

  preview: {
    host: '0.0.0.0',
    // Exact chat preview hostnames come from the environment per process.
    allowedHosts: process.env.CXP_PREVIEW_HOSTS
      ? process.env.CXP_PREVIEW_HOSTS.split(',')
      : undefined,
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: 'index.html',
      external: ['/wasm/chess-core/chess_core.js'],
      output: {
        // Split large third-party libraries into cacheable chunks. Route
        // components are split by the dynamic imports in AppRoutes.tsx.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/three/')) return 'three'
          if (id.includes('/chess.js/')) return 'chess-rules'
          if (id.includes('/lucide-react/')) return 'icons'
          if (id.includes('/react-router') || id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) {
            return 'react-vendor'
          }
          return 'vendor'
        },
      },
    },
  },
})
