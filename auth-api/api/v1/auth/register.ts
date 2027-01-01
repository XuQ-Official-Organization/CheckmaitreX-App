import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getPool } from '../../lib/db'
import { hashPassword, generatePlayerId } from '../../lib/auth'
import { sendVerificationEmail } from '../../lib/email'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const pool = getPool()
  
  try {
    const { email, username, password, countryCode } = req.body

    // Validation
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Invalid email', errorCode: 'INVALID_EMAIL' })
    }
    if (!username || username.length < 4 || username.length > 15 || !/^[a-z0-9_]+$/.test(username)) {
      return res.status(400).json({ success: false, error: 'Username: 4-15 chars, lowercase, numbers, underscore only', errorCode: 'INVALID_USERNAME' })
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters', errorCode: 'WEAK_PASSWORD' })
    }
    if (!countryCode || countryCode.length !== 2) {
      return res.status(400).json({ success: false, error: 'Invalid country code', errorCode: 'INVALID_COUNTRY' })
    }

    // Check duplicates
    const existingEmail = await pool.query('SELECT 1 FROM cmx_accounts WHERE email = $1', [email.toLowerCase()])
    if (existingEmail.rows.length > 0) {
      return res.status(409).json({ success: false, error: 'Account already exists', errorCode: 'DUPLICATE_EMAIL' })
    }
    const existingUsername = await pool.query('SELECT 1 FROM cmx_accounts WHERE username = $1', [username])
    if (existingUsername.rows.length > 0) {
      return res.status(409).json({ success: false, error: 'Username taken', errorCode: 'DUPLICATE_USERNAME' })
    }

    // Generate Player ID
    const cmxPlayerId = await generatePlayerId(pool)

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create account (pending verification)
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    await pool.query(
      `INSERT INTO cmx_accounts (email, username, password_hash, country_code, cmx_player_id, account_status, email_verification_otp, email_verification_otp_expires, created_at)
       VALUES ($1, $2, $3, $4, $5, 'pending_verification', $6, $7, NOW())`,
      [email.toLowerCase(), username, passwordHash, countryCode.toUpperCase(), cmxPlayerId, otp, otpExpires]
    )

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://checkmaitrex.vercel.app'}/auth?verify=${encodeURIComponent(otp)}&email=${encodeURIComponent(email)}`
    await sendVerificationEmail(email, verificationUrl)

    return res.status(201).json({ 
      success: true, 
      message: 'Account created. Please verify your email.',
      data: { email, username, cmxPlayerId }
    })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', errorCode: 'SERVER_ERROR' })
  }
}