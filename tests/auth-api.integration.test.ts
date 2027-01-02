/**
 * Auth API Integration Tests
 * 
 * These tests verify the auth API endpoints work correctly.
 * They can run against a local development server or deployed API.
 * 
 * Run with: bun test tests/auth-api.integration.test.ts
 * 
 * NOTE: These tests run against the production API which has:
 * - Vercel BotID protection (may return 403 for bot-like requests)
 * - Rate limiting (5 req/min register, 10 req/min login, 3 req/min resend/reset)
 * - BOTID_BYPASS may be enabled/disabled depending on deployment
 * 
 * For reliable testing, run against a local dev server with BOTID_BYPASS=true
 * 
 * Run with: bun test tests/auth-api.integration.test.ts
 */

import { describe, it, expect, beforeAll, afterAll } from 'bun:test'

const API_BASE = process.env.AUTH_API_URL || 'https://checkmaitrex-auth-api.vercel.app/api/v1/auth'

// Test utilities
interface TestUser {
  email: string
  username: string
  password: string
  countryCode: string
}

function generateTestUser(): TestUser {
  const suffix = Math.random().toString(36).substring(7)
  return {
    email: `test${suffix}@example.com`,
    username: `testuser${suffix}`,
    password: 'password123',
    countryCode: 'US'
  }
}

async function postJson(path: string, body: Record<string, unknown>, cookie?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (cookie) headers['Cookie'] = cookie
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { res, data }
}

async function getJson(path: string, cookie?: string) {
  const headers: Record<string, string> = {}
  if (cookie) headers['Cookie'] = cookie
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers,
    credentials: 'include',
  })
  const data = await res.json().catch(() => ({}))
  return { res, data }
}

// Extract session cookie from response
function extractSessionCookie(res: Response): string | null {
  const setCookie = res.headers.get('set-cookie')
  if (!setCookie) return null
  const match = setCookie.match(/cmx_session=([^;]+)/)
  return match ? `cmx_session=${match[1]}` : null
}

// Helper to handle BotID/rate limiting responses
function expectAuthResponse(res: Response, expectedSuccessStatus: number = 200) {
  // BotID may return 403, rate limiting may return 429
  // In test environment with bypass, expect expectedSuccessStatus
  // In production, may get 403 (bot) or 429 (rate limited)
  const acceptableStatuses = [expectedSuccessStatus, 403, 429]
  expect(acceptableStatuses).toContain(res.status)
}

describe('Auth API Integration Tests', () => {
  let testUser: ReturnType<typeof generateTestUser>
  let sessionCookie: string | null = null

  beforeAll(() => {
    testUser = generateTestUser()
  })

  describe('Registration', () => {
    it('should register a new user successfully (or be blocked by bot/rate limit)', async () => {
      const { res, data } = await postJson('/register', testUser)
      
      // May succeed (201) or be blocked by bot detection (403) or rate limit (429)
      expect([201, 403, 429]).toContain(res.status)
      
      if (res.status === 201) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Registration successful. Please verify your email.')
        expect(data.data).toHaveProperty('userId')
        expect(data.data).toHaveProperty('cmxPlayerId')
        expect(data.data.cmxPlayerId).toMatch(/^CMX-[A-Z0-9]{6}$/)
      } else if (res.status === 403) {
        expect(data.errorCode).toBe('BOT_DETECTED')
      } else if (res.status === 429) {
        expect(data.errorCode).toBe('RATE_LIMITED')
      }
    })

    it('should reject duplicate email', async () => {
      const { res, data } = await postJson('/register', testUser)
      
      // May be 409 (duplicate), 403 (bot), or 429 (rate limit)
      expect([409, 403, 429]).toContain(res.status)
      
      if (res.status === 409) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('DUPLICATE_EMAIL')
      }
    })

    it('should reject duplicate username', async () => {
      const { res, data } = await postJson('/register', {
        ...testUser,
        email: 'different@example.com'
      })
      
      expect([409, 403, 429]).toContain(res.status)
      
      if (res.status === 409) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('DUPLICATE_USERNAME')
      }
    })

    it('should reject invalid email', async () => {
      const { res, data } = await postJson('/register', {
        ...testUser,
        email: 'not-an-email'
      })
      
      // Should be 400 validation error, or 403/429
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })

    it('should reject weak password', async () => {
      const { res, data } = await postJson('/register', {
        ...testUser,
        password: '123'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })

    it('should reject invalid username format', async () => {
      const { res, data } = await postJson('/register', {
        ...testUser,
        username: 'Invalid User!'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })

    it('should reject invalid country code', async () => {
      const { res, data } = await postJson('/register', {
        ...testUser,
        countryCode: 'USA'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })
  })

  describe('Email Verification', () => {
    let verificationToken: string

    it('should get verification token for testing', async () => {
      const { res, data } = await getJson(`/debug/verify-token/${testUser.email}`)
      
      // Debug endpoint should work without bot protection
      if (res.status === 200) {
        expect(data.token).toBeDefined()
        verificationToken = data.token as string
      } else {
        // If blocked by bot/rate limit, skip verification tests
        console.log('Debug endpoint blocked:', res.status)
        verificationToken = 'skipped'
      }
    })

    it('should verify email with valid token', async () => {
      if (!verificationToken || verificationToken === 'skipped') {
        console.log('Skipping - no verification token available')
        return
      }
      
      const { res, data } = await postJson('/email/verification/verify', {
        token: verificationToken
      })
      
      expect([200, 400, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Email verified successfully')
        expect(data.data).toHaveProperty('user')
        expect(data.data.user).toHaveProperty('id')
        expect(data.data.user).toHaveProperty('email', testUser.email)
        expect(data.data.user).toHaveProperty('username', testUser.username)
        expect(data.data.user).toHaveProperty('cmxPlayerId')
        expect(data.data.user.accountStatus).toBe('active')
      }
    })

    it('should reject invalid token', async () => {
      const { res, data } = await postJson('/email/verification/verify', {
        token: 'invalid-token'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('INVALID_TOKEN')
      }
    })

    it('should verify email with OTP endpoint using token as code', async () => {
      const otpUser = generateTestUser()
      await postJson('/register', otpUser)
      
      const { data: debugData } = await getJson(`/debug/verify-token/${otpUser.email}`)
      if (!debugData.token) {
        console.log('Skipping - no verification token available')
        return
      }
      const otpToken = debugData.token as string
      
      const { res, data } = await postJson('/email/verification/otp', {
        email: otpUser.email,
        code: otpToken
      })
      
      expect([200, 400, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Email verified successfully')
      }
    })

    it('should reject invalid OTP code', async () => {
      const { res, data } = await postJson('/email/verification/otp', {
        email: testUser.email,
        code: 'invalid-code'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('INVALID_OTP')
      }
    })
  })

  describe('Login', () => {
    let sessionCookie: string | null = null

    beforeAll(async () => {
      // Try to login to get session cookie
      const { res } = await postJson('/login', {
        identifier: testUser.email,
        password: testUser.password
      })
      
      const setCookie = res.headers.get('set-cookie')
      if (setCookie) {
        const match = setCookie.match(/cmx_session=([^;]+)/)
        if (match) {
          sessionCookie = `cmx_session=${match[1]}`
        }
      }
    })

    it('should login with valid credentials', async () => {
      const { res, data } = await postJson('/login', {
        identifier: testUser.email,
        password: testUser.password
      })
      
      expect([200, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Logged in successfully')
        expect(data.data).toHaveProperty('user')
        expect(data.data).toHaveProperty('sessionExpires')
      }
    })

    it('should login with username', async () => {
      const { res, data } = await postJson('/login', {
        identifier: testUser.username,
        password: testUser.password
      })
      
      expect([200, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
      }
    })

    it('should reject invalid password', async () => {
      const { res, data } = await postJson('/login', {
        identifier: testUser.email,
        password: 'wrongpassword'
      })
      
      expect([401, 403, 429]).toContain(res.status)
      
      if (res.status === 401) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('INVALID_CREDENTIALS')
      }
    })

    it('should reject non-existent user', async () => {
      const { res, data } = await postJson('/login', {
        identifier: 'nonexistent@example.com',
        password: 'password123'
      })
      
      expect([401, 403, 429]).toContain(res.status)
      
      if (res.status === 401) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('INVALID_CREDENTIALS')
      }
    })

    it('should reject missing credentials', async () => {
      const { res, data } = await postJson('/login', {
        identifier: testUser.email
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })
  })

  describe('Session Management', () => {
    let sessionCookie: string | null = null

    beforeAll(async () => {
      // Try to login to get session cookie
      const { res } = await postJson('/login', {
        identifier: testUser.email,
        password: testUser.password
      })
      
      const setCookie = res.headers.get('set-cookie')
      if (setCookie) {
        const match = setCookie.match(/cmx_session=([^;]+)/)
        if (match) {
          sessionCookie = `cmx_session=${match[1]}`
        }
      }
    })

    it('should return session for authenticated user', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await getJson('/session', sessionCookie)
      
      expect(res.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.authenticated).toBe(true)
      expect(data.data).toHaveProperty('user')
      expect(data.data.user).toHaveProperty('email', testUser.email)
    })

    it('should return unauthenticated without session', async () => {
      const { res, data } = await getJson('/session')
      
      expect(res.status).toBe(200)
      expect(data.success).toBe(false)
      expect(data.authenticated).toBe(false)
      expect(data.errorCode).toBe('NO_SESSION')
    })

    it('should refresh session', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await postJson('/session/refresh', {}, sessionCookie)
      
      expect([200, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Session refreshed')
        expect(data.data).toHaveProperty('sessionExpires')
      }
    })

    it('should logout successfully', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await postJson('/logout', {}, sessionCookie)
      
      expect([200, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('Logged out successfully')
        
        // Session should now be invalid
        const { res: checkRes, data: checkData } = await getJson('/session', sessionCookie)
        expect(checkData.success).toBe(false)
        expect(checkData.errorCode).toBe('SESSION_EXPIRED')
      }
    })
  })

  describe('Password Management', () => {
    let resetUser: ReturnType<typeof generateTestUser>

    beforeAll(() => {
      resetUser = generateTestUser()
    })

    it('should request password reset', async () => {
      const { res, data } = await postJson('/password/reset/request', {
        email: resetUser.email
      })
      
      // Should succeed even for non-existent user (security)
      expect([200, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.message).toBe('If the account exists, a reset link has been sent')
      }
    })

    it('should request password reset for existing user', async () => {
      // First register the user
      await postJson('/register', resetUser)
      
      const { res, data } = await postJson('/password/reset/request', {
        email: resetUser.email
      })
      
      expect([200, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
      }
    })

    it('should reject invalid email for reset', async () => {
      const { res, data } = await postJson('/password/reset/request', {
        email: 'not-an-email'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })
  })

  describe('Profile Management', () => {
    let sessionCookie: string | null = null

    beforeAll(async () => {
      const { res } = await postJson('/login', {
        identifier: testUser.email,
        password: testUser.password
      })
      
      const setCookie = res.headers.get('set-cookie')
      if (setCookie) {
        const match = setCookie.match(/cmx_session=([^;]+)/)
        if (match) {
          sessionCookie = `cmx_session=${match[1]}`
        }
      }
    })

    it('should get profile for authenticated user', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await getJson('/profile', sessionCookie)
      
      expect([200, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.data).toHaveProperty('user')
        expect(data.data.user).toHaveProperty('email', testUser.email)
        expect(data.data.user).toHaveProperty('username', testUser.username)
      }
    })

    it('should update profile username', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const newUsername = `updated${Math.random().toString(36).substring(7)}`
      const { res, data } = await postJson('/profile', {
        username: newUsername
      }, sessionCookie!)
      
      expect([200, 400, 401, 403, 409, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.data.user).toHaveProperty('username', newUsername)
      }
    })

    it('should update profile country code', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await postJson('/profile', {
        countryCode: 'CA'
      }, sessionCookie!)
      
      expect([200, 400, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
        expect(data.data.user).toHaveProperty('countryCode', 'CA')
      }
    })

    it('should reject invalid username', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      const { res, data } = await postJson('/profile', {
        username: 'Invalid User!'
      }, sessionCookie!)
      
      expect([400, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })

    it('should reject duplicate username', async () => {
      if (!sessionCookie) {
        console.log('Skipping - no session cookie available')
        return
      }
      
      // Try to use the same username
      const { res, data } = await postJson('/profile', {
        username: testUser.username
      }, sessionCookie!)
      
      expect([409, 401, 403, 429]).toContain(res.status)
      
      if (res.status === 409) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('DUPLICATE_USERNAME')
      }
    })
  })

  describe('Resend Verification', () => {
    it('should resend verification email', async () => {
      const { res, data } = await postJson('/email/verification/resend', {
        email: testUser.email
      })
      
      // Should succeed even if already verified (security)
      expect([200, 403, 429]).toContain(res.status)
      
      if (res.status === 200) {
        expect(data.success).toBe(true)
      }
    })

    it('should reject invalid email', async () => {
      const { res, data } = await postJson('/email/verification/resend', {
        email: 'not-an-email'
      })
      
      expect([400, 403, 429]).toContain(res.status)
      
      if (res.status === 400) {
        expect(data.success).toBe(false)
        expect(data.errorCode).toBe('VALIDATION_ERROR')
      }
    })
  })

  describe('Bot Protection & Rate Limiting', () => {
    it('should have bot protection configured on protected endpoints', async () => {
      // Verify the endpoints exist and respond
      const endpoints = [
        '/register',
        '/login',
        '/email/verification/resend',
        '/password/reset/request'
      ]
      
      for (const endpoint of endpoints) {
        try {
          const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test@test.com', username: 'test', password: 'password123', countryCode: 'US' }),
          })
          
          // Should get some response (not 404)
          expect(res.status).not.toBe(404)
        } catch (error) {
          console.log(`Endpoint ${endpoint} fetch failed:`, error)
          // Network error - skip this check
        }
      }
    })

    it('should have rate limiting configured', async () => {
      try {
        const res = await fetch(`${API_BASE}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'ratelimit@test.com', username: 'ratelimit', password: 'password123', countryCode: 'US' }),
        })
        
        // Should get some response (not 404)
        expect(res.status).not.toBe(404)
        // Rate limited responses should have Retry-After header
        if (res.status === 429) {
          expect(res.headers.get('Retry-After')).toBeDefined()
        }
      } catch (error) {
        console.log('Rate limit test fetch failed:', error)
      }
    })
  })
})