import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import ErrorBoundary from './ErrorBoundary'
import { applyGlassQuality } from '../shared/components/glass/glassQuality'

import '../shared/styles/global.css'
import '../shared/styles/liquid-glass.css'

// Landing page styles (public entry)
import '@landing/styles/PublicEntryPage.css'
import '@landing/styles/PublicAuthPage.css'

function getLoadingDurationSeconds() {
  return 0.5
}

const loadingDuration = getLoadingDurationSeconds()

// Dark theme only (owner directive): the app never follows the OS/browser
// appearance. Any stored 'light'/'system' preference migrates to 'dark';
// unrelated localStorage data is left untouched.
try {
  if (window.localStorage.getItem('cx-theme') !== 'dark') {
    window.localStorage.setItem('cx-theme', 'dark')
  }
} catch {}
document.documentElement.dataset.theme = 'dark'

try {
  if (window.localStorage.getItem('cx-motion') === 'reduced') {
    document.documentElement.dataset.motion = 'reduced'
  }
  if (window.localStorage.getItem('cx-contrast') === 'high') {
    document.documentElement.dataset.contrast = 'high'
  }
} catch {
  document.documentElement.dataset.theme = 'dark'
}

// Device-capability glass quality tier (low/medium/high) for <html>.
applyGlassQuality()

// Startup application

function StartupApp() {
  useEffect(() => {
    const loader = document.getElementById('app-loader')
    let cleanupTimer: number | undefined

    const loadingTimer = window.setTimeout(() => {
      loader?.classList.add('is-hidden')

      cleanupTimer = window.setTimeout(() => {
        loader?.remove()
      }, 650)
    }, loadingDuration * 1000)

    return () => {
      window.clearTimeout(loadingTimer)
      if (cleanupTimer !== undefined) {
        window.clearTimeout(cleanupTimer)
      }
    }
  }, [])

  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  )
}

// Render application (guarded: a missing #root must not trap the loader)

const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <StartupApp />
    </StrictMode>,
  )
} else {
  document.getElementById('app-loader')?.classList.add('is-hidden')
}
