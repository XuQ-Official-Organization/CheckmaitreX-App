import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../../lib/db'
import { generateSessionToken, generateRefreshToken, COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS } from '../../../lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    const { email, code } = req.body

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid email required', errorCode: 'INVALID_EMAIL' })
    }
    if (!code || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ success: false, error: 'Enter the 6-digit code', errorCode: 'INVALID_OTP' })
    }

    // Find account with matching OTP
    const result = await pool.query(
      `SELECT * FROM cmx_accounts 
       WHERE email = $1 AND email_verification_otp = $2 AND email_verification_otp_expires > NOW()`,
      [email.toLowerCase(), code]
    )

    if (result.rows.length === 0) {
      return res.status(400).json({ success: false, error: 'Invalid or expired code', errorCode: 'INVALID_OTP' })
    }

    const account = result.rows[0]

    // Mark as verified
    await pool.query(
      `UPDATE cmx_accounts 
       SET account_status = 'active', email_verified = true, email_verification_otp = NULL, email_verification_otp_expires = NULL
       WHERE id = $1`,
      [account.id]
    )

    // Generate tokens
    const sessionToken = generateSessionToken()
    const refreshToken = generateRefreshToken()
    const sessionExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    const refreshExpires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)

    // Store session
    await pool.query(
      `INSERT INTO cmx_sessions (session_token, refresh_token, user_id, expires_at, refresh_expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [sessionToken, refreshToken, account.id, sessionExpires, refreshExpires]
    )

    // Set cookies
    res.setHeader('Set-Cookie', [
      `cmx_session=${sessionToken}; ${Object.entries(COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
      `cmx_refresh=${refreshToken}; ${Object.entries(REFRESH_COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
    ])

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',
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
    console.error('OTP verification error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}