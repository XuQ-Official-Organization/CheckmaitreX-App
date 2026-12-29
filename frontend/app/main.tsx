
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import ErrorBoundary from './ErrorBoundary'
import { applyGlassQuality } from '../shared/components/glass/glassQuality'

import '../shared/styles/global.css'
import '../shared/styles/liquid-glass.css'

// Loading duration: previously this escalated from 1s to 10s across visits
// (stored attempt counter), which made the production app appear permanently
// stuck on the splash screen. The app itself initializes in well under a
// second, so keep only a short brand moment.
//
// The previous build also statically imported Three.js for a decorative 3D
// loader scene that was never invoked (`void createLoadingScene`). That put
// the full Three.js runtime into the initial bundle on every mobile load
// with zero user-visible benefit, so the dead scene was removed. The
// branded skeleton loader in index.html remains the startup experience;
// Three.js is still loaded lazily by the routes that actually use it
// (Streak flame lab).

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
