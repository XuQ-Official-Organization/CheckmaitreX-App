import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../../lib/db'
import { sendVerificationEmail } from '../../../lib/email'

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
      return res.status(200).json({ success: true, message: 'If an account exists, a verification email has been sent' })
    }

    const account = result.rows[0]

    if (account.account_status === 'active' && account.email_verified) {
      return res.status(400).json({ success: false, error: 'Email already verified', errorCode: 'ALREADY_VERIFIED' })
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000)

    await pool.query(
      `UPDATE cmx_accounts SET email_verification_otp = $1, email_verification_otp_expires = $2 WHERE id = $3`,
      [otp, otpExpires, account.id]
    )

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://checkmaitrex.vercel.app'}/auth?verify=${encodeURIComponent(otp)}&email=${encodeURIComponent(email)}`
    await sendVerificationEmail(email, verificationUrl)

    return res.status(200).json({ success: true, message: 'Verification email sent' })
  } catch (error) {
    console.error('Resend verification error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}