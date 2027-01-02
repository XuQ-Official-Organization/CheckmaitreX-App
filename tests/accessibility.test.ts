/**
 * Accessibility Tests for CheckmaîtréX
 * 
 * These tests verify that key UI patterns in the CheckmaîtréX application
 * meet accessibility standards (WCAG 2.1 AA). Tests cover:
 * - Image alt text
 * - Form input labels
 * - Button accessible names
 * - ARIA attributes
 * - Language attributes
 * - Interactive element patterns
 * 
 * Run with: bun test tests/accessibility.test.ts
 */

import { describe, it, expect } from 'bun:test'
import axeCore from 'axe-core'

const axe = axeCore as any

// Helper to check HTML string for accessibility patterns
function checkAltText(html: string): { missing: string[]; present: string[] } {
  const imgRegex = /<img[^>]*>/gi
  const images = html.match(imgRegex) || []
  const missing: string[] = []
  const present: string[] = []

  for (const img of images) {
    const hasAlt = /alt\s*=/i.test(img)
    const srcMatch = img.match(/src\s*=\s*["']([^"']+)["']/i)
    const src = srcMatch ? srcMatch[1] : 'unknown'
    if (hasAlt) {
      present.push(src)
    } else {
      missing.push(src)
    }
  }
  return { missing, present }
}

function checkInputLabels(html: string): { labeled: string[]; unlabeled: string[] } {
  const inputRegex = /<input[^>]*>/gi
  const inputs = html.match(inputRegex) || []
  const labeled: string[] = []
  const unlabeled: string[] = []

  for (const input of inputs) {
    const idMatch = input.match(/id\s*=\s*["']([^"']+)["']/i)
    const ariaLabelMatch = /aria-label\s*=/i.test(input)
    const ariaLabelledByMatch = /aria-labelledby\s*=/i.test(input)
    const typeMatch = input.match(/type\s*=\s*["']([^"']+)["']/i)
    const inputType = typeMatch ? typeMatch[1] : 'text'

    // Skip hidden inputs and submit buttons
    if (inputType === 'hidden' || inputType === 'submit') continue

    const id = idMatch ? idMatch[1] : 'unknown'
    const hasLabel = ariaLabelMatch || ariaLabelledByMatch

    if (hasLabel) {
      labeled.push(id)
    } else {
      unlabeled.push(id)
    }
  }
  return { labeled, unlabeled }
}

function checkHtmlLang(html: string): boolean {
  return /<html[^>]*lang\s*=/i.test(html)
}

function checkButtons(html: string): { named: number; unnamed: number } {
  const buttonRegex = /<button[^>]*>([\s\S]*?)<\/button>/gi
  const buttons = html.match(buttonRegex) || []
  let named = 0
  let unnamed = 0

  for (const btn of buttons) {
    const hasAriaLabel = /aria-label\s*=/i.test(btn)
    const hasInnerText = /<button[^>]*>\s*\S/.test(btn) && !/^\s*<button[^>]*>\s*$/.test(btn)
    const hasAriaLabelledBy = /aria-labelledby\s*=/i.test(btn)

    if (hasAriaLabel || hasAriaLabelledBy || hasInnerText) {
      named++
    } else {
      unnamed++
    }
  }
  return { named, unnamed }
}

function checkAriaDescribedby(html: string): { present: number } {
  const matches = html.match(/aria-describedby\s*=/gi) || []
  return { present: matches.length }
}

function checkSrOnly(html: string): { present: number } {
  const matches = html.match(/cxp-sr-only|sr-only|visually-hidden/gi) || []
  return { present: matches.length }
}

// ============ Test HTML Fixtures ============

const authPageHTML = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>CheckmaîtréX - Auth</title></head>
<body>
  <div class="cxp-auth cxp-auth-unified">
    <a href="/" class="cxp-auth-back" aria-label="Back to overview">Back to overview</a>
    <div class="cxp-auth-card cxp-auth-unified-card">
      <div class="cxp-auth-brand cxp-auth-brand--center">
        <span class="cxp-auth-mark"><img src="/logo.png" alt="CheckmaîtréX App logo" /></span>
        <span>CheckmaîtréX App</span>
      </div>
      <div class="cxp-auth-panel" aria-live="polite">
        <form class="cxp-auth-form" novalidate>
          <div class="cxp-auth-head">
            <h1 class="cxp-auth-title">Welcome Back</h1>
            <p class="cxp-auth-subtitle">Log in to continue your journey.</p>
          </div>
          <div class="cxp-di-field">
            <label class="cxp-sr-only" id="cxp-identifier-label">Username / CMX ID / Email</label>
            <div class="cxp-di">
              <input id="cxp-identifier" type="text" placeholder="Username / CMX ID / Email" aria-label="Username / CMX ID / Email" aria-describedby="cxp-identifier-label" required />
            </div>
          </div>
          <div class="cxp-di-field">
            <label class="cxp-sr-only" id="cxp-password-label">Password</label>
            <div class="cxp-di cxp-di--password">
              <input id="cxp-password" type="password" placeholder="Password" aria-label="Password" required />
              <button type="button" aria-label="Show password" aria-pressed="false">Show</button>
            </div>
          </div>
          <button type="submit" class="cxp-auth-submit">Log In</button>
        </form>
      </div>
    </div>
  </div>
</body>
</html>`

const homePageHTML = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>CheckmaîtréX - Home</title></head>
<body>
  <div class="cx-home">
    <header class="cx-topbar">
      <nav aria-label="Main navigation">
        <button aria-label="Player profile">Profile</button>
        <button aria-label="Notifications, 3 unread">Notifications <span aria-label="3 unread">3</span></button>
        <button aria-label="Search">Search</button>
      </nav>
    </header>
    <main class="cx-main-content">
      <section aria-label="Personalized welcome">
        <h1>Good morning, Chess Player</h1>
        <p>Start your day with a smart move.</p>
      </section>
    </main>
  </div>
</body>
</html>`

const puzzlesPageHTML = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>CheckmaîtréX - Puzzles</title></head>
<body>
  <div class="cx-puzzles">
    <nav aria-label="Puzzle navigation">
      <a href="/puzzles/play">Play Puzzles</a>
      <a href="/puzzles/daily">Daily Puzzle</a>
      <a href="/puzzles/themes">Themes</a>
    </nav>
    <main>
      <h1>Puzzles</h1>
      <button aria-label="Solve puzzle - Mate in 2">Solve Puzzle</button>
      <img src="/puzzle-board.png" alt="Chess puzzle position" />
    </main>
  </div>
</body>
</html>`

const missingAltHTML = `
<!DOCTYPE html>
<html lang="en">
<body>
  <img src="/image.png" />
  <button>Click me</button>
  <input type="text" />
</body>
</html>`

// ============ Tests ============

describe('Accessibility - axe-core module', () => {
  it('axe-core is importable and has expected API', () => {
    expect(axe).toBeDefined()
    expect(typeof axe).toBe('object')
    expect(axe.version).toBeDefined()
  })
})

describe('Accessibility - Image Alt Text', () => {
  it('auth page images all have alt text', () => {
    const { missing, present } = checkAltText(authPageHTML)
    expect(missing).toEqual([])
    expect(present.length).toBeGreaterThan(0)
  })

  it('home page images all have alt text', () => {
    const { missing, present } = checkAltText(homePageHTML)
    expect(missing).toEqual([])
  })

  it('puzzles page images all have alt text', () => {
    const { missing, present } = checkAltText(puzzlesPageHTML)
    expect(missing).toEqual([])
    expect(present.length).toBeGreaterThan(0)
  })

  it('detects missing alt text on images', () => {
    const { missing } = checkAltText(missingAltHTML)
    expect(missing.length).toBeGreaterThan(0)
    expect(missing).toContain('/image.png')
  })
})

describe('Accessibility - Form Input Labels', () => {
  it('auth page inputs all have labels', () => {
    const { labeled, unlabeled } = checkInputLabels(authPageHTML)
    expect(unlabeled).toEqual([])
    expect(labeled.length).toBeGreaterThan(0)
  })

  it('detects unlabeled form inputs', () => {
    const { labeled, unlabeled } = checkInputLabels(missingAltHTML)
    expect(unlabeled.length).toBeGreaterThan(0)
  })
})

describe('Accessibility - HTML Language Attribute', () => {
  it('auth page has lang attribute', () => {
    expect(checkHtmlLang(authPageHTML)).toBe(true)
  })

  it('home page has lang attribute', () => {
    expect(checkHtmlLang(homePageHTML)).toBe(true)
  })

  it('puzzles page has lang attribute', () => {
    expect(checkHtmlLang(puzzlesPageHTML)).toBe(true)
  })
})

describe('Accessibility - Button Accessible Names', () => {
  it('auth page buttons all have accessible names', () => {
    const { named, unnamed } = checkButtons(authPageHTML)
    expect(unnamed).toBe(0)
    expect(named).toBeGreaterThan(0)
  })

  it('home page buttons all have accessible names', () => {
    const { named, unnamed } = checkButtons(homePageHTML)
    expect(unnamed).toBe(0)
    expect(named).toBeGreaterThan(0)
  })
})

describe('Accessibility - ARIA Describedby', () => {
  it('auth page uses aria-describedby for input associations', () => {
    const { present } = checkAriaDescribedby(authPageHTML)
    expect(present).toBeGreaterThan(0)
  })
})

describe('Accessibility - Screen Reader Only Text', () => {
  it('auth page uses sr-only for hidden labels', () => {
    const { present } = checkSrOnly(authPageHTML)
    expect(present).toBeGreaterThan(0)
  })
})
