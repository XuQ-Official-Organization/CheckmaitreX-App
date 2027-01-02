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

// Rate limiting configuration
const RATE_LIMITS = {
  '/api/v1/auth/register': { max: 5, windowMs: 60 * 1000 }, // 5 req/min
  '/api/v1/auth/login': { max: 10, windowMs: 60 * 1000 }, // 10 req/min
  '/api/v1/auth/email/verification/resend': { max: 3, windowMs: 60 * 1000 }, // 3 req/min
  '/api/v1/auth/password/reset/request': { max: 3, windowMs: 60 * 1000 }, // 3 req/min
  '/api/v1/notifications': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/puzzles': { max: 60, windowMs: 60 * 1000 }, // 60 req/min
  '/api/v1/games': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/streak': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/search': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/learn': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/watch': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/tournaments': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/rankings': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
  '/api/v1/profile': { max: 30, windowMs: 60 * 1000 }, // 30 req/min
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

// Zod validation schemas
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

// New module schemas
const notificationReadSchema = z.object({
  notificationIds: z.array(z.string()).min(1).optional(),
  readAll: z.boolean().optional(),
})

const puzzleSolveSchema = z.object({
  puzzleId: z.string().min(1),
  solved: z.boolean(),
  timeMs: z.number().positive().optional(),
})

const gameSaveSchema = z.object({
  whiteUserId: z.string().optional(),
  blackUserId: z.string().optional(),
  whiteUsername: z.string(),
  blackUsername: z.string(),
  whiteRating: z.number().optional(),
  blackRating: z.number().optional(),
  timeControl: z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']),
  initialTime: z.number().positive(),
  increment: z.number().nonnegative().default(0),
  mode: z.string().default('standard'),
  pgn: z.string(),
  fen: z.string(),
  movesCount: z.number().nonnegative(),
  status: z.enum(['in_progress', 'completed', 'abandoned', 'draw_agreed']).default('completed'),
  result: z.enum(['white', 'black', 'draw']).optional(),
  termination: z.string().optional(),
})

const streakClaimSchema = z.object({
  streakType: z.enum(['daily', 'puzzle', 'game', 'lesson']).default('daily'),
})

const searchSchema = z.object({
  q: z.string().min(1).max(100),
  type: z.enum(['user', 'game', 'puzzle', 'course', 'video', 'tournament', 'all']).default('all'),
  limit: z.coerce.number().positive().max(50).default(20),
  cursor: z.string().optional(),
})

const lessonProgressSchema = z.object({
  lessonId: z.string(),
  completed: z.boolean().optional(),
  progressPercent: z.number().min(0).max(100).optional(),
  score: z.number().min(0).max(100).optional(),
})

const friendRequestSchema = z.object({
  targetUsername: z.string().min(4).max(15).regex(/^[a-z0-9_]+$/),
})

const friendActionSchema = z.object({
  friendshipId: z.string(),
  action: z.enum(['accept', 'decline', 'block', 'remove']),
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
      (c as any).validatedBody = result.data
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
      // Convert query params to object safely
      let query: Record<string, string> = {}
      if (queryParams && typeof queryParams === 'object') {
        if (typeof queryParams.entries === 'function') {
          // URLSearchParams-like object
          for (const [key, value] of queryParams.entries()) {
            query[key] = value
          }
        } else if (Symbol.iterator in Object(queryParams)) {
          // Iterable object
          for (const [key, value] of queryParams as any) {
            query[key] = value
          }
        } else {
          // Plain object
          query = queryParams as Record<string, string>
        }
      }
      console.log('Validating query:', query)
      const result = schema.safeParse(query)
      console.log('Validation result:', { success: result.success, error: result.success ? null : result.error?.issues })
      if (!result.success) {
        console.log('Validation errors:', result.error.issues)
        const errors = result.error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join('; ')
        return c.json({ success: false, error: errors, errorCode: 'VALIDATION_ERROR' }, 400)
      }
      (c as any).validatedQuery = result.data
      await next()
    } catch (error) {
      console.error('Validation error:', error)
      return c.json({ success: false, error: 'Invalid query parameters', errorCode: 'INVALID_QUERY' }, 400)
    }
  }
}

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
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: 'sendEmail',
        to,
        subject,
        html,
        secret: APPS_SCRIPT_SECRET
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Apps Script email error:', error)
      return false
    }

    const result = await response.json()
    if (result.success === true) {
      console.log('Email sent via Google Apps Script:', to)
      return true
    } else {
      console.error('Apps Script returned error:', result)
      return false
    }
  } catch (error) {
    console.error('Apps Script email error:', error)
    return false
  }
}

// Main email function - Google Apps Script only
async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  console.log('Sending email via Google Apps Script:', to)
  const appsScriptSuccess = await sendEmailViaAppsScript(to, subject, html)
  if (appsScriptSuccess) {
    console.log('Email sent via Google Apps Script:', to)
    return true
  }
  console.error('Google Apps Script failed:', to)
  return false
}

// Password hashing using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const salt = randomBytes(16)
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']
  )
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256
  )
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
    const key = await crypto.subtle.importKey(
      'raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']
    )
    const derivedHash = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256
    )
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
  
  // Only check POST requests to protected paths
  if (method === 'POST' && PROTECTED_PATHS.has(path)) {
    // Rate limiting check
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
    
    // Add rate limit headers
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
          isDevelopment: isDev || bypassValue === 'ALLOWED', // Allow bypass to enable dev mode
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
  
  // Rate limiting for other endpoints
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

// Register - Store pending registration in verification table (no DB write until verified)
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

    // Full names are unique too, matching the profile-change rule.
    const existingName = await pool.query('SELECT 1 FROM "user" WHERE lower(name) = lower($1)', [`${firstName} ${lastName}`])
    if (existingName.rows.length > 0) {
      return c.json({ success: false, error: 'This name is already in use', errorCode: 'DUPLICATE_NAME' }, 409)
    }

    // Anti-spam: one account per device/IP per day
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

    // Create user account immediately as 'active' (no email verification required)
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

    // Create session for auto-login
    const sessionToken = generateId()
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    await pool.query(
      `INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [generateId(), userId, sessionToken, expiresAt]
    )

    auditLog('register_success', { userId, cmxPlayerId, email: email.toLowerCase() })

    // Record daily anti-spam keys
    try {
      await pool.query(`INSERT INTO rate_limit (key, created_at) VALUES ($1, NOW())`, [ipKey])
      if (fpKey) await pool.query(`INSERT INTO rate_limit (key, created_at) VALUES ($1, NOW())`, [fpKey])
    } catch (e) {
      console.error('Failed to record daily limit:', e)
    }

    // Set session cookie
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

// Email verification via token (from link) - also accepts token as "code" for frontend compatibility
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

// Alias for frontend compatibility (expects /email/verification/otp) - accepts token as code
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

    // Fetch current user for cooldown + name tracking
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

    // Username change: 30-day cooldown, globally unique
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

    // First/Last name change: 14-day cooldown each (independent), full name globally unique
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

// ============================================
// NOTIFICATIONS ENDPOINTS
// ============================================

app.get('/api/v1/notifications', requireAuth, validateQuery(z.object({
  limit: z.string().optional(),
  cursor: z.string().optional(),
  unreadOnly: z.enum(['true', 'false']).optional(),
})), async (c) => {
  try {
    const user = (c as any).user
    const { limit, cursor, unreadOnly } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 50
    const unreadOnlyBool = unreadOnly === 'true'

    let query = `
      SELECT id, category, title, message, icon_key as "iconKey", destination, read, created_at as "createdAt"
      FROM notifications
      WHERE user_id = $1
    `
    const params: any[] = [user.id]
    let paramIndex = 2

    if (unreadOnlyBool) {
      query += ` AND read = FALSE`
    }

    if (cursor) {
      query += ` AND created_at < $${paramIndex}`
      params.push(new Date(cursor))
      paramIndex++
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex}`
    params.push(limitNum + 1)

    const result = await pool.query(query, params)
    const hasMore = result.rows.length > limitNum
    const items = hasMore ? result.rows.slice(0, limitNum) : result.rows
    const nextCursor = hasMore ? items[items.length - 1].createdAt : null

    // Get unread count
    const unreadResult = await pool.query(
      `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`,
      [user.id]
    )

    return c.json({
      success: true,
      data: {
        items,
        unreadCount: parseInt(unreadResult.rows[0].count),
        pagination: { cursor: nextCursor, hasMore }
      }
    })
  } catch (error) {
    console.error('Get notifications error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/notifications/read', requireAuth, validateBody(notificationReadSchema), async (c) => {
  try {
    const user = (c as any).user
    const { notificationIds, readAll } = (c as any).validatedBody

    if (readAll) {
      await pool.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE`, [user.id])
    } else if (notificationIds && notificationIds.length > 0) {
      await pool.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1 AND id = ANY($2)`, [user.id, notificationIds])
    }

    const unreadResult = await pool.query(
      `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`,
      [user.id]
    )

    return c.json({
      success: true,
      message: readAll ? 'All notifications marked as read' : 'Notifications marked as read',
      data: { unreadCount: parseInt(unreadResult.rows[0].count) }
    })
  } catch (error) {
    console.error('Mark notifications read error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/notifications/read-all', requireAuth, async (c) => {
  try {
    const user = (c as any).user
    await pool.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE`, [user.id])
    
    const unreadResult = await pool.query(
      `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`,
      [user.id]
    )

    return c.json({
      success: true,
      message: 'All notifications marked as read',
      data: { unreadCount: parseInt(unreadResult.rows[0].count) }
    })
  } catch (error) {
    console.error('Mark all notifications read error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// PUZZLES ENDPOINTS
// ============================================

app.get('/api/v1/puzzles/regions', optionalAuth, async (c) => {
  try {
    const user = (c as any).user
    
    const regionsResult = await pool.query(`
      SELECT r.id, r.name, r.description, r.unlock_order as "unlockOrder",
             json_agg(json_build_object(
               'id', a.id,
               'name', a.name,
               'theme', a.theme,
               'difficulty', a.difficulty,
               'unlockOrder', a.unlock_order
             ) ORDER BY a.unlock_order) as areas
      FROM puzzle_regions r
      LEFT JOIN puzzle_areas a ON a.region_id = r.id
      GROUP BY r.id, r.name, r.description, r.unlock_order
      ORDER BY r.unlock_order
    `)

    let userProgress: any = null
    if (user) {
      const progressResult = await pool.query(`
        SELECT ups.*, pr.region_id
        FROM user_puzzle_progress ups
        JOIN puzzles p ON p.id = ups.puzzle_id
        JOIN puzzle_areas pa ON pa.id = p.area_id
        JOIN puzzle_regions pr ON pr.id = pa.region_id
        WHERE ups.user_id = $1 AND ups.solved = TRUE
      `, [user.id])
      
      const statsResult = await pool.query(`
        SELECT * FROM user_puzzle_stats WHERE user_id = $1
      `, [user.id])

      userProgress = {
        solvedPuzzles: progressResult.rows.map(r => r.puzzle_id),
        stats: statsResult.rows[0] || {
          total_solved: 0,
          current_streak: 0,
          longest_streak: 0,
          battle_rating: 1000,
          turbo_rating: 1000
        }
      }
    }

    return c.json({
      success: true,
      data: {
        regions: regionsResult.rows,
        userProgress
      }
    })
  } catch (error) {
    console.error('Get puzzle regions error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/puzzles/daily', optionalAuth, async (c) => {
  try {
    const user = (c as any).user
    const today = new Date().toISOString().split('T')[0]
    
    // Get or create daily puzzle
    let dailyPuzzle = await pool.query(`
      SELECT p.*, pa.name as area_name, pa.theme, pt.name as theme_name
      FROM puzzles p
      JOIN puzzle_areas pa ON pa.id = p.area_id
      JOIN puzzle_themes pt ON pt.id = p.theme_id
      WHERE p.id = (SELECT puzzle_id FROM daily_puzzles WHERE date = $1)
    `, [today])

    if (dailyPuzzle.rows.length === 0) {
      // Select a random puzzle for today
      dailyPuzzle = await pool.query(`
        SELECT p.*, pa.name as area_name, pa.theme, pt.name as theme_name
        FROM puzzles p
        JOIN puzzle_areas pa ON pa.id = p.area_id
        JOIN puzzle_themes pt ON pt.id = p.theme_id
        ORDER BY RANDOM()
        LIMIT 1
      `)
      
      if (dailyPuzzle.rows.length > 0) {
        await pool.query(`
          INSERT INTO daily_puzzles (date, puzzle_id) VALUES ($1, $2)
          ON CONFLICT (date) DO NOTHING
        `, [today, dailyPuzzle.rows[0].id])
      }
    }

    let userSolved = false
    if (user && dailyPuzzle.rows.length > 0) {
      const solved = await pool.query(
        `SELECT 1 FROM user_puzzle_progress WHERE user_id = $1 AND puzzle_id = $2 AND solved = TRUE`,
        [user.id, dailyPuzzle.rows[0].id]
      )
      userSolved = solved.rows.length > 0
    }

    return c.json({
      success: true,
      data: {
        puzzle: dailyPuzzle.rows[0] || null,
        date: today,
        solved: userSolved
      }
    })
  } catch (error) {
    console.error('Get daily puzzle error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/puzzles/area/:areaId', optionalAuth, async (c) => {
  try {
    const user = (c as any).user
    const areaId = c.req.param('areaId')
    
    const puzzlesResult = await pool.query(`
      SELECT p.*, pt.name as theme_name, pt.icon_key as theme_icon
      FROM puzzles p
      JOIN puzzle_themes pt ON pt.id = p.theme_id
      WHERE p.area_id = $1
      ORDER BY p.difficulty, p.rating
    `, [areaId])

    let solvedIds = new Set<string>()
    if (user) {
      const progressResult = await pool.query(`
        SELECT puzzle_id FROM user_puzzle_progress 
        WHERE user_id = $1 AND puzzle_id = ANY($2) AND solved = TRUE
      `, [user.id, puzzlesResult.rows.map(r => r.id)])
      solvedIds = new Set(progressResult.rows.map(r => r.puzzle_id))
    }

    return c.json({
      success: true,
      data: {
        puzzles: puzzlesResult.rows.map(p => ({
          ...p,
          solved: solvedIds.has(p.id)
        }))
      }
    })
  } catch (error) {
    console.error('Get area puzzles error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/puzzles/solve', requireAuth, validateBody(puzzleSolveSchema), async (c) => {
  try {
    const user = (c as any).user
    const { puzzleId, solved, timeMs } = (c as any).validatedBody

    const puzzleResult = await pool.query(`SELECT * FROM puzzles WHERE id = $1`, [puzzleId])
    if (puzzleResult.rows.length === 0) {
      return c.json({ success: false, error: 'Puzzle not found', errorCode: 'NOT_FOUND' }, 404)
    }

    // Upsert progress
    await pool.query(`
      INSERT INTO user_puzzle_progress (user_id, puzzle_id, solved, attempts, best_time_ms, first_solved_at, last_attempt_at)
      VALUES ($1, $2, $3, 1, $4, $5, NOW())
      ON CONFLICT (user_id, puzzle_id) DO UPDATE SET
        solved = GREATEST(user_puzzle_progress.solved, EXCLUDED.solved),
        attempts = user_puzzle_progress.attempts + 1,
        best_time_ms = CASE 
          WHEN EXCLUDED.best_time_ms IS NOT NULL 
          AND (user_puzzle_progress.best_time_ms IS NULL OR EXCLUDED.best_time_ms < user_puzzle_progress.best_time_ms)
          THEN EXCLUDED.best_time_ms
          ELSE user_puzzle_progress.best_time_ms
        END,
        first_solved_at = CASE 
          WHEN EXCLUDED.solved AND user_puzzle_progress.first_solved_at IS NULL
          THEN EXCLUDED.first_solved_at
          ELSE user_puzzle_progress.first_solved_at
        END,
        last_attempt_at = NOW()
    `, [user.id, puzzleId, solved, timeMs, solved ? new Date() : null])

    // Update stats
    if (solved) {
      await pool.query(`
        INSERT INTO user_puzzle_stats (user_id, total_solved, total_attempts, current_streak, longest_streak, streak_last_date, updated_at)
        VALUES ($1, 1, 1, 1, 1, CURRENT_DATE, NOW())
        ON CONFLICT (user_id) DO UPDATE SET
          total_solved = user_puzzle_stats.total_solved + 1,
          total_attempts = user_puzzle_stats.total_attempts + 1,
          current_streak = CASE 
            WHEN user_puzzle_stats.streak_last_date = CURRENT_DATE - 1
            THEN user_puzzle_stats.current_streak + 1
            WHEN user_puzzle_stats.streak_last_date = CURRENT_DATE
            THEN user_puzzle_stats.current_streak
            ELSE 1
          END,
          longest_streak = GREATEST(user_puzzle_stats.longest_streak, 
            CASE 
              WHEN user_puzzle_stats.streak_last_date = CURRENT_DATE - 1
              THEN user_puzzle_stats.current_streak + 1
              WHEN user_puzzle_stats.streak_last_date = CURRENT_DATE
              THEN user_puzzle_stats.current_streak
              ELSE 1
            END),
          streak_last_date = CURRENT_DATE,
          updated_at = NOW()
      `, [user.id])
    } else {
      await pool.query(`
        INSERT INTO user_puzzle_stats (user_id, total_attempts, updated_at)
        VALUES ($1, 1, NOW())
        ON CONFLICT (user_id) DO UPDATE SET
          total_attempts = user_puzzle_stats.total_attempts + 1,
          updated_at = NOW()
      `, [user.id])
    }

    // Get updated stats
    const statsResult = await pool.query(`SELECT * FROM user_puzzle_stats WHERE user_id = $1`, [user.id])

    return c.json({
      success: true,
      message: solved ? 'Puzzle solved!' : 'Keep trying!',
      data: {
        stats: statsResult.rows[0],
        earnedXP: solved ? 10 : 0
      }
    })
  } catch (error) {
    console.error('Solve puzzle error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/puzzles/progress', requireAuth, async (c) => {
  try {
    const user = (c as any).user
    
    const statsResult = await pool.query(`SELECT * FROM user_puzzle_stats WHERE user_id = $1`, [user.id])
    const progressResult = await pool.query(`
      SELECT ups.*, p.area_id, pa.region_id
      FROM user_puzzle_progress ups
      JOIN puzzles p ON p.id = ups.puzzle_id
      JOIN puzzle_areas pa ON pa.id = p.area_id
      WHERE ups.user_id = $1 AND ups.solved = TRUE
    `, [user.id])

    return c.json({
      success: true,
      data: {
        stats: statsResult.rows[0] || {
          total_solved: 0,
          total_attempts: 0,
          current_streak: 0,
          longest_streak: 0,
          battle_rating: 1000,
          turbo_rating: 1000
        },
        solvedPuzzles: progressResult.rows.map(r => r.puzzle_id),
        regionProgress: progressResult.rows.reduce((acc, r) => {
          acc[r.region_id] = (acc[r.region_id] || 0) + 1
          return acc
        }, {} as Record<string, number>)
      }
    })
  } catch (error) {
    console.error('Get puzzle progress error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/puzzles/history', requireAuth, validateQuery(z.object({
  limit: z.string().optional(),
  cursor: z.string().optional(),
})), async (c) => {
  try {
    const user = (c as any).user
    const { limit, cursor } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 50

    let query = `
      SELECT ups.*, p.fen, p.solution, p.difficulty, p.rating, pa.name as area_name, pt.name as theme_name
      FROM user_puzzle_progress ups
      JOIN puzzles p ON p.id = ups.puzzle_id
      JOIN puzzle_areas pa ON pa.id = p.area_id
      JOIN puzzle_themes pt ON pt.id = p.theme_id
      WHERE ups.user_id = $1
    `
    const params: any[] = [user.id]
    let paramIndex = 2

    if (cursor) {
      query += ` AND ups.last_attempt_at < $${paramIndex}`
      params.push(new Date(cursor))
      paramIndex++
    }

    query += ` ORDER BY ups.last_attempt_at DESC LIMIT $${paramIndex}`
    params.push(limitNum + 1)

    const result = await pool.query(query, params)
    const hasMore = result.rows.length > limitNum
    const items = hasMore ? result.rows.slice(0, limitNum) : result.rows
    const nextCursor = hasMore ? items[items.length - 1].last_attempt_at : null

    return c.json({
      success: true,
      data: {
        items,
        pagination: { cursor: nextCursor, hasMore }
      }
    })
  } catch (error) {
    console.error('Get puzzle history error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// GAMES ENDPOINTS
// ============================================

app.post('/api/v1/games', requireAuth, validateBody(gameSaveSchema), async (c) => {
  try {
    const user = (c as any).user
    const gameData = (c as any).validatedBody

    const gameId = generateId()
    const now = new Date()

    await pool.query(`
      INSERT INTO games (
        id, white_user_id, black_user_id, white_username, black_username,
        white_rating, black_rating, time_control, initial_time, increment,
        mode, status, result, termination, pgn, fen, moves_count,
        started_at, completed_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    `, [
      gameId,
      gameData.whiteUserId || user.id,
      gameData.blackUserId,
      gameData.whiteUsername,
      gameData.blackUsername,
      gameData.whiteRating,
      gameData.blackRating,
      gameData.timeControl,
      gameData.initialTime,
      gameData.increment,
      gameData.mode,
      gameData.status,
      gameData.result,
      gameData.termination,
      gameData.pgn,
      gameData.fen,
      gameData.movesCount,
      now,
      gameData.status === 'completed' ? now : null
    ])

    // Update user game stats if completed
    if (gameData.status === 'completed' && gameData.result) {
      const isWhite = gameData.whiteUserId === user.id
      const userRating = isWhite ? gameData.whiteRating : gameData.blackRating
      const ratingChange = isWhite ? (gameData.whiteRating || 0) - (gameData.whiteRating || 0) : (gameData.blackRating || 0) - (gameData.blackRating || 0)
      
      // This would need proper Elo calculation in production
      await pool.query(`
        INSERT INTO user_game_stats (user_id, total_games, total_wins, total_losses, total_draws, updated_at)
        VALUES ($1, 1, $2, $3, $4, NOW())
        ON CONFLICT (user_id) DO UPDATE SET
          total_games = user_game_stats.total_games + 1,
          total_wins = user_game_stats.total_wins + $2,
          total_losses = user_game_stats.total_losses + $3,
          total_draws = user_game_stats.total_draws + $4,
          updated_at = NOW()
      `, [
        user.id,
        gameData.result === (isWhite ? 'white' : 'black') ? 1 : 0,
        gameData.result === (isWhite ? 'black' : 'white') ? 1 : 0,
        gameData.result === 'draw' ? 1 : 0
      ])
    }

    return c.json({
      success: true,
      message: 'Game saved successfully',
      data: { gameId }
    })
  } catch (error) {
    console.error('Save game error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/games/history', requireAuth, validateQuery(z.object({
  limit: z.string().optional(),
  cursor: z.string().optional(),
  timeControl: z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']).optional(),
  status: z.enum(['completed', 'in_progress', 'abandoned', 'draw_agreed']).optional(),
})), async (c) => {
  try {
    const user = (c as any).user
    const { limit, cursor, timeControl, status } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 30

    let query = `
      SELECT g.*, 
        CASE WHEN g.white_user_id = $1 THEN 'white' ELSE 'black' END as user_color,
        CASE WHEN g.white_user_id = $1 THEN g.white_rating ELSE g.black_rating END as user_rating,
        CASE WHEN g.white_user_id = $1 THEN g.white_rating_change ELSE g.black_rating_change END as rating_change
      FROM games g
      WHERE g.white_user_id = $1 OR g.black_user_id = $1
    `
    const params: any[] = [user.id]
    let paramIndex = 2

    if (timeControl) {
      query += ` AND g.time_control = $${paramIndex}`
      params.push(timeControl)
      paramIndex++
    }

    if (status) {
      query += ` AND g.status = $${paramIndex}`
      params.push(status)
      paramIndex++
    }

    if (cursor) {
      query += ` AND g.completed_at < $${paramIndex}`
      params.push(new Date(cursor))
      paramIndex++
    }

    query += ` ORDER BY g.completed_at DESC NULLS LAST LIMIT $${paramIndex}`
    params.push(limitNum + 1)

    const result = await pool.query(query, params)
    const hasMore = result.rows.length > limitNum
    const items = hasMore ? result.rows.slice(0, limitNum) : result.rows
    const nextCursor = hasMore ? items[items.length - 1].completed_at : null

    return c.json({
      success: true,
      data: {
        items,
        pagination: { cursor: nextCursor, hasMore }
      }
    })
  } catch (error) {
    console.error('Get game history error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/games/:gameId', requireAuth, async (c) => {
  try {
    const user = (c as any).user
    const gameId = c.req.param('gameId')

    const result = await pool.query(`
      SELECT g.*,
        CASE WHEN g.white_user_id = $1 THEN 'white' ELSE 'black' END as user_color
      FROM games g
      WHERE g.id = $2 AND (g.white_user_id = $1 OR g.black_user_id = $1)
    `, [user.id, gameId])

    if (result.rows.length === 0) {
      return c.json({ success: false, error: 'Game not found', errorCode: 'NOT_FOUND' }, 404)
    }

    return c.json({
      success: true,
      data: { game: result.rows[0] }
    })
  } catch (error) {
    console.error('Get game error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/games/stats', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    const statsResult = await pool.query(`SELECT * FROM user_game_stats WHERE user_id = $1`, [user.id])
    const recentGamesResult = await pool.query(`
      SELECT g.*, 
        CASE WHEN g.white_user_id = $1 THEN 'white' ELSE 'black' END as user_color
      FROM games g
      WHERE (g.white_user_id = $1 OR g.black_user_id = $1) AND g.status = 'completed'
      ORDER BY g.completed_at DESC NULLS LAST
      LIMIT 10
    `, [user.id])

    return c.json({
      success: true,
      data: {
        stats: statsResult.rows[0] || {
          bullet_rating: 1000,
          blitz_rating: 1000,
          rapid_rating: 1000,
          classical_rating: 1000,
          daily_rating: 1000,
          total_games: 0,
          total_wins: 0,
          total_losses: 0,
          total_draws: 0
        },
        recentGames: recentGamesResult.rows
      }
    })
  } catch (error) {
    console.error('Get game stats error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// STREAK ENDPOINTS
// ============================================

app.get('/api/v1/streak', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    const streakResult = await pool.query(`SELECT * FROM user_streaks WHERE user_id = $1`, [user.id])

    return c.json({
      success: true,
      data: {
        streak: streakResult.rows[0] || {
          current_streak: 0,
          longest_streak: 0,
          last_activity_date: null,
          freeze_count: 0,
          max_freezes: 3
        }
      }
    })
  } catch (error) {
    console.error('Get streak error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/streak/claim', requireAuth, validateBody(streakClaimSchema), async (c) => {
  try {
    const user = (c as any).user
    const { streakType } = (c as any).validatedBody
    const today = new Date().toISOString().split('T')[0]

    const streakResult = await pool.query(`SELECT * FROM user_streaks WHERE user_id = $1`, [user.id])
    let streak = streakResult.rows[0]

    if (!streak) {
      await pool.query(`
        INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date, streak_type, total_active_days)
        VALUES ($1, 1, 1, $2, $3, 1)
      `, [user.id, today, streakType])
      
      streak = { current_streak: 1, longest_streak: 1, freeze_count: 0, max_freezes: 3 }
    } else {
      const lastDate = streak.last_activity_date
      let newStreak = streak.current_streak
      let newLongest = streak.longest_streak

      if (lastDate === today) {
        // Already claimed today
      } else if (lastDate === new Date(Date.now() - 86400000).toISOString().split('T')[0]) {
        // Consecutive day
        newStreak = streak.current_streak + 1
        newLongest = Math.max(streak.longest_streak, newStreak)
      } else if (streak.freeze_used_dates?.includes(today)) {
        // Used freeze
        newStreak = streak.current_streak + 1
        newLongest = Math.max(streak.longest_streak, newStreak)
      } else {
        // Streak broken
        newStreak = 1
      }

      await pool.query(`
        UPDATE user_streaks SET
          current_streak = $1,
          longest_streak = $2,
          last_activity_date = $3,
          total_active_days = total_active_days + 1,
          updated_at = NOW()
        WHERE user_id = $4
      `, [newStreak, newLongest, today, user.id])

      streak = { ...streak, current_streak: newStreak, longest_streak: newLongest }
    }

    return c.json({
      success: true,
      message: 'Streak updated',
      data: { streak }
    })
  } catch (error) {
    console.error('Claim streak error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/streak/freeze', requireAuth, async (c) => {
  try {
    const user = (c as any).user
    const today = new Date().toISOString().split('T')[0]

    const streakResult = await pool.query(`SELECT * FROM user_streaks WHERE user_id = $1`, [user.id])
    if (!streakResult.rows.length) {
      return c.json({ success: false, error: 'No streak found', errorCode: 'NOT_FOUND' }, 404)
    }

    const streak = streakResult.rows[0]
    if (streak.freeze_count >= streak.max_freezes) {
      return c.json({ success: false, error: 'No freezes remaining', errorCode: 'NO_FREEZES' }, 400)
    }

    if (streak.freeze_used_dates?.includes(today)) {
      return c.json({ success: false, error: 'Freeze already used today', errorCode: 'FREEZE_USED' }, 400)
    }

    const freezeDates = [...(streak.freeze_used_dates || []), today]
    await pool.query(`
      UPDATE user_streaks SET
        freeze_count = freeze_count + 1,
        freeze_used_dates = $1,
        updated_at = NOW()
      WHERE user_id = $2
    `, [freezeDates, user.id])

    return c.json({
      success: true,
      message: 'Streak frozen for today',
      data: { freezesRemaining: streak.max_freezes - streak.freeze_count - 1 }
    })
  } catch (error) {
    console.error('Freeze streak error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// SEARCH ENDPOINTS
// ============================================

app.get('/api/v1/search', optionalAuth, validateQuery(searchSchema), async (c) => {
  try {
    const user = (c as any).user
    const { q, type, limit, cursor } = (c as any).validatedQuery

    // Simple search using search_index table with full-text search
    let query = `
      SELECT entity_type, entity_id, title, content, metadata
      FROM search_index
      WHERE to_tsvector('english', title || ' ' || COALESCE(content, '')) @@ plainto_tsquery('english', $1)
    `
    const params: any[] = [q]
    let paramIndex = 2

    if (type !== 'all') {
      query += ` AND entity_type = $${paramIndex}`
      params.push(type)
      paramIndex++
    }

    if (cursor) {
      query += ` AND created_at < $${paramIndex}`
      params.push(new Date(cursor))
      paramIndex++
    }

    query += ` ORDER BY ts_rank(to_tsvector('english', title || ' ' || COALESCE(content, '')), plainto_tsquery('english', $1)) DESC LIMIT $${paramIndex}`
    params.push(limit + 1)

    const result = await pool.query(query, params)
    const hasMore = result.rows.length > limit
    const items = hasMore ? result.rows.slice(0, limit) : result.rows
    const nextCursor = hasMore ? items[items.length - 1].created_at : null

    // Format results by type
    const formattedResults = items.map(item => ({
      type: item.entity_type,
      id: item.entity_id,
      title: item.title,
      snippet: item.content?.substring(0, 200),
      metadata: item.metadata
    }))

    return c.json({
      success: true,
      data: {
        results: formattedResults,
        pagination: { cursor: nextCursor, hasMore }
      }
    })
  } catch (error) {
    console.error('Search error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// LEARN ENDPOINTS
// ============================================

app.get('/api/v1/learn/courses', optionalAuth, async (c) => {
  try {
    const user = (c as any).user

    const coursesResult = await pool.query(`
      SELECT c.*, 
        COUNT(l.id) as lesson_count,
        SUM(l.estimated_duration_minutes) as total_duration
      FROM courses c
      LEFT JOIN lessons l ON l.course_id = c.id
      WHERE c.published = TRUE
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `)

    let userProgress: any = {}
    if (user) {
      const progressResult = await pool.query(`
        SELECT course_id, progress_percent, completed_at
        FROM user_course_progress
        WHERE user_id = $1
      `, [user.id])
      userProgress = progressResult.rows.reduce((acc, r) => {
        acc[r.course_id] = { progress: r.progress_percent, completed: r.completed_at }
        return acc
      }, {})
    }

    return c.json({
      success: true,
      data: {
        courses: coursesResult.rows.map(c => ({
          ...c,
          userProgress: userProgress[c.id] || null
        }))
      }
    })
  } catch (error) {
    console.error('Get courses error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/learn/courses/:courseId', optionalAuth, async (c) => {
  try {
    const user = (c as any).user
    const courseId = c.req.param('courseId')

    const courseResult = await pool.query(`SELECT * FROM courses WHERE id = $1`, [courseId])
    if (courseResult.rows.length === 0) {
      return c.json({ success: false, error: 'Course not found', errorCode: 'NOT_FOUND' }, 404)
    }

    const lessonsResult = await pool.query(`
      SELECT * FROM lessons WHERE course_id = $1 ORDER BY order_index
    `, [courseId])

    let lessonProgress: any = {}
    if (user) {
      const progressResult = await pool.query(`
        SELECT lesson_id, completed, progress_percent, score
        FROM user_lesson_progress
        WHERE user_id = $1 AND lesson_id = ANY($2)
      `, [user.id, lessonsResult.rows.map(l => l.id)])
      lessonProgress = progressResult.rows.reduce((acc, r) => {
        acc[r.lesson_id] = { completed: r.completed, progress: r.progress_percent, score: r.score }
        return acc
      }, {})
    }

    return c.json({
      success: true,
      data: {
        course: courseResult.rows[0],
        lessons: lessonsResult.rows.map(l => ({
          ...l,
          userProgress: lessonProgress[l.id] || { completed: false, progress: 0 }
        }))
      }
    })
  } catch (error) {
    console.error('Get course error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/learn/progress', requireAuth, validateBody(lessonProgressSchema), async (c) => {
  try {
    const user = (c as any).user
    const { lessonId, completed, progressPercent, score } = (c as any).validatedBody

    await pool.query(`
      INSERT INTO user_lesson_progress (user_id, lesson_id, completed, progress_percent, score, completed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id, lesson_id) DO UPDATE SET
        completed = COALESCE($3, user_lesson_progress.completed),
        progress_percent = COALESCE($4, user_lesson_progress.progress_percent),
        score = COALESCE($5, user_lesson_progress.score),
        completed_at = CASE WHEN $3 = TRUE THEN NOW() ELSE user_lesson_progress.completed_at END
    `, [user.id, lessonId, completed, progressPercent, score, completed ? new Date() : null])

    // Update course progress
    const lessonResult = await pool.query(`SELECT course_id FROM lessons WHERE id = $1`, [lessonId])
    if (lessonResult.rows.length > 0) {
      const courseId = lessonResult.rows[0].course_id
      
      const allLessonsResult = await pool.query(`SELECT id FROM lessons WHERE course_id = $1`, [courseId])
      const allLessonIds = allLessonsResult.rows.map(r => r.id)
      
      const progressResult = await pool.query(`
        SELECT COUNT(*) as completed_count, COUNT(*) as total_count
        FROM user_lesson_progress
        WHERE user_id = $1 AND lesson_id = ANY($2) AND completed = TRUE
      `, [user.id, allLessonIds])
      
      const completedCount = parseInt(progressResult.rows[0].completed_count)
      const totalCount = allLessonIds.length
      const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
      
      await pool.query(`
        INSERT INTO user_course_progress (user_id, course_id, progress_percent, completed_at)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, course_id) DO UPDATE SET
          progress_percent = $3,
          completed_at = CASE WHEN $3 = 100 THEN NOW() ELSE user_course_progress.completed_at END
      `, [user.id, courseId, progressPercent, progressPercent === 100 ? new Date() : null])
    }

    return c.json({
      success: true,
      message: 'Progress updated',
      data: { lessonId, completed, progressPercent }
    })
  } catch (error) {
    console.error('Update lesson progress error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// WATCH ENDPOINTS
// ============================================

app.get('/api/v1/watch/streams', optionalAuth, validateQuery(z.object({
  limit: z.string().optional(),
})), async (c) => {
  try {
    const { limit } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 20

    let query = `SELECT * FROM streams WHERE 1=1`
    const params: any[] = []
    let paramIndex = 1

    query += ` ORDER BY scheduled_at DESC LIMIT $${paramIndex}`
    params.push(limitNum)

    const result = await pool.query(query, params)

    return c.json({
      success: true,
      data: { streams: result.rows }
    })
  } catch (error) {
    console.error('Get streams error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/watch/videos', optionalAuth, validateQuery(z.object({
  category: z.string().optional(),
  limit: z.string().optional(),
  cursor: z.string().optional(),
})), async (c) => {
  try {
    const { category, limit, cursor } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 20

    let query = `SELECT * FROM videos WHERE 1=1`
    const params: any[] = []
    let paramIndex = 1

    if (category) {
      query += ` AND category = $${paramIndex}`
      params.push(category)
      paramIndex++
    }

    if (cursor) {
      query += ` AND published_at < $${paramIndex}`
      params.push(new Date(cursor))
      paramIndex++
    }

    query += ` ORDER BY published_at DESC LIMIT $${paramIndex}`
    params.push(limitNum + 1)

    const result = await pool.query(query, params)
    const hasMore = result.rows.length > limit
    const items = hasMore ? result.rows.slice(0, limit) : result.rows
    const nextCursor = hasMore ? items[items.length - 1].published_at : null

    return c.json({
      success: true,
      data: {
        videos: items,
        pagination: { cursor: nextCursor, hasMore }
      }
    })
  } catch (error) {
    console.error('Get videos error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// TOURNAMENTS ENDPOINTS
// ============================================

app.get('/api/v1/tournaments', optionalAuth, validateQuery(z.object({
  status: z.enum(['upcoming', 'registration', 'live', 'completed', 'cancelled', 'all']).default('all'),
  limit: z.string().optional(),
})), async (c) => {
  try {
    const { status, limit } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 20

    let query = `SELECT * FROM tournaments WHERE 1=1`
    const params: any[] = []
    let paramIndex = 1

    if (status !== 'all') {
      query += ` AND status = $${paramIndex}`
      params.push(status)
      paramIndex++
    }

    query += ` ORDER BY start_at ASC LIMIT $${paramIndex}`
    params.push(limitNum)

    const result = await pool.query(query, params)

    return c.json({
      success: true,
      data: { tournaments: result.rows }
    })
  } catch (error) {
    console.error('Get tournaments error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/tournaments/:tournamentId/register', requireAuth, async (c) => {
  try {
    const user = (c as any).user
    const tournamentId = c.req.param('tournamentId')

    const tournamentResult = await pool.query(`SELECT * FROM tournaments WHERE id = $1`, [tournamentId])
    if (tournamentResult.rows.length === 0) {
      return c.json({ success: false, error: 'Tournament not found', errorCode: 'NOT_FOUND' }, 404)
    }

    const tournament = tournamentResult.rows[0]
    if (tournament.status !== 'registration') {
      return c.json({ success: false, error: 'Registration not open', errorCode: 'REGISTRATION_CLOSED' }, 400)
    }

    if (tournament.max_players) {
      const countResult = await pool.query(`SELECT COUNT(*) FROM tournament_registrations WHERE tournament_id = $1`, [tournamentId])
      if (parseInt(countResult.rows[0].count) >= tournament.max_players) {
        return c.json({ success: false, error: 'Tournament is full', errorCode: 'TOURNAMENT_FULL' }, 400)
      }
    }

    await pool.query(`
      INSERT INTO tournament_registrations (id, tournament_id, user_id, seed_rating)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (tournament_id, user_id) DO NOTHING
    `, [generateId(), tournamentId, user.id, 1000]) // Would use actual rating

    return c.json({
      success: true,
      message: 'Registered for tournament',
      data: { tournamentId }
    })
  } catch (error) {
    console.error('Register tournament error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// RANKINGS ENDPOINTS
// ============================================

app.get('/api/v1/rankings', optionalAuth, validateQuery(z.object({
  format: z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']).default('blitz'),
  limit: z.string().optional(),
})), async (c) => {
  try {
    const { format, limit } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 50

    const result = await pool.query(`
      SELECT r.*, u.username, u."cmxPlayerId" as "cmxPlayerId"
      FROM rankings r
      JOIN "user" u ON u.id = r.user_id
      WHERE r.time_control = $1
      ORDER BY r.rating DESC
      LIMIT $2
    `, [format, limitNum])

    return c.json({
      success: true,
      data: { rankings: result.rows }
    })
  } catch (error) {
    console.error('Get rankings error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// PROFILE EXTENDED ENDPOINTS
// ============================================

app.get('/api/v1/profile/journey', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    const gamesResult = await pool.query(`SELECT * FROM user_game_stats WHERE user_id = $1`, [user.id])
    const achievementsResult = await pool.query(`
      SELECT ua.*, a.name, a.description, a.rarity, a.category, a.icon_key
      FROM user_achievements ua
      JOIN achievements a ON a.id = ua.achievement_id
      WHERE ua.user_id = $1
      ORDER BY ua.unlocked_at DESC
    `, [user.id])
    const puzzleStatsResult = await pool.query(`SELECT * FROM user_puzzle_stats WHERE user_id = $1`, [user.id])

    return c.json({
      success: true,
      data: {
        gameStats: gamesResult.rows[0] || {},
        achievements: achievementsResult.rows,
        puzzleStats: puzzleStatsResult.rows[0] || {}
      }
    })
  } catch (error) {
    console.error('Get profile journey error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/profile/highlights', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    // Get recent achievements, best games, rating milestones
    const recentAchievements = await pool.query(`
      SELECT ua.*, a.name, a.description, a.rarity, a.category, a.icon_key
      FROM user_achievements ua
      JOIN achievements a ON a.id = ua.achievement_id
      WHERE ua.user_id = $1
      ORDER BY ua.unlocked_at DESC
      LIMIT 5
    `, [user.id])

    const bestGames = await pool.query(`
      SELECT * FROM games
      WHERE (white_user_id = $1 OR black_user_id = $1) AND status = 'completed'
      ORDER BY CASE 
        WHEN white_user_id = $1 THEN white_rating_change
        ELSE black_rating_change
      END DESC
      LIMIT 3
    `, [user.id])

    return c.json({
      success: true,
      data: {
        recentAchievements: recentAchievements.rows,
        bestGames: bestGames.rows
      }
    })
  } catch (error) {
    console.error('Get profile highlights error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/profile/ratings', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    const ratingsResult = await pool.query(`
      SELECT * FROM rankings WHERE user_id = $1
    `, [user.id])

    const historyResult = await pool.query(`
      SELECT 
        g.time_control,
        CASE WHEN g.white_user_id = $1 THEN g.white_rating ELSE g.black_rating END as rating,
        CASE WHEN g.white_user_id = $1 THEN g.white_rating_change ELSE g.black_rating_change END as change,
        g.completed_at
      FROM games g
      WHERE (g.white_user_id = $1 OR g.black_user_id = $1) AND g.status = 'completed'
      ORDER BY g.completed_at DESC
      LIMIT 50
    `, [user.id])

    return c.json({
      success: true,
      data: {
        currentRatings: ratingsResult.rows,
        history: historyResult.rows
      }
    })
  } catch (error) {
    console.error('Get profile ratings error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// FRIENDS ENDPOINTS
// ============================================

app.get('/api/v1/friends', requireAuth, async (c) => {
  try {
    const user = (c as any).user

    const friendsResult = await pool.query(`
      SELECT f.*, u.id, u.username, u.name, u."cmxPlayerId" as "cmxPlayerId", u."verifiedBadge" as "verifiedBadge", ca.country_code, ca.account_status
      FROM friendships f
      JOIN "user" u ON (u.id = f.requester_id OR u.id = f.addressee_id) AND u.id != $1
      LEFT JOIN cmx_accounts ca ON ca.user_id = u.id
      WHERE (f.requester_id = $1 OR f.addressee_id = $1) AND f.status = 'accepted'
    `, [user.id])

    const pendingResult = await pool.query(`
      SELECT f.*, u.id, u.username, u.name, u."cmxPlayerId" as "cmxPlayerId"
      FROM friendships f
      JOIN "user" u ON u.id = f.requester_id
      WHERE f.addressee_id = $1 AND f.status = 'pending'
    `, [user.id])

    const sentResult = await pool.query(`
      SELECT f.*, u.id, u.username, u.name, u."cmxPlayerId" as "cmxPlayerId"
      FROM friendships f
      JOIN "user" u ON u.id = f.addressee_id
      WHERE f.requester_id = $1 AND f.status = 'pending'
    `, [user.id])

    return c.json({
      success: true,
      data: {
        friends: friendsResult.rows,
        pendingRequests: pendingResult.rows,
        sentRequests: sentResult.rows
      }
    })
  } catch (error) {
    console.error('Get friends error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/friends/request', requireAuth, validateBody(friendRequestSchema), async (c) => {
  try {
    const user = (c as any).user
    const { targetUsername } = (c as any).validatedBody

    if (targetUsername === user.username) {
      return c.json({ success: false, error: 'Cannot add yourself', errorCode: 'SELF_REQUEST' }, 400)
    }

    const targetResult = await pool.query(`SELECT id FROM "user" WHERE username = $1`, [targetUsername])
    if (targetResult.rows.length === 0) {
      return c.json({ success: false, error: 'User not found', errorCode: 'USER_NOT_FOUND' }, 404)
    }
    const targetId = targetResult.rows[0].id

    // Check existing friendship
    const existingResult = await pool.query(`
      SELECT * FROM friendships 
      WHERE (requester_id = $1 AND addressee_id = $2) OR (requester_id = $2 AND addressee_id = $1)
    `, [user.id, targetId])

    if (existingResult.rows.length > 0) {
      const existing = existingResult.rows[0]
      if (existing.status === 'accepted') {
        return c.json({ success: false, error: 'Already friends', errorCode: 'ALREADY_FRIENDS' }, 409)
      }
      if (existing.status === 'pending') {
        return c.json({ success: false, error: 'Request already sent', errorCode: 'REQUEST_PENDING' }, 409)
      }
      if (existing.status === 'blocked') {
        return c.json({ success: false, error: 'Cannot send request', errorCode: 'BLOCKED' }, 403)
      }
    }

    await pool.query(`
      INSERT INTO friendships (id, requester_id, addressee_id, status)
      VALUES ($1, $2, $3, 'pending')
    `, [generateId(), user.id, targetId])

    return c.json({
      success: true,
      message: 'Friend request sent',
      data: { targetUsername }
    })
  } catch (error) {
    console.error('Friend request error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.post('/api/v1/friends/action', requireAuth, validateBody(friendActionSchema), async (c) => {
  try {
    const user = (c as any).user
    const { friendshipId, action } = (c as any).validatedBody

    const friendshipResult = await pool.query(`SELECT * FROM friendships WHERE id = $1`, [friendshipId])
    if (friendshipResult.rows.length === 0) {
      return c.json({ success: false, error: 'Friendship not found', errorCode: 'NOT_FOUND' }, 404)
    }

    const friendship = friendshipResult.rows[0]

    if (action === 'accept') {
      if (friendship.addressee_id !== user.id) {
        return c.json({ success: false, error: 'Not authorized', errorCode: 'UNAUTHORIZED' }, 403)
      }
      await pool.query(`UPDATE friendships SET status = 'accepted', updated_at = NOW() WHERE id = $1`, [friendshipId])
    } else if (action === 'decline') {
      if (friendship.addressee_id !== user.id) {
        return c.json({ success: false, error: 'Not authorized', errorCode: 'UNAUTHORIZED' }, 403)
      }
      await pool.query(`UPDATE friendships SET status = 'declined', updated_at = NOW() WHERE id = $1`, [friendshipId])
    } else if (action === 'block') {
      if (friendship.requester_id !== user.id && friendship.addressee_id !== user.id) {
        return c.json({ success: false, error: 'Not authorized', errorCode: 'UNAUTHORIZED' }, 403)
      }
      await pool.query(`UPDATE friendships SET status = 'blocked', updated_at = NOW() WHERE id = $1`, [friendshipId])
    } else if (action === 'remove') {
      if (friendship.requester_id !== user.id && friendship.addressee_id !== user.id) {
        return c.json({ success: false, error: 'Not authorized', errorCode: 'UNAUTHORIZED' }, 403)
      }
      await pool.query(`DELETE FROM friendships WHERE id = $1`, [friendshipId])
    }

    return c.json({
      success: true,
      message: `Friend ${action}ed`,
      data: { friendshipId, action }
    })
  } catch (error) {
    console.error('Friend action error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// CALENDAR ENDPOINTS
// ============================================

app.get('/api/v1/calendar/events', optionalAuth, validateQuery(z.object({
  start: z.string().optional(),
  end: z.string().optional(),
  type: z.string().optional(),
})), async (c) => {
  try {
    const { start, end, type } = (c as any).validatedQuery

    let query = `SELECT * FROM calendar_events WHERE 1=1`
    const params: any[] = []
    let paramIndex = 1

    if (start) {
      query += ` AND end_at >= $${paramIndex}`
      params.push(new Date(start))
      paramIndex++
    }

    if (end) {
      query += ` AND start_at <= $${paramIndex}`
      params.push(new Date(end))
      paramIndex++
    }

    if (type) {
      query += ` AND event_type = $${paramIndex}`
      params.push(type)
      paramIndex++
    }

    query += ` ORDER BY start_at ASC`

    const result = await pool.query(query, params)

    return c.json({
      success: true,
      data: { events: result.rows }
    })
  } catch (error) {
    console.error('Get calendar events error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

// ============================================
// NEWS/HIGHLIGHTS ENDPOINTS
// ============================================

app.get('/api/v1/highlights', optionalAuth, validateQuery(z.object({
  limit: z.string().optional(),
})), async (c) => {
  try {
    const { limit } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 20

    const result = await pool.query(`
      SELECT * FROM highlights
      ORDER BY created_at DESC
      LIMIT $1
    `, [limitNum])

    return c.json({
      success: true,
      data: { highlights: result.rows }
    })
  } catch (error) {
    console.error('Get highlights error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

app.get('/api/v1/news/featured', optionalAuth, validateQuery(z.object({
  limit: z.string().optional(),
})), async (c) => {
  try {
    const { limit } = (c as any).validatedQuery
    const limitNum = limit ? parseInt(limit, 10) : 10

    const result = await pool.query(`
      SELECT * FROM news
      WHERE featured = TRUE
      ORDER BY published_at DESC
      LIMIT $1
    `, [limitNum])

    return c.json({
      success: true,
      data: { news: result.rows }
    })
  } catch (error) {
    console.error('Get featured news error:', error)
    return c.json({ success: false, error: (error as any)?.message || String(error), errorCode: 'SERVER_ERROR' }, 500)
  }
})

export default app