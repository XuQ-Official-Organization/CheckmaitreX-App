import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../../lib/db'
import { generateSessionToken, generateRefreshToken, COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS } from '../../../lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    // Get refresh token from cookie
    const cookies = req.headers.cookie || ''
    const refreshMatch = cookies.match(/cmx_refresh=([^;]+)/)
    const refreshToken = refreshMatch?.[1]

    if (!refreshToken) {
      return res.status(401).json({ success: false, error: 'No refresh token', errorCode: 'NO_REFRESH_TOKEN' })
    }

    // Find valid refresh token
    const result = await pool.query(
      `SELECT s.*, a.id, a.email, a.username, a.cmx_player_id, a.country_code, a.verified_badge, a.account_status
       FROM cmx_sessions s
       JOIN cmx_accounts a ON s.user_id = a.id
       WHERE s.refresh_token = $1 AND s.refresh_expires_at > NOW() AND s.revoked = false`,
      [refreshToken]
    )

    if (result.rows.length === 0) {
      // Clear cookies
      res.setHeader('Set-Cookie', [
        'cmx_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
        'cmx_refresh=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
      ])
      return res.status(401).json({ success: false, error: 'Refresh token expired', errorCode: 'REFRESH_EXPIRED' })
    }

    const session = result.rows[0]

    if (session.account_status !== 'active') {
      return res.status(401).json({ success: false, error: 'Account inactive', errorCode: 'ACCOUNT_INACTIVE' })
    }

    // Generate new tokens
    const newSessionToken = generateSessionToken()
    const newRefreshToken = generateRefreshToken()
    const sessionExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    const refreshExpires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)

    // Update session
    await pool.query(
      `UPDATE cmx_sessions SET session_token = $1, refresh_token = $2, expires_at = $3, refresh_expires_at = $4, updated_at = NOW()
       WHERE id = $5`,
      [newSessionToken, newRefreshToken, sessionExpires, refreshExpires, session.id]
    )

    // Set new cookies
    res.setHeader('Set-Cookie', [
      `cmx_session=${newSessionToken}; ${Object.entries(COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
      `cmx_refresh=${newRefreshToken}; ${Object.entries(REFRESH_COOKIE_OPTIONS).map(([k, v]) => `${k}=${v}`).join('; ')}`,
    ])

    return res.status(200).json({
      success: true,
      message: 'Session refreshed',
      data: {
        sessionExpires: sessionExpires.toISOString(),
      }
    })
  } catch (error) {
    console.error('Session refresh error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}