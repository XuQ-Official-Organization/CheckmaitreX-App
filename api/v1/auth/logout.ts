import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../lib/db'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    // Get session token from cookie
    const cookies = req.headers.cookie || ''
    const sessionMatch = cookies.match(/cmx_session=([^;]+)/)
    const sessionToken = sessionMatch?.[1]

    if (sessionToken) {
      // Revoke session
      await pool.query(
        `UPDATE cmx_sessions SET revoked = true WHERE session_token = $1`,
        [sessionToken]
      )
    }

    // Clear cookies
    res.setHeader('Set-Cookie', [
      'cmx_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
      'cmx_refresh=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
    ])

    return res.status(200).json({ success: true, message: 'Logged out successfully' })
  } catch (error) {
    console.error('Logout error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}