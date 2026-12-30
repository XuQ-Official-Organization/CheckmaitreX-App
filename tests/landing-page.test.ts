import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import LandingPage from '../frontend/landing/frontend/pages/LandingPage'
import AuthEntryNoticePage from '../frontend/landing/frontend/pages/AuthEntryNoticePage'

const landingCss = readFileSync(
  new URL('../frontend/landing/frontend/styles/LandingPage.css', import.meta.url),
  'utf8',
)

function render(node: Parameters<typeof createElement>[0], props?: object) {
  return renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(node, props)),
  )
}

describe('public Landing Page', () => {
  test('renders brand, hero headline and primary calls to action', () => {
    const html = render(LandingPage)
    expect(html).toContain('CheckmaîtréX')
    expect(html).toContain('Calculate. Conquer.')
    expect(html).toContain('Checkmate.')
    expect(html).toContain('href="/register"')
    expect(html).toContain('href="/sign-in"')
    expect(html).toContain('Get Started')
    expect(html).toContain('Sign In')
  })

  test('renders platform, features, benefits and join sections with landmarks', () => {
    const html = render(LandingPage)
    for (const id of ['id="main"', 'id="platform"', 'id="features"', 'id="benefits"', 'id="join"']) {
      expect(html).toContain(id)
    }
    expect(html).toContain('<header')
    expect(html).toContain('<main')
    expect(html).toContain('<footer')
    expect(html).toContain('aria-label="Public"')
  })

  test('feature cards link only to verified existing app routes', () => {
    const html = render(LandingPage)
    for (const path of ['/play', '/puzzles', '/learn', '/watch', '/maitronx', '/profile']) {
      expect(html).toContain(`href="${path}"`)
    }
  })

  test('footer links to verified legal routes', () => {
    const html = render(LandingPage)
    for (const path of ['/privacy', '/terms', '/legal']) {
      expect(html).toContain(`href="${path}"`)
    }
  })

  test('brand link accessible name matches its visible text (axe label-content-name-mismatch)', () => {
    const html = render(LandingPage)
    expect(html).toContain('landing-brand')
    expect(html).not.toContain('aria-label="CheckmaîtréX home"')
  })

  test('mobile menu button exposes expanded state and controls', () => {
    const html = render(LandingPage)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-controls="landing-mobile-nav"')
    expect(html).toContain('aria-label="Open menu"')
  })

  test('collects no credentials: no form, password field or fetch', () => {
    const html = render(LandingPage)
    expect(html).not.toContain('<form')
    expect(html).not.toContain('type="password"')
    const source = readFileSync(
      new URL('../frontend/landing/frontend/pages/LandingPage.tsx', import.meta.url),
      'utf8',
    )
    expect(source).not.toContain('fetch(')
  })
})

describe('auth entry notices (frontend-only, honest)', () => {
  test('sign-in notice explains no account access exists yet and renders no form', () => {
    const html = render(AuthEntryNoticePage, { mode: 'sign-in' })
    expect(html).toContain('Sign-in')
    expect(html).toContain('opens in the next phase')
    expect(html).toContain('nothing is collected')
    expect(html).not.toContain('<form')
    expect(html).toContain('href="/"')
    expect(html).toContain('href="/register"')
  })

  test('register notice mirrors sign-in notice', () => {
    const html = render(AuthEntryNoticePage, { mode: 'register' })
    expect(html).toContain('Registration')
    expect(html).toContain('opens in the next phase')
    expect(html).toContain('href="/sign-in"')
  })
})

describe('Landing Page routing and dark-only scope', () => {
  const routes = readFileSync(
    new URL('../frontend/app/routing/AppRoutes.tsx', import.meta.url),
    'utf8',
  )

  test('public routes own /, /sign-in and /register; Home lives at /home', () => {
    expect(routes).toContain('path="/" element={<LandingPage />}')
    expect(routes).toContain('path="/sign-in" element={<AuthEntryNoticePage mode="sign-in" />}')
    expect(routes).toContain('path="/register" element={<AuthEntryNoticePage mode="register" />}')
    expect(routes).toContain('path="home" element={<HomePage />}')
    expect(routes).toContain('element={<AppLayout />}')
    expect(routes).not.toContain('path="/*" element={<AppLayout />}')
  })

  test('sidebar Home links point at /home, not the landing page', () => {
    const sidebar = readFileSync(
      new URL('../frontend/shared/components/navigation/Sidebar.tsx', import.meta.url),
      'utf8',
    )
    expect(sidebar).toContain("label: 'Home', path: '/home'")
    expect(sidebar).not.toContain("label: 'Home', path: '/'")
  })

  test('pre-paint theme is quarantined to dark (legacy stored values ignored)', () => {
    const main = readFileSync(
      new URL('../frontend/app/main.tsx', import.meta.url),
      'utf8',
    )
    expect(main).toContain("dataset.theme = 'dark'")
    expect(main).not.toContain("savedTheme === 'light'")
    expect(main).not.toContain("prefersLight")
  })

  test('landing styles are dark-only glass with gold accents and fallbacks', () => {
    expect(landingCss).toContain('color-scheme: dark')
    expect(landingCss).toContain('#a67c1e')
    expect(landingCss).toContain('#b38724')
    expect(landingCss).toContain('backdrop-filter: blur(18px)')
    expect(landingCss).toContain('@supports not (backdrop-filter: blur(1px))')
    expect(landingCss).toContain(':focus-visible')
    expect(landingCss).toContain('@media (prefers-reduced-motion: reduce)')
    expect(landingCss).toContain('@media (max-width: 820px)')
    expect(landingCss).toContain('@media (max-width: 560px)')
    expect(landingCss).not.toContain("[data-theme='light']")
  })
})
