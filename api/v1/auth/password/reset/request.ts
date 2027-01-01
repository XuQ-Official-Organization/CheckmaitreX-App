import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../../lib/db'
import { sendResetPasswordEmail } from '../../../lib/email'
import crypto from 'crypto'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    const { email } = req.body

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid email required', errorCode: 'INVALID_EMAIL' })
    }

    // Find account
    const result = await pool.query('SELECT * FROM cmx_accounts WHERE email = $1', [email.toLowerCase()])
    if (result.rows.length === 0) {
      // Don't reveal if account exists
      return res.status(200).json({ success: true, message: 'If an account exists, a reset link has been sent' })
    }

    const account = result.rows[0]

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await pool.query(
      `UPDATE cmx_accounts SET password_reset_token = $1, password_reset_expires = $2 WHERE id = $3`,
      [resetToken, resetExpires, account.id]
    )

    // Send reset email
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://checkmaitrex.vercel.app'}/auth?reset=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(email)}`
    await sendResetPasswordEmail(email, resetUrl)

    return res.status(200).json({ success: true, message: 'Password reset email sent' })
  } catch (error) {
    console.error('Password reset request error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}