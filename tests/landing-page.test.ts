import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import LandingPage from '../frontend/landing/frontend/pages/LandingPage'
import PublicAuthPage from '../frontend/landing/frontend/pages/PublicAuthPage'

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

  test('has six feature cards with correct icons and links', () => {
    const html = render(LandingPage)
    expect(html).toContain('Play')
    expect(html).toContain('Puzzles')
    expect(html).toContain('Learn')
    expect(html).toContain('Watch')
    expect(html).toContain('MaîtronX Assistant')
    expect(html).toContain('Progress that sticks')
    expect(html).toContain('href="/play"')
    expect(html).toContain('href="/puzzles"')
    expect(html).toContain('href="/learn"')
    expect(html).toContain('href="/watch"')
    expect(html).toContain('href="/maitronx"')
    expect(html).toContain('href="/profile"')
  })

  test('has four benefit cards', () => {
    const html = render(LandingPage)
    expect(html).toContain('Train your tactics')
    expect(html).toContain('Learn step by step')
    expect(html).toContain('Play your way')
    expect(html).toContain('Built for the long game')
  })

  test('has join section with CTAs', () => {
    const html = render(LandingPage)
    expect(html).toContain('Your seat at the board is waiting')
    expect(html).toContain('href="/register"')
    expect(html).toContain('href="/sign-in"')
  })

  test('has footer with legal links', () => {
    const html = render(LandingPage)
    expect(html).toContain('Privacy')
    expect(html).toContain('Terms')
    expect(html).toContain('Legal Center')
  })

  test('uses dark theme variables and scoped classes', () => {
    expect(landingCss).toContain('color-scheme: dark')
    expect(landingCss).toContain('.landing')
    expect(landingCss).toContain('.landing-hero')
    expect(landingCss).toContain('.landing-card')
  })
})

describe('public Auth Page (PublicAuthPage)', () => {
  test('renders sign-in form by default', () => {
    const html = render(PublicAuthPage)
    expect(html).toContain('CheckmaîtréX App')
    expect(html).toContain('UNIFIED ACCOUNT ACCESS')
    expect(html).toContain('Username / CMX ID / Email')
    expect(html).toContain('Password')
    expect(html).toContain('Forgot your Password?')
    expect(html).toContain('Continue')
  })

  test('has register link in footer', () => {
    const html = render(PublicAuthPage)
    expect(html).toContain('Create an account')
  })

  test('has Google auth button (disabled)', () => {
    const html = render(PublicAuthPage)
    expect(html).toContain('Google')
    expect(html).toContain('disabled')
  })

  test('has Turnstile placeholder', () => {
    const html = render(PublicAuthPage)
    expect(html).toContain('Cloudflare Turnstile')
    expect(html).toContain('Complete the security verification to continue')
  })
})

describe('routing configuration', () => {
  test('exposes /sign-in, /register, /auth routes', () => {
    const routes = readFileSync(
      new URL('../frontend/app/routing/AppRoutes.tsx', import.meta.url),
      'utf8',
    )
    expect(routes).toContain('path="/sign-in"')
    expect(routes).toContain('path="/register"')
    expect(routes).toContain('path="/auth"')
    // All three routes should use the same PublicAuthPage component
    expect(routes).toContain('PublicAuthPage')
  })
})
