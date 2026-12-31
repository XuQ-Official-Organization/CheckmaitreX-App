/**
 * Email verification OTP for CMX accounts.
 *
 * Sign-up creates a 6-digit code, stores only its SHA-256 hash (peppered with
 * BETTER_AUTH_SECRET), and e-mails it. Verification flips the Better Auth user
 * and the CMX account to active. Codes expire in 10 minutes and allow five
 * attempts before they are consumed.
 */

import type { Pool } from "pg";
import { sendEmail, type AppsScriptMailer } from "./email/email";

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_PURPOSE = "email_verification";

let schemaReady = false;

export async function ensureOtpSchema(pool: Pool): Promise<void> {
  if (schemaReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cmx_otp_codes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'email_verification',
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      consumed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_cmx_otp_user_lookup
       ON cmx_otp_codes (user_id, purpose, consumed_at, created_at DESC);`
  );
  schemaReady = true;
}

function generateOtp(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => (byte % 10).toString()).join("");
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashOtp(code: string, secret: string): Promise<string> {
  return sha256Hex(`${secret}:${code}`);
}

export async function createOtpCode(
  pool: Pool,
  userId: string,
  email: string,
  secret: string
): Promise<string> {
  // Only one live code per account/purpose; older codes are retired immediately.
  await pool.query(
    "DELETE FROM cmx_otp_codes WHERE user_id = $1 AND purpose = $2",
    [userId, OTP_PURPOSE]
  );
  const code = generateOtp();
  const codeHash = await hashOtp(code, secret);
  await pool.query(
    `INSERT INTO cmx_otp_codes (user_id, email, code_hash, purpose, expires_at)
     VALUES ($1, $2, $3, $4, now() + interval '10 minutes')`,
    [userId, email.toLowerCase(), codeHash, OTP_PURPOSE]
  );
  return code;
}

export async function verifyOtpCode(
  pool: Pool,
  email: string,
  code: string,
  secret: string
): Promise<{ ok: true; userId: string } | { ok: false; reason: "INVALID" | "EXPIRED" | "ATTEMPTS" }> {
  const result = await pool.query(
    `SELECT o.id, o.code_hash, o.attempts, o.expires_at, o.consumed_at,
            u.id AS user_id, u."accountStatus" AS account_status, u."emailVerified" AS email_verified
       FROM cmx_otp_codes o
       JOIN "user" u ON u.id = o.user_id
      WHERE o.email = $1
        AND o.purpose = $2
        AND o.consumed_at IS NULL
      ORDER BY o.created_at DESC
      LIMIT 1`,
    [email.toLowerCase(), OTP_PURPOSE]
  );

  const row = result.rows[0];
  if (!row) return { ok: false, reason: "INVALID" };

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await pool.query("UPDATE cmx_otp_codes SET consumed_at = NOW() WHERE id = $1", [row.id]);
    return { ok: false, reason: "EXPIRED" };
  }

  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    await pool.query("UPDATE cmx_otp_codes SET consumed_at = NOW() WHERE id = $1", [row.id]);
    return { ok: false, reason: "ATTEMPTS" };
  }

  const codeHash = await hashOtp(code, secret);
  if (row.code_hash !== codeHash) {
    const attempts = row.attempts + 1;
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await pool.query(
        "UPDATE cmx_otp_codes SET attempts = $2, consumed_at = NOW() WHERE id = $1",
        [row.id, attempts]
      );
    } else {
      await pool.query("UPDATE cmx_otp_codes SET attempts = $2 WHERE id = $1", [row.id, attempts]);
    }
    return { ok: false, reason: "INVALID" };
  }

  // Consume the code and activate both the Better Auth user and the CMX account.
  await pool.query("UPDATE cmx_otp_codes SET consumed_at = NOW() WHERE id = $1", [row.id]);
  await pool.query(
    `UPDATE "user"
        SET "emailVerified" = TRUE,
            "accountStatus" = 'active'
      WHERE id = $1`,
    [row.user_id]
  );
  await pool.query(
    "UPDATE cmx_accounts SET account_status = 'active' WHERE user_id = $1",
    [row.user_id]
  );

  return { ok: true, userId: row.user_id };
}

export async function sendOtpEmail(email: string, code: string, mailer: AppsScriptMailer): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a4a;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; width: 64px; height: 64px; background: linear-gradient(135deg, #b38724 0%, #f0d48a 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0f0f1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <path d="M9 12l2 2 4-4"></path>
            </svg>
          </div>
        </div>

        <h1 style="color: #f3f1eb; font-size: 26px; font-weight: 700; margin: 0 0 12px; text-align: center;">Verify your CheckmaîtréX account</h1>

        <p style="color: #a7a39a; font-size: 15px; margin: 0 0 24px; text-align: center;">
          Use this 6-digit code to activate your account. It expires in 10 minutes.
        </p>

        <div style="text-align: center; margin: 28px 0;">
          <div style="display: inline-block; background: #0b0b12; border: 1px solid #b38724; border-radius: 14px; padding: 18px 34px;">
            <span style="color: #f0d48a; font-size: 34px; font-weight: 800; letter-spacing: 0.28em;">${code}</span>
          </div>
        </div>

        <p style="color: #7f7d78; font-size: 13px; margin: 0 0 8px; text-align: center;">
          If you did not create an account, please ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #2a2a4a; margin: 28px 0;">

        <p style="color: #6f6c66; font-size: 11px; margin: 0; text-align: center;">
          Never share this code with anyone. CheckmaîtréX will never ask for it.
        </p>
      </div>
    </body>
    </html>
  `;

  await sendEmail(
    {
      to: email,
      subject: "Your CheckmaîtréX verification code",
      html,
      text: `Your CheckmaîtréX verification code is ${code}. It expires in ${OTP_TTL_MINUTES} minutes. If you did not create an account, ignore this email.`,
    },
    mailer
  );
}