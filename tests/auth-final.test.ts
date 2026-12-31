import { describe, expect, test, beforeEach, vi } from 'bun:test'
import { SecurityMiddleware } from '../worker/lib/middleware/security'

function createMockPool() {
  return {
    query: vi.fn(async () => ({ rows: [], rowCount: 0 })),
    end: vi.fn(async () => {}),
  }
}

describe('Security Middleware Final', () => {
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
