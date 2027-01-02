const RESEND_API_KEY = process.env.RESEND_API_KEY
const FROM_EMAIL = 'CheckmaîtréX <noreply@checkmaitrex.com>'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://checkmaitrex.vercel.app'

export async function sendEmail(to: string, subject: string, html: string, text?: string): Promise<boolean> {
  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY not configured')
    return false
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''),
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('Resend API error:', error)
      return false
    }
    return true
  } catch (error) {
    console.error('Email send error:', error)
    return false
  }
}

export async function sendVerificationEmail(email: string, verificationUrl: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0a0d12 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #b38724; margin: 0; font-size: 28px; font-weight: 700;">CheckmaîtréX App</h1>
          <p style="color: #888; margin: 8px 0 0;">Official Web App Platform</p>
        </div>
        
        <h2 style="color: #fff; margin-top: 0;">Verify Your Email</h2>
        <p style="color: #ccc;">Welcome to CheckmaîtréX! Please verify your email address to activate your account.</p>
        
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verificationUrl}" style="background: linear-gradient(135deg, #b38724 0%, #d4a537 100%); color: #0a0d12; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        
        <p style="color: #888; font-size: 14px;">Or copy this link:</p>
        <p style="color: #b38724; word-break: break-all; font-size: 13px; background: #1a1a2e; padding: 12px; border-radius: 8px;">${verificationUrl}</p>
        
        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
        
        <p style="color: #666; font-size: 13px; margin: 0;">
          This link expires in 24 hours. If you didn't create an account, please ignore this email.
        </p>
      </div>
    </body>
    </html>
  `
  return sendEmail(email, 'Verify your CheckmaîtréX App account', html)
}

export async function sendResetPasswordEmail(email: string, resetUrl: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0a0d12 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #b38724; margin: 0; font-size: 28px; font-weight: 700;">CheckmaîtréX App</h1>
        </div>
        
        <h2 style="color: #fff; margin-top: 0;">Reset Your Password</h2>
        <p style="color: #ccc;">You requested a password reset. Click the button below to create a new password.</p>
        
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" style="background: linear-gradient(135deg, #b38724 0%, #d4a537 100%); color: #0a0d12; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p style="color: #888; font-size: 14px;">Or copy this link:</p>
        <p style="color: #b38724; word-break: break-all; font-size: 13px; background: #1a1a2e; padding: 12px; border-radius: 8px;">${resetUrl}</p>
        
        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
        
        <p style="color: #666; font-size: 13px; margin: 0;">
          This link expires in 1 hour. If you didn't request this, please ignore this email.
        </p>
      </div>
    </body>
    </html>
  `
  return sendEmail(email, 'Reset your CheckmaîtréX App password', html)
}

export async function sendOTPEmail(email: string, otp: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0a0d12 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #b38724; margin: 0; font-size: 28px; font-weight: 700;">CheckmaîtréX App</h1>
        </div>
        
        <h2 style="color: #fff; margin-top: 0;">Your Verification Code</h2>
        <p style="color: #ccc;">Enter this 6-digit code to verify your email:</p>
        
        <div style="text-align: center; margin: 32px 0;">
          <span style="background: #1a1a2e; color: #b38724; font-size: 32px; letter-spacing: 8px; padding: 20px 40px; border-radius: 12px; font-weight: 700; font-family: monospace;">${otp}</span>
        </div>
        
        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
        
        <p style="color: #666; font-size: 13px; margin: 0;">
          This code expires in 10 minutes. If you didn't request this, please ignore this email.
        </p>
      </div>
    </body>
    </html>
  `
  return sendEmail(email, 'Your CheckmaîtréX verification code', html)
}