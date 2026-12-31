import { describe, expect, test, beforeEach, vi } from 'bun:test'
import { SecurityMiddleware } from '../worker/lib/middleware/security'

function createMockPool() {
  return {
    query: vi.fn(async () => ({ rows: [], rowCount: 0 })),
    end: vi.fn(async () => {}),
  }
}

describe('Security Middleware', () => {
  let pool: any
  let security: SecurityMiddleware

  beforeEach(() => {
    pool = createMockPool()
    security = new SecurityMiddleware(pool, {
      allowedOrigins: ['https://checkmaitrex.vercel.app'],
      csrfEnabled: true,
    })
  })

  test('allows valid origin', () => {
    const result = security.validateOrigin('https://checkmaitrex.vercel.app')
    expect(result.valid).toBe(true)
  })

  test('rejects invalid origin', () => {
    const result = security.validateOrigin('https://evil.com')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Origin not allowed')
  })
})

describe('CMX Player ID Generation', () => {
  test('generatePlayerId returns valid format', () => {
    const id = generatePlayerId()
    expect(id).toMatch(/^CMX-[A-Z0-9]{6}$/)
  })

  test('generatePlayerId produces unique IDs', () => {
    const ids = new Set()
    for (let i = 0; i < 1000; i++) {
      ids.add(generatePlayerId())
    }
    expect(ids.size).toBe(1000)
  })
})

function generatePlayerId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "CMX-";
  const array = new Uint8Array(6);
  crypto.getRandomValues(array);
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(array[i] % chars.length);
  }
  return result;
}
