import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import ErrorBoundary from './ErrorBoundary'
import { applyGlassQuality } from '../shared/components/glass/glassQuality'

import '../shared/styles/global.css'
import '../shared/styles/liquid-glass.css'

// Apply the persisted/system theme before the first application paint.
try {
  const savedTheme = window.localStorage.getItem('cx-theme')
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : prefersLight
        ? 'light'
        : 'dark'
  if (window.localStorage.getItem('cx-motion') === 'reduced') {
    document.documentElement.dataset.motion = 'reduced'
  }
} catch {
  document.documentElement.dataset.theme = 'dark'
}

// Device-capability glass quality tier (low/medium/high) for <html>.
applyGlassQuality()

// Render the complete application immediately. The branded 3D chess intro
// now belongs to the chessboard itself, so it never blocks the app shell.
const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  )
}
