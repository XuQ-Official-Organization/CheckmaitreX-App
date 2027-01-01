import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../lib/db'
import { verifyPassword, generateSessionToken, generateRefreshToken, COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS } from '../../lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    const { identifier, password, rememberMe } = req.body

    if (!identifier || !password) {
      return res.status(400).json({ success: false, error: 'Identifier and password required', errorCode: 'MISSING_CREDENTIALS' })
    }

    // Find account by email, username, or CMX ID
    let account
    if (identifier.includes('@')) {
      const result = await pool.query('SELECT * FROM cmx_accounts WHERE email = $1', [identifier.toLowerCase()])
      account = result.rows[0]
    } else if (identifier.startsWith('CMX-')) {
      const result = await pool.query('SELECT * FROM cmx_accounts WHERE cmx_player_id = $1', [identifier])
      account = result.rows[0]
    } else {
      const result = await pool.query('SELECT * FROM cmx_accounts WHERE username = $1', [identifier])
      account = result.rows[0]
    }

    if (!account) {
      return res.status(401).json({ success: false, error: 'Invalid credentials', errorCode: 'INVALID_CREDENTIALS' })
    }

    // Check password
    const validPassword = await verifyPassword(password, account.password_hash)
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials', errorCode: 'INVALID_CREDENTIALS' })
    }

    // Check account status
    if (account.account_status === 'pending_verification') {
      return res.status(403).json({ success: false, error: 'Please verify your email before signing in', errorCode: 'EMAIL_NOT_VERIFIED' })
    }
    if (account.account_status === 'suspended') {
      return res.status(403).json({ success: false, error: 'This account has been suspended', errorCode: 'ACCOUNT_SUSPENDED' })
    }
    if (account.account_status === 'restricted') {
      return res.status(403).json({ success: false, error: 'This account has been restricted', errorCode: 'ACCOUNT_RESTRICTED' })
    }

    // Generate tokens
    const sessionToken = generateSessionToken()
    const refreshToken = generateRefreshToken()
    const sessionExpires = new Date(Date.now() + (rememberMe ? 90 : 30) * 24 * 60 * 60 * 1000)
    const refreshExpires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)

    // Store session
    await pool.query(
      `INSERT INTO cmx_sessions (session_token, refresh_token, user_id, expires_at, refresh_expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [sessionToken, refreshToken, account.id, sessionExpires, refreshExpires]
    )

    // Update last login
    await pool.query('UPDATE cmx_accounts SET last_login = NOW() WHERE id = $1', [account.id])

    // Set cookies
    res.setHeader('Set-Cookie', [
      `cmx_session=${sessionToken}; ${Object.entries(COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
      `cmx_refresh=${refreshToken}; ${Object.entries(REFRESH_COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
    ])

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: {
          id: account.id,
          email: account.email,
          username: account.username,
          cmxPlayerId: account.cmx_player_id,
          countryCode: account.country_code,
          verifiedBadge: account.verified_badge,
        },
        sessionExpires: sessionExpires.toISOString(),
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}