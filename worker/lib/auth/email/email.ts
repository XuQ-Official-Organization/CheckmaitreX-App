/**
 * Transactional email via Google Apps Script (Gmail sender).
 * Transactional emails for verification, OTP, and password reset.
 *
 * Sender: CheckmaîtréX App <cmx.id@gmail.com>
 * The Apps Script web app is configured with APPS_SCRIPT_URL/APPS_SCRIPT_SECRET.
 */

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface AppsScriptMailer {
  APPS_SCRIPT_URL: string;
  APPS_SCRIPT_SECRET: string;
}

export async function sendEmail(options: EmailOptions, mailer: AppsScriptMailer): Promise<void> {
  if (!mailer.APPS_SCRIPT_URL || !mailer.APPS_SCRIPT_SECRET) {
    throw new Error("Apps Script mailer is not configured (APPS_SCRIPT_URL/APPS_SCRIPT_SECRET missing)");
  }

  const response = await fetch(mailer.APPS_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token: mailer.APPS_SCRIPT_SECRET,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    }),
  });

  const raw = await response.text().catch(() => "");
  let payload: any = null;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.ok) {
    throw new Error(`Email delivery failed (${response.status}): ${raw.slice(0, 500)}`);
  }
}

export async function sendVerificationEmail(email: string, verificationUrl: string, mailer: AppsScriptMailer): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="display: inline-block; width: 64px; height: 64px; background: linear-gradient(135deg, #b38724 0%, #f0d48a 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0f0f1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
              <path d="M2 17l10 5 10-5"></path>
              <path d="M2 12l10 5 10-5"></path>
            </svg>
          </div>
        </div>
        
        <h1 style="color: #f3f1eb; font-size: 28px; font-weight: 700; margin: 0 0 16px; text-align: center;">Welcome to CheckmaîtréX</h1>
        
        <p style="color: #a7a39a; font-size: 16px; margin: 0 0 24px; text-align: center;">Verify your email address to activate your account and start your chess journey.</p>
        
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verificationUrl}" style="display: inline-block; background: linear-gradient(135deg, #f0d48a 0%, #b38724 100%); color: #0f0f1a; font-weight: 700; font-size: 14px; padding: 16px 32px; border-radius: 8px; text-decoration: none; letter-spacing: 0.05em; text-transform: uppercase; box-shadow: 0 4px 20px rgba(179, 135, 36, 0.4);">
            Verify Email Address
          </a>
        </div>
        
        <p style="color: #7f7d78; font-size: 13px; margin: 24px 0 0; text-align: center;">
          Or copy this link: <br>
          <a href="${verificationUrl}" style="color: #b38724; word-break: break-all;">${verificationUrl}</a>
        </p>
        
        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
        
        <p style="color: #7f7d78; font-size: 12px; margin: 0; text-align: center;">
          This link expires in 24 hours. If you didn't create an account, please ignore this email.
        </p>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Verify your CheckmaîtréX account",
    html,
    text: `Verify your CheckmaîtréX account: ${verificationUrl}\n\nThis link expires in 24 hours. If you didn't create an account, ignore this email.`,
  }, mailer);
}

export async function sendResetPasswordEmail(email: string, resetUrl: string, mailer: AppsScriptMailer): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="display: inline-block; width: 64px; height: 64px; background: linear-gradient(135deg, #b38724 0%, #f0d48a 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0f0f1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
        </div>
        
        <h1 style="color: #f3f1eb; font-size: 28px; font-weight: 700; margin: 0 0 16px; text-align: center;">Reset Your Password</h1>
        
        <p style="color: #a7a39a; font-size: 16px; margin: 0 0 24px; text-align: center;">You requested a password reset. Click the button below to create a new password.</p>
        
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #f0d48a 0%, #b38724 100%); color: #0f0f1a; font-weight: 700; font-size: 14px; padding: 16px 32px; border-radius: 8px; text-decoration: none; letter-spacing: 0.05em; text-transform: uppercase; box-shadow: 0 4px 20px rgba(179, 135, 36, 0.4);">
            Reset Password
          </a>
        </div>
        
        <p style="color: #7f7d78; font-size: 13px; margin: 24px 0 0; text-align: center;">
          Or copy this link: <br>
          <a href="${resetUrl}" style="color: #b38724; word-break: break-all;">${resetUrl}</a>
        </p>
        
        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 32px 0;">
        
        <p style="color: #7f7d78; font-size: 12px; margin: 0; text-align: center;">
          This link expires in 1 hour. If you didn't request this, please ignore this email.
        </p>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Reset your CheckmaîtréX password",
    html,
    text: `Reset your CheckmaîtréX password: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
  }, mailer);
}