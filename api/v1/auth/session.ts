import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../lib/db'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    // Get session token from cookie
    const cookies = req.headers.cookie || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (!sessionToken) {
      return res.status(200).json({ success: false, authenticated: false, errorCode: 'NO_SESSION' })
    }

    // Find valid session
    const result = await pool.query(
      `SELECT s.*, a.id, a.email, a.username, a.cmx_player_id, a.country_code, a.verified_badge, a.account_status
       FROM cmx_sessions s
       JOIN cmx_accounts a ON s.user_id = a.id
       WHERE s.session_token = $1 AND s.expires_at > NOW() AND s.revoked = false`,
      [sessionToken]
    )

    if (result.rows.length === 0) {
      return res.status(200).json({ success: false, authenticated: false, errorCode: 'SESSION_EXPIRED' })
    }

    const session = result.rows[0]

    if (session.account_status !== 'active') {
      return res.status(200).json({ success: false, authenticated: false, errorCode: 'ACCOUNT_INACTIVE' })
    }

    return res.status(200).json({
      success: true,
      authenticated: true,
      data: {
        user: {
          id: session.id,
          email: session.email,
          username: session.username,
          cmxPlayerId: session.cmx_player_id,
          countryCode: session.country_code,
          verifiedBadge: session.verified_badge,
        },
        sessionExpires: session.expires_at,
      }
    })
  } catch (error) {
    console.error('Session check error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}