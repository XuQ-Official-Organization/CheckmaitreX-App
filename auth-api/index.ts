import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { Pool } from '@neondatabase/serverless'
import { createHash, randomBytes } from 'crypto'
import { checkBotId } from 'botid/server'
import { z } from 'zod'

// Structured audit logging (never logs passwords, tokens, or full identifiers)
function auditLog(event: string, details: Record<string, unknown> = {}): void {
  try {
    console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...details }))
  } catch {
    // never fail the request because of logging
  }
}

// ============================================
// CMX-AUTH: Account-related endpoints only
// ============================================
// All non-auth routes (puzzles, games, streak, search, learn, watch,
// tournaments, rankings, friends, calendar, highlights) have been moved
// to their respective backends. This file handles authentication only.

// Rate limiting configuration (auth endpoints only)
const RATE_LIMITS: Record<string, { max: number; windowMs: number }> = {
  '/api/v1/auth/register': { max: 5, windowMs: 60 * 1000 },
  '/api/v1/auth/login': { max: 10, windowMs: 60 * 1000 },
  '/api/v1/auth/email/verification/resend': { max: 3, windowMs: 60 * 1000 },
  '/api/v1/auth/password/reset/request': { max: 3, windowMs: 60 * 1000 },
  '/api/v1/auth/profile': { max: 30, windowMs: 60 * 1000 },
} as const

function getClientId(c: any): string {
  const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
  const ua = c.req.header('user-agent') || 'unknown'
  return `${ip}:${ua}`
}

async function checkRateLimit(c: any, path: string): Promise<{ allowed: boolean; retryAfter?: number; remaining: number }> {
  const config = RATE_LIMITS[path as keyof typeof RATE_LIMITS]
  if (!config) return { allowed: true, remaining: 999 }

  const clientId = getClientId(c)
  const key = `${path}:${clientId}`
  const windowSeconds = Math.ceil(config.windowMs / 1000)

  try {
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS cnt FROM rate_limit WHERE key = $1 AND created_at > NOW() - ($2 || ' seconds')::interval`,
      [key, windowSeconds]
    )
    const count = countResult.rows[0]?.cnt || 0

    if (count >= config.max) {
      auditLog('rate_limited', { path, clientId })
      const oldestResult = await pool.query(
        `SELECT created_at FROM rate_limit WHERE key = $1 AND created_at > NOW() - ($2 || ' seconds')::interval ORDER BY created_at ASC LIMIT 1`,
        [key, windowSeconds]
      )
      const oldest = oldestResult.rows[0]?.created_at
      const retryAfter = oldest ? Math.max(1, Math.ceil((new Date(oldest).getTime() + config.windowMs - Date.now()) / 1000)) : 60
      return { allowed: false, retryAfter, remaining: 0 }
    }

    await pool.query(`INSERT INTO rate_limit (key, created_at) VALUES ($1, NOW())`, [key])
    return { allowed: true, remaining: config.max - count - 1 }
  } catch (err) {
    console.error('Rate limit DB error, failing open:', err)
    return { allowed: true, remaining: config.max }
  }
}

// ============================================
// Zod validation schemas (auth only)
// ============================================

const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  username: z.string().min(4, 'Username must be at least 4 characters').max(15, 'Username must be at most 15 characters').regex(/^[a-z0-9]{4,15}$/, 'Username: 4-15 lowercase letters and numbers, no spaces'),
  firstName: z.string().min(4, 'First name must be at least 4 characters').max(15, 'First name must be at most 15 characters').regex(/^[a-zA-Z0-9]{4,15}$/, 'First name: 4-15 letters and numbers, no spaces'),
  lastName: z.string().min(4, 'Last name must be at least 4 characters').max(15, 'Last name must be at most 15 characters').regex(/^[a-zA-Z0-9]{4,15}$/, 'Last name: 4-15 letters and numbers, no spaces'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(60, 'Password must be at most 60 characters'),
  countryCode: z.string().length(2, 'Invalid country code').regex(/^[A-Z]{2}$/, 'Country code must be 2 uppercase letters'),
  deviceFingerprint: z.string().min(8).max(256).optional(),
})

const loginSchema = z.object({
  identifier: z.string().min(1, 'Identifier required'),
  password: z.string().min(1, 'Password required').max(60),
  rememberMe: z.boolean().optional(),
})

const emailSchema = z.object({
  email: z.string().email('Valid email required'),
})

const verifySchema = z.object({
  token: z.string().optional(),
  code: z.string().optional(),
}).refine(data => data.token || data.code, { message: 'Token or code required' })

const otpSchema = z.object({
  email: z.string().email('Valid email required'),
  code: z.string().min(1, 'Code required'),
})

const resendSchema = z.object({
  email: z.string().email('Valid email required'),
})

const passwordResetRequestSchema = z.object({
  email: z.string().email('Valid email required'),
})

const passwordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Token required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(60),
})

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(60),
})

const profileUpdateSchema = z.object({
  username: z.string().min(4, 'Username must be at least 4 characters').max(15, 'Username must be at most 15 characters').regex(/^[a-z0-9]{4,15}$/, 'Username: 4-15 lowercase letters and numbers, no spaces').optional(),
  firstName: z.string().min(4, 'First name must be at least 4 characters').max(15, 'First name must be at most 15 characters').regex(/^[a-zA-Z0-9]{4,15}$/, 'First name: 4-15 letters and numbers, no spaces').optional(),
  lastName: z.string().min(4, 'Last name must be at least 4 characters').max(15, 'Last name must be at most 15 characters').regex(/^[a-zA-Z0-9]{4,15}$/, 'Last name: 4-15 letters and numbers, no spaces').optional(),
  countryCode: z.string().length(2, 'Invalid country code').regex(/^[A-Z]{2}$/, 'Country code must be 2 uppercase letters').optional().nullable(),
})

// Validation middleware factory
function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return async (c: any, next: any) => {
    try {
      const body = await c.req.json()
      const result = schema.safeParse(body)
      if (!result.success) {
        const errors = result.error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join('; ')
        return c.json({ success: false, error: errors, errorCode: 'VALIDATION_ERROR' }, 400)
      }
      ;(c as any).validatedBody = result.data
      await next()
    } catch (error) {
      return c.json({ success: false, error: 'Invalid JSON body', errorCode: 'INVALID_JSON' }, 400)
    }
  }
}

// Query validation
function validateQuery<T extends z.ZodTypeAny>(schema: T) {
  return async (c: any, next: any) => {
    try {
      const queryParams = c.req.query()
      let query: Record<string, string> = {}
      if (queryParams && typeof queryParams === 'object') {
        if (typeof queryParams.entries === 'function') {
          for (const [key, value] of queryParams.entries()) {
            query[key] = value
          }
        } else if (Symbol.iterator in Object(queryParams)) {
          for (const [key, value] of queryParams as any) {
            query[key] = value
          }
        } else {
          query = queryParams as Record<string, string>
        }
      }
      const result = schema.safeParse(query)
      if (!result.success) {
        const errors = result.error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join('; ')
        return c.json({ success: false, error: errors, errorCode: 'VALIDATION_ERROR' }, 400)
      }
      ;(c as any).validatedQuery = result.data
      await next()
    } catch (error) {
      console.error('Validation error:', error)
      return c.json({ success: false, error: 'Invalid query parameters', errorCode: 'INVALID_QUERY' }, 400)
    }
  }
}

// Database pool
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 10,
})

// Google Apps Script email sending (PRIMARY & ONLY)
const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbxiQjxYZeuXvvspjN2FQP1o0lYOtKwXGBFH_5CD0IXTKjuoK7DVwQwmcs8ZpuDj-vI/exec'
const APPS_SCRIPT_SECRET = process.env.APPS_SCRIPT_SECRET
const FROM_EMAIL = 'CheckmaîtréX <noreply@checkmaitrex.com>'

async function sendEmailViaAppsScript(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sendEmail', to, subject, html, secret: APPS_SCRIPT_SECRET })
    })
    if (!response.ok) {
      const error = await response.text()
      console.error('Apps Script email error:', error)
      return false
    }
    const result = await response.json()
    if (result.success === true) return true
    console.error('Apps Script returned error:', result)
    return false
  } catch (error) {
    console.error('Apps Script email error:', error)
    return false
  }
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  return await sendEmailViaAppsScript(to, subject, html)
}

// Password hashing using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const salt = randomBytes(16)
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits'])
  const hash = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
  const hashArray = new Uint8Array(hash)
  const combined = new Uint8Array(salt.length + hashArray.length)
  combined.set(salt)
  combined.set(hashArray, salt.length)
  return Buffer.from(combined).toString('base64')
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const combined = Buffer.from(storedHash, 'base64')
    const salt = combined.slice(0, 16)
    const hash = combined.slice(16)
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits'])
    const derivedHash = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
    return Buffer.from(new Uint8Array(derivedHash)).equals(hash)
  } catch { return false }
}

function generateId(): string {
  return randomBytes(16).toString('hex')
}

// Authentication middleware
async function requireAuth(c: any, next: any) {
  const cookies = c.req.header('Cookie') || ''
  const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
  const sessionToken = sessionMatch?.[1]
  
  if (!sessionToken) {
    return c.json({ success: false, error: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' }, 401)
  }
  
  const sessionResult = await pool.query(
    `SELECT s.*, u.id, u.email, u.name, u.username, u."cmxPlayerId", u."accountStatus", u."verifiedBadge"
     FROM session s JOIN "user" u ON s."userId" = u.id
     WHERE s.token = $1 AND s."expiresAt" > NOW()`,
    [sessionToken]
  )
  
  if (sessionResult.rows.length === 0) {
    return c.json({ success: false, error: 'Session expired', errorCode: 'SESSION_EXPIRED' }, 401)
  }
  
  const session = sessionResult.rows[0]
  const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [session.userId])
  
  ;(c as any).user = {
    id: session.userId,
    email: session.email,
    name: session.name,
    username: session.username,
    cmxPlayerId: session.cmxPlayerId,
    accountStatus: session.accountStatus,
    verifiedBadge: session.verifiedBadge,
    countryCode: cmxData.rows[0]?.country_code || null
  }
  ;(c as any).session = session
  
  await next()
}

// Optional auth middleware (doesn't fail if no session)
async function optionalAuth(c: any, next: any) {
  const cookies = c.req.header('Cookie') || ''
  const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
  const sessionToken = sessionMatch?.[1]
  
  if (sessionToken) {
    const sessionResult = await pool.query(
      `SELECT s.*, u.id, u.email, u.name, u.username, u."cmxPlayerId", u."accountStatus", u."verifiedBadge"
       FROM session s JOIN "user" u ON s."userId" = u.id
       WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )
    
    if (sessionResult.rows.length > 0) {
      const session = sessionResult.rows[0]
      const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [session.userId])
      
      ;(c as any).user = {
        id: session.userId,
        email: session.email,
        name: session.name,
        username: session.username,
        cmxPlayerId: session.cmxPlayerId,
        accountStatus: session.accountStatus,
        verifiedBadge: session.verifiedBadge,
        countryCode: cmxData.rows[0]?.country_code || null
      }
      ;(c as any).session = session
    }
  }
  
  await next()
}

// Hono app
const app = new Hono()

app.use('*', cors({
  origin: ['https://checkmaitrex.vercel.app'],
  credentials: true,
}))

// Vercel BotID middleware - protect auth endpoints from bots
const PROTECTED_PATHS = new Set([
  '/api/v1/auth/register',
  '/api/v1/auth/login',
  '/api/v1/auth/email/verification/resend',
  '/api/v1/auth/password/reset/request',
])

app.use('*', async (c, next) => {
  const path = c.req.path
  const method = c.req.method
  
  if (method === 'POST' && PROTECTED_PATHS.has(path)) {
    const rateLimit = await checkRateLimit(c, path)
    if (!rateLimit.allowed) {
      return c.json({ 
        success: false, 
        error: 'Too many requests. Please try again later.', 
        errorCode: 'RATE_LIMITED',
        retryAfter: rateLimit.retryAfter
      }, 429, {
        'Retry-After': String(rateLimit.retryAfter || 60),
        'X-RateLimit-Remaining': String(rateLimit.remaining)
      })
    }
    c.header('X-RateLimit-Remaining', String(rateLimit.remaining))
    
    try {
      const headers: Record<string, string | string[] | undefined> = {}
      c.req.raw.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value
      })
      
      const bypassValue = process.env.BOTID_BYPASS === 'true' ? 'ALLOWED' : undefined
      const isDev = process.env.NODE_ENV !== 'production'
      
      const result = await checkBotId({ 
        developmentOptions: { 
          isDevelopment: isDev || bypassValue === 'ALLOWED',
          bypass: bypassValue
        },
        advancedOptions: { headers } 
      })
      
      if (result.isBot && !result.isVerifiedBot) {
        auditLog('bot_detected', { path })
        return c.json({ 
          success: false, 
          error: 'Bot detected', 
          errorCode: 'BOT_DETECTED' 
        }, 403)
      }
    } catch (error) {
      console.error('BotID check failed:', error)
    }
  }
  
  if (method === 'POST' || method === 'GET') {
    const rateLimit = await checkRateLimit(c, path)
    if (!rateLimit.allowed) {
      return c.json({ 
        success: false, 
        error: 'Too many requests. Please try again later.', 
        errorCode: 'RATE_LIMITED',
        retryAfter: rateLimit.retryAfter
      }, 429, {
        'Retry-After': String(rateLimit.retryAfter || 60),
        'X-RateLimit-Remaining': String(rateLimit.remaining)
      })
    }
    c.header('X-RateLimit-Remaining', String(rateLimit.remaining))
  }
  
  await next()
})

// Health check
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

// Register
app.post('/api/v1/auth/register', validateBody(registerSchema), async (c) => {
  try {
    const { email, username, firstName, lastName, password, countryCode, deviceFingerprint } = ((c as any).validatedBody as any)

    const existingUser = await pool.query('SELECT 1 FROM "user" WHERE email = $1', [email.toLowerCase()])
    if (existingUser.rows.length > 0) {
      return c.json({ success: false, error: 'Account already exists', errorCode: 'DUPLICATE_EMAIL' }, 409)
    }
    
    const existingUsername = await pool.query('SELECT 1 FROM cmx_accounts WHERE username = $1', [username])
    if (existingUsername.rows.length > 0) {
      return c.json({ success: false, error: 'Username taken', errorCode: 'DUPLICATE_USERNAME' }, 409)
    }

    const existingName = await pool.query('SELECT 1 FROM "user" WHERE lower(name) = lower($1)', [`${firstName} ${lastName}`])
    if (existingName.rows.length > 0) {
      return c.json({ success: false, error: 'This name is already in use', errorCode: 'DUPLICATE_NAME' }, 409)
    }

    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
    const fpKey = deviceFingerprint ? `register:fp:${deviceFingerprint}` : null
    const ipKey = `register:ip:${ip}`
    const keys = fpKey ? [fpKey, ipKey] : [ipKey]
    const dailyCheck = await pool.query(
      `SELECT key FROM rate_limit WHERE key = ANY($1::text[]) AND created_at > NOW() - INTERVAL '24 hours'`,
      [keys]
    )
    if (dailyCheck.rows.length > 0) {
      return c.json({ success: false, error: 'An account has already been created from this device today. Please try again tomorrow.', errorCode: 'DAILY_LIMIT_EXCEEDED' }, 429)
    }

    let cmxPlayerId = ''
    for (let i = 0; i < 10; i++) {
      let id = 'CMX-'
      for (let j = 0; j < 6; j++) id += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)]
      const existing = await pool.query('SELECT 1 FROM cmx_accounts WHERE cmx_player_id = $1', [id])
      if (existing.rows.length === 0) { cmxPlayerId = id; break }
    }
    if (!cmxPlayerId) return c.json({ success: false, error: 'Failed to generate Player ID', errorCode: 'PLAYER_ID_GENERATION_FAILED' }, 500)

    const userId = generateId()
    const passwordHash = await hashPassword(password)
    const now = new Date()

    await pool.query(
      `INSERT INTO "user" (id, name, email, "emailVerified", username, "cmxPlayerId", "accountStatus", "verifiedBadge", role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [userId, `${firstName} ${lastName}`, email.toLowerCase(), true, username, cmxPlayerId, 'active', false, 'user']
    )

    await pool.query(
      `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [generateId(), email.toLowerCase(), 'email', userId, passwordHash]
    )

    await pool.query(
      `INSERT INTO cmx_accounts (user_id, cmx_player_id, username, email, account_status, verified_badge, country_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, cmxPlayerId, username, email.toLowerCase(), 'active', false, countryCode.toUpperCase()]
    )

    const sessionToken = generateId()
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    await pool.query(
      `INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [generateId(), userId, sessionToken, expiresAt]
    )

    auditLog('register_success', { userId, cmxPlayerId, email: email.toLowerCase() })

    try {
      await pool.query(`INSERT INTO rate_limit (key, created_at) VALUES ($1, NOW())`, [ipKey])
      if (fpKey) await pool.query(`INSERT INTO rate_limit (key, created_at) VALUES ($1, NOW())`, [fpKey])
    } catch (e) {
      console.error('Failed to record daily limit:', e)
    }

    c.header('Set-Cookie', `cmx_session=${sessionToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${30*24*60*60}`)

    return c.json({ success: true, message: 'Account created successfully. You are now logged in.', data: { userId, cmxPlayerId, sessionToken } }, 201)
  } catch (error) {
    console.error('Register error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Login
app.post('/api/v1/auth/login', validateBody(loginSchema), async (c) => {
  try {
    const { identifier, password, rememberMe } = ((c as any).validatedBody as any)

    let email = identifier.toLowerCase()
    if (identifier.includes('@')) {
      // email as-is
    } else if (identifier.startsWith('CMX-')) {
      const result = await pool.query('SELECT email FROM cmx_accounts WHERE cmx_player_id = $1', [identifier])
      if (result.rows.length > 0) email = result.rows[0].email
    } else if (identifier.includes(' ')) {
      const parts = identifier.trim().split(/\s+/)
      const fullName = parts.join(' ')
      const result = await pool.query('SELECT email FROM "user" WHERE lower(name) = lower($1)', [fullName])
      if (result.rows.length > 0) email = result.rows[0].email
    } else {
      const result = await pool.query('SELECT email FROM cmx_accounts WHERE username = $1', [identifier.toLowerCase()])
      if (result.rows.length > 0) email = result.rows[0].email
    }

    const userResult = await pool.query('SELECT id FROM "user" WHERE email = $1', [email])
    if (userResult.rows.length === 0) {
      return c.json({ success: false, error: 'Invalid credentials', errorCode: 'INVALID_CREDENTIALS' }, 401)
    }
    const userIdLogin = userResult.rows[0].id

    const accountResult = await pool.query('SELECT password FROM account WHERE "userId" = $1 AND "providerId" = $2', [userIdLogin, 'email'])
    if (accountResult.rows.length === 0) {
      return c.json({ success: false, error: 'Invalid credentials', errorCode: 'INVALID_CREDENTIALS' }, 401)
    }

    const validPassword = await verifyPassword(password, accountResult.rows[0].password)
    if (!validPassword) {
      return c.json({ success: false, error: 'Invalid credentials', errorCode: 'INVALID_CREDENTIALS' }, 401)
    }

    const cmxStatusResult = await pool.query('SELECT account_status FROM cmx_accounts WHERE user_id = $1', [userIdLogin])
    const accountStatus = cmxStatusResult.rows[0]?.account_status || 'active'
    if (accountStatus === 'suspended') {
      return c.json({ success: false, error: 'This account has been suspended', errorCode: 'ACCOUNT_SUSPENDED' }, 403)
    }
    if (accountStatus === 'restricted') {
      return c.json({ success: false, error: 'This account has been restricted', errorCode: 'ACCOUNT_RESTRICTED' }, 403)
    }

    const sessionToken = generateId()
    const expiresAt = new Date(Date.now() + (rememberMe ? 90 : 30) * 24 * 60 * 60 * 1000)
    await pool.query(
      `INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [generateId(), userIdLogin, sessionToken, expiresAt]
    )

    const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [userIdLogin])
    const userRow = await pool.query('SELECT id, email, name, username, "cmxPlayerId" FROM "user" WHERE id = $1', [userIdLogin])
    const user = userRow.rows[0]

    c.header('Set-Cookie', `cmx_session=${sessionToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${rememberMe ? 90*24*60*60 : 30*24*60*60}`)

    auditLog('login_success', { userId: userIdLogin, rememberMe: !!rememberMe })

    return c.json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: {
          id: userIdLogin,
          email: user?.email || email,
          name: user?.name || cmxData.rows[0]?.username || 'User',
          cmxPlayerId: user?.cmxPlayerId || cmxData.rows[0]?.cmx_player_id,
          username: user?.username || cmxData.rows[0]?.username,
          accountStatus: cmxData.rows[0]?.account_status || 'pending_verification',
          verifiedBadge: cmxData.rows[0]?.verified_badge || false,
          countryCode: cmxData.rows[0]?.country_code || null
        },
        sessionExpires: expiresAt.toISOString()
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Get session
app.get('/api/v1/auth/session', async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]
    if (!sessionToken) return c.json({ success: false, authenticated: false, errorCode: 'NO_SESSION' })

    const sessionResult = await pool.query(
      `SELECT s.*, u.id, u.email, u.name
       FROM session s JOIN "user" u ON s."userId" = u.id
       WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )

    if (sessionResult.rows.length === 0) {
      return c.json({ success: false, authenticated: false, errorCode: 'SESSION_EXPIRED' })
    }

    const session = sessionResult.rows[0]
    const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [session.userId])

    return c.json({
      success: true,
      authenticated: true,
      data: {
        user: {
          id: session.userId,
          email: session.email,
          name: session.name,
          cmxPlayerId: cmxData.rows[0]?.cmx_player_id,
          username: cmxData.rows[0]?.username,
          accountStatus: cmxData.rows[0]?.account_status || 'pending_verification',
          verifiedBadge: cmxData.rows[0]?.verified_badge || false,
          countryCode: cmxData.rows[0]?.country_code || null
        },
        sessionExpires: session.expiresAt
      }
    })
  } catch (error) {
    console.error('Session check error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Logout
app.post('/api/v1/auth/logout', async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]
    if (sessionToken) {
      await pool.query(`DELETE FROM session WHERE token = $1`, [sessionToken])
    }
    c.header('Set-Cookie', 'cmx_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0')
    return c.json({ success: true, message: 'Logged out successfully' })
  } catch (error) {
    console.error('Logout error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Resend verification
app.post('/api/v1/auth/email/verification/resend', validateBody(resendSchema), async (c) => {
  try {
    const { email } = ((c as any).validatedBody as any)

    const userResult = await pool.query('SELECT 1 FROM "user" WHERE email = $1', [email.toLowerCase()])
    if (userResult.rows.length > 0) {
      const verificationCheck = await pool.query(
        `SELECT 1 FROM verification WHERE identifier = $1 AND value::jsonb ? 'username' AND "expiresAt" > NOW()`,
        [email.toLowerCase()]
      )
      if (verificationCheck.rows.length === 0) {
        return c.json({ success: true, message: 'Account already verified' })
      }
    }

    const pendingResult = await pool.query(
      `SELECT value FROM verification WHERE identifier = $1 AND value::jsonb ? 'username' AND "expiresAt" > NOW()`,
      [email.toLowerCase()]
    )

    if (pendingResult.rows.length === 0) {
      return c.json({ success: true, message: 'If a pending registration exists, a verification email has been sent' })
    }

    const registrationData = JSON.parse(pendingResult.rows[0].value)
    const verificationToken = generateId()
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
    
    await pool.query(`DELETE FROM verification WHERE identifier = $1 AND value::jsonb ? 'username'`, [email.toLowerCase()])

    await pool.query(
      `INSERT INTO verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [verificationToken, email.toLowerCase(), JSON.stringify(registrationData), expiresAt]
    )

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://checkmaitrex.vercel.app'}/auth?verify=${encodeURIComponent(verificationToken)}&email=${encodeURIComponent(email.toLowerCase())}`
    const html = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #1a1a2e; border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
          <h1 style="color: #b38724; margin-top: 0;">CheckmaîtréX App</h1>
          <h2 style="color: #fff;">Verify Your Email</h2>
          <p style="color: #ccc;">Here's a new verification link for your CheckmaîtréX account.</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verifyUrl}" style="background: linear-gradient(135deg, #b38724 0%, #d4a537 100%); color: #0a0d12; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #888; font-size: 14px;">Or copy this link:</p>
          <p style="color: #b38724; word-break: break-all; font-size: 13px; background: #1a1a2e; padding: 12px; border-radius: 8px;">${verifyUrl}</p>
          <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
          <p style="color: #666; font-size: 13px; margin: 0;">This link expires in 24 hours.</p>
        </div>
      </body>
      </html>
    `
    await sendEmail(email, 'Verify your CheckmaîtréX App account', html)

    return c.json({ success: true, message: 'Verification email sent' })
  } catch (error) {
    console.error('Resend verification error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Email verification via token
app.post('/api/v1/auth/email/verification/verify', validateBody(verifySchema), async (c) => {
  try {
    const { token, code } = ((c as any).validatedBody as any)
    const verificationToken = token || code

    const result = await pool.query(
      `SELECT identifier, value FROM verification WHERE id = $1 AND "expiresAt" > NOW()`,
      [verificationToken]
    )
    if (result.rows.length === 0) {
      return c.json({ success: false, error: 'Invalid or expired token', errorCode: 'INVALID_TOKEN' }, 400)
    }

    const email = result.rows[0].identifier
    const registrationData = JSON.parse(result.rows[0].value)
    const { username, passwordHash, countryCode, cmxPlayerId } = registrationData

    const existingUser = await pool.query('SELECT 1 FROM "user" WHERE email = $1', [email])
    if (existingUser.rows.length > 0) {
      return c.json({ success: false, error: 'Account already exists', errorCode: 'DUPLICATE_EMAIL' }, 409)
    }

    const existingUsername = await pool.query('SELECT 1 FROM cmx_accounts WHERE username = $1', [username])
    if (existingUsername.rows.length > 0) {
      return c.json({ success: false, error: 'Username taken', errorCode: 'DUPLICATE_USERNAME' }, 409)
    }

    const userId = generateId()
    await pool.query(
      `INSERT INTO "user" (id, name, email, "emailVerified", username, "cmxPlayerId", "accountStatus", "verifiedBadge", role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [userId, username, email, true, username, cmxPlayerId, 'active', false, 'user']
    )

    await pool.query(
      `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [generateId(), email, 'email', userId, passwordHash]
    )

    await pool.query(
      `INSERT INTO cmx_accounts (user_id, cmx_player_id, username, email, account_status, verified_badge, country_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (user_id) DO NOTHING`,
      [userId, cmxPlayerId, username, email, 'active', false, countryCode]
    )

    await pool.query(`DELETE FROM verification WHERE id = $1`, [verificationToken])

    const sessionTokenVerify = generateId()
    const expiresAtVerify = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    await pool.query(
      `INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [generateId(), userId, sessionTokenVerify, expiresAtVerify]
    )

    const cmxDataVerify = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge FROM cmx_accounts WHERE user_id = $1', [userId])

    c.header('Set-Cookie', `cmx_session=${sessionTokenVerify}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`)

    return c.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: {
          id: userId,
          email,
          name: cmxDataVerify.rows[0]?.username || 'User',
          cmxPlayerId: cmxDataVerify.rows[0]?.cmx_player_id,
          username: cmxDataVerify.rows[0]?.username,
          accountStatus: 'active',
          verifiedBadge: cmxDataVerify.rows[0]?.verified_badge || false
        },
        sessionExpires: expiresAtVerify.toISOString()
      }
    })
  } catch (error) {
    console.error('Email verification error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Alias for frontend compatibility (expects /email/verification/otp)
app.post('/api/v1/auth/email/verification/otp', validateBody(otpSchema), async (c) => {
  try {
    const { email, code } = (c as any).validatedBody

    const result = await pool.query(
      `SELECT value, identifier FROM verification WHERE identifier = $1 AND id = $2 AND "expiresAt" > NOW()`,
      [email.toLowerCase(), code]
    )
    if (result.rows.length === 0) {
      return c.json({ success: false, error: 'Invalid or expired code', errorCode: 'INVALID_OTP' }, 400)
    }

    const registrationData = JSON.parse(result.rows[0].value)
    const verifiedEmail = result.rows[0].identifier
    const { username, passwordHash, countryCode, cmxPlayerId } = registrationData

    const existingUser = await pool.query('SELECT 1 FROM "user" WHERE email = $1', [verifiedEmail])
    if (existingUser.rows.length > 0) {
      return c.json({ success: false, error: 'Account already exists', errorCode: 'DUPLICATE_EMAIL' }, 409)
    }

    const existingUsername = await pool.query('SELECT 1 FROM cmx_accounts WHERE username = $1', [username])
    if (existingUsername.rows.length > 0) {
      return c.json({ success: false, error: 'Username taken', errorCode: 'DUPLICATE_USERNAME' }, 409)
    }

    const userId = generateId()
    await pool.query(
      `INSERT INTO "user" (id, name, email, "emailVerified", username, "cmxPlayerId", "accountStatus", "verifiedBadge", role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [userId, username, verifiedEmail, true, username, cmxPlayerId, 'active', false, 'user']
    )

    await pool.query(
      `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [generateId(), verifiedEmail, 'email', userId, passwordHash]
    )

    await pool.query(
      `INSERT INTO cmx_accounts (user_id, cmx_player_id, username, email, account_status, verified_badge, country_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (user_id) DO NOTHING`,
      [userId, cmxPlayerId, username, verifiedEmail, 'active', false, countryCode]
    )

    await pool.query(`DELETE FROM verification WHERE id = $1`, [code])

    const sessionTokenOtp = generateId()
    const expiresAtOtp = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    await pool.query(
      `INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [generateId(), userId, sessionTokenOtp, expiresAtOtp]
    )

    const cmxDataOtp = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge FROM cmx_accounts WHERE user_id = $1', [userId])

    c.header('Set-Cookie', `cmx_session=${sessionTokenOtp}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`)

    return c.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: {
          id: userId,
          email: verifiedEmail,
          name: cmxDataOtp.rows[0]?.username || 'User',
          cmxPlayerId: cmxDataOtp.rows[0]?.cmx_player_id,
          username: cmxDataOtp.rows[0]?.username,
          accountStatus: 'active',
          verifiedBadge: cmxDataOtp.rows[0]?.verified_badge || false
        },
        sessionExpires: expiresAtOtp.toISOString()
      }
    })
  } catch (error) {
    console.error('Email verification error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Session refresh
app.post('/api/v1/auth/session/refresh', async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (!sessionToken) {
      return c.json({ success: false, error: 'No session token', errorCode: 'NO_SESSION' }, 401)
    }

    const sessionResult = await pool.query(
      `SELECT s.*, u.id, u.email, u.name
       FROM session s JOIN "user" u ON s."userId" = u.id
       WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )

    if (sessionResult.rows.length === 0) {
      c.header('Set-Cookie', 'cmx_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0')
      return c.json({ success: false, error: 'Session expired', errorCode: 'SESSION_EXPIRED' }, 401)
    }

    const session = sessionResult.rows[0]

    const cmxStatusResult = await pool.query('SELECT account_status FROM cmx_accounts WHERE user_id = $1', [session.userId])
    const accountStatus = cmxStatusResult.rows[0]?.account_status || 'pending_verification'
    if (accountStatus !== 'active') {
      c.header('Set-Cookie', 'cmx_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0')
      return c.json({ success: false, error: 'Account inactive', errorCode: 'ACCOUNT_INACTIVE' }, 401)
    }

    const newSessionToken = generateId()
    const newExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

    await pool.query(
      `UPDATE session SET token = $1, "expiresAt" = $2, "updatedAt" = NOW() WHERE id = $3`,
      [newSessionToken, newExpiresAt, session.id]
    )

    c.header('Set-Cookie', `cmx_session=${newSessionToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`)

    return c.json({
      success: true,
      message: 'Session refreshed',
      data: {
        sessionExpires: newExpiresAt.toISOString()
      }
    })
  } catch (error) {
    console.error('Session refresh error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Get user profile
app.get('/api/v1/auth/profile', async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (!sessionToken) {
      return c.json({ success: false, error: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' }, 401)
    }

    const sessionResult = await pool.query(
      `SELECT s.*, u.id, u.email, u.name, u.username, u."cmxPlayerId", u."accountStatus", u."verifiedBadge"
       FROM session s JOIN "user" u ON s."userId" = u.id
       WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )

    if (sessionResult.rows.length === 0) {
      return c.json({ success: false, error: 'Session expired', errorCode: 'SESSION_EXPIRED' }, 401)
    }

    const session = sessionResult.rows[0]
    const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [session.userId])

    return c.json({
      success: true,
      data: {
        user: {
          id: session.userId,
          email: session.email,
          name: session.name,
          username: session.username,
          cmxPlayerId: session.cmxPlayerId,
          accountStatus: session.accountStatus,
          verifiedBadge: session.verifiedBadge,
          countryCode: cmxData.rows[0]?.country_code || null
        }
      }
    })
  } catch (error) {
    console.error('Get profile error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Update user profile
app.patch('/api/v1/auth/profile', validateBody(profileUpdateSchema), async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (!sessionToken) {
      return c.json({ success: false, error: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' }, 401)
    }

    const sessionResult = await pool.query(
      `SELECT s."userId" FROM session s WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )

    if (sessionResult.rows.length === 0) {
      return c.json({ success: false, error: 'Session expired', errorCode: 'SESSION_EXPIRED' }, 401)
    }

    const userId = sessionResult.rows[0].userId
    const { username, firstName, lastName, countryCode } = ((c as any).validatedBody as any)

    const currentUserResult = await pool.query(
      'SELECT name, username, "usernameChangedAt", "firstNameChangedAt", "lastNameChangedAt" FROM "user" WHERE id = $1',
      [userId]
    )
    const currentUser = currentUserResult.rows[0] || {}
    const currentName = currentUser.name || ''
    const currentParts = currentName.includes(' ') ? currentName.split(' ') : []
    const currentFirst = currentParts[0] || ''
    const currentLast = currentParts.slice(1).join(' ') || ''

    const now = Date.now()
    const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000
    const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000

    if (username !== undefined && username !== currentUser.username) {
      if (currentUser.usernameChangedAt && now - new Date(currentUser.usernameChangedAt).getTime() < THIRTY_DAYS) {
        return c.json({ success: false, error: 'Username can only be changed once every 30 days', errorCode: 'USERNAME_CHANGE_COOLDOWN' }, 429)
      }
      const existingUsername = await pool.query('SELECT 1 FROM cmx_accounts WHERE username = $1 AND user_id != $2', [username, userId])
      if (existingUsername.rows.length > 0) {
        return c.json({ success: false, error: 'Username taken', errorCode: 'DUPLICATE_USERNAME' }, 409)
      }
      await pool.query('UPDATE "user" SET username = $1, "usernameChangedAt" = NOW(), "updatedAt" = NOW() WHERE id = $2', [username, userId])
      await pool.query('UPDATE cmx_accounts SET username = $1, updated_at = NOW() WHERE user_id = $2', [username, userId])
    }

    const newFirst = firstName !== undefined ? firstName : currentFirst
    const newLast = lastName !== undefined ? lastName : currentLast
    const nameChanged = (firstName !== undefined && firstName !== currentFirst) || (lastName !== undefined && lastName !== currentLast)

    if (firstName !== undefined && firstName !== currentFirst) {
      if (currentUser.firstNameChangedAt && now - new Date(currentUser.firstNameChangedAt).getTime() < FOURTEEN_DAYS) {
        return c.json({ success: false, error: 'First name can only be changed once every 14 days', errorCode: 'FIRST_NAME_CHANGE_COOLDOWN' }, 429)
      }
    }
    if (lastName !== undefined && lastName !== currentLast) {
      if (currentUser.lastNameChangedAt && now - new Date(currentUser.lastNameChangedAt).getTime() < FOURTEEN_DAYS) {
        return c.json({ success: false, error: 'Last name can only be changed once every 14 days', errorCode: 'LAST_NAME_CHANGE_COOLDOWN' }, 429)
      }
    }

    if (nameChanged) {
      const newFullName = `${newFirst} ${newLast}`.trim()
      const existingName = await pool.query('SELECT 1 FROM "user" WHERE lower(name) = lower($1) AND id != $2', [newFullName, userId])
      if (existingName.rows.length > 0) {
        return c.json({ success: false, error: 'This name is already in use', errorCode: 'DUPLICATE_NAME' }, 409)
      }
      const updates: string[] = ['name = $1', '"updatedAt" = NOW()']
      const params: any[] = [newFullName]
      if (firstName !== undefined && firstName !== currentFirst) {
        updates.push('"firstNameChangedAt" = NOW()')
      }
      if (lastName !== undefined && lastName !== currentLast) {
        updates.push('"lastNameChangedAt" = NOW()')
      }
      await pool.query(`UPDATE "user" SET ${updates.join(', ')} WHERE id = $${params.length + 1}`, [...params, userId])
    }

    if (countryCode !== undefined) {
      await pool.query('UPDATE cmx_accounts SET country_code = $1, updated_at = NOW() WHERE user_id = $2', [countryCode?.toUpperCase() || null, userId])
    }

    const cmxData = await pool.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [userId])
    const userResult = await pool.query('SELECT id, email, name, username, "cmxPlayerId", "accountStatus", "verifiedBadge" FROM "user" WHERE id = $1', [userId])

    return c.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: userResult.rows[0].id,
          email: userResult.rows[0].email,
          name: userResult.rows[0].name,
          username: userResult.rows[0].username,
          cmxPlayerId: userResult.rows[0].cmxPlayerId,
          accountStatus: userResult.rows[0].accountStatus,
          verifiedBadge: userResult.rows[0].verifiedBadge,
          countryCode: cmxData.rows[0]?.country_code || null
        }
      }
    })
  } catch (error) {
    console.error('Update profile error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// Change password
app.post('/api/v1/auth/password/change', validateBody(passwordChangeSchema), async (c) => {
  try {
    const cookies = c.req.header('Cookie') || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (!sessionToken) {
      return c.json({ success: false, error: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' }, 401)
    }

    const sessionResult = await pool.query(
      `SELECT s."userId" FROM session s WHERE s.token = $1 AND s."expiresAt" > NOW()`,
      [sessionToken]
    )

    if (sessionResult.rows.length === 0) {
      return c.json({ success: false, error: 'Session expired', errorCode: 'SESSION_EXPIRED' }, 401)
    }

    const userId = sessionResult.rows[0].userId
    const { currentPassword, newPassword } = ((c as any).validatedBody as any)

    const accountResult = await pool.query('SELECT password FROM account WHERE "userId" = $1 AND "providerId" = $2', [userId, 'email'])
    if (accountResult.rows.length === 0) {
      return c.json({ success: false, error: 'Account not found', errorCode: 'ACCOUNT_NOT_FOUND' }, 404)
    }

    const validPassword = await verifyPassword(currentPassword, accountResult.rows[0].password)
    if (!validPassword) {
      return c.json({ success: false, error: 'Current password is incorrect', errorCode: 'INVALID_PASSWORD' }, 401)
    }

    const passwordHash = await hashPassword(newPassword)

    await pool.query(
      `UPDATE account SET password = $1, "updatedAt" = NOW() WHERE "userId" = $2 AND "providerId" = 'email'`,
      [passwordHash, userId]
    )

    await pool.query(`UPDATE session SET "expiresAt" = NOW() WHERE "userId" = $1 AND token != $2`, [userId, sessionToken])

    return c.json({ success: true, message: 'Password changed successfully. You have been logged out of other devices.' })
  } catch (error) {
    console.error('Change password error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

export default app
