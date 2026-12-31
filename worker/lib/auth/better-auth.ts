/**
 * Better Auth Configuration for Cloudflare Workers
 * Self-hosted Better Auth on Neon PostgreSQL via Hyperdrive
 */

import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { sendResetPasswordEmail } from "./email/resend";
import { cmxPlayerIdPlugin } from "./plugins/cmx-player-id";
import { usernamePlugin } from "./plugins/username";
import { accountStatusPlugin } from "./plugins/account-status";
import { verifiedBadgePlugin } from "./plugins/verified-badge";

export interface AuthEnv {
  HYPERDRIVE: { connectionString: string };
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  RESEND_API_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_SITE_KEY: string;
}

export function createAuth(env: AuthEnv) {
  // Create Neon connection pool via Hyperdrive
  const pool = new Pool({
    connectionString: env.HYPERDRIVE.connectionString,
    max: 10,
  });

  return betterAuth({
    database: pool,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      // CMX uses a 6-digit email OTP instead of Better Auth's link. The
      // password policy is intentionally permissive apart from the 60-char cap.
      minPasswordLength: 1,
      maxPasswordLength: 60,
      sendResetPassword: async ({ user, url }) => {
        await sendResetPasswordEmail(user.email, url, env.RESEND_API_KEY);
      },
    },

    session: {
      cookieCache: {
        enabled: true,
        maxAge: 60 * 60 * 24 * 30, // 30 days
      },
      expiresIn: 60 * 60 * 24 * 7, // 7 days idle
      updateAge: 60 * 60 * 24, // 1 day
    },

    advanced: {
      casing: "snake", // CMX schema uses snake_case columns
      cookiePrefix: "cmx",
      useSecureCookies: true,
      crossSubDomainCookies: {
        enabled: false, // We use Vercel proxy for same-origin
      },
    },

    plugins: [
      cmxPlayerIdPlugin(),
      usernamePlugin(),
      accountStatusPlugin(),
      verifiedBadgePlugin(),
    ],

    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path === "/sign-in/email",
          handler: async (ctx) => {
            // Resolve username or CMX Player ID to email before authentication
            const { email } = ctx.body as { email: string; password: string };
            if (!email.includes("@") || email.startsWith("CMX-")) {
              const resolvedEmail = await resolveIdentifierToEmail(email, pool);
              if (resolvedEmail) {
                ctx.body.email = resolvedEmail;
              }
            }
          },
        },
        {
          matcher: (ctx) => ctx.path === "/sign-up/email",
          handler: async (ctx) => {
            // Validate Turnstile token for registration
            const { turnstileToken } = ctx.body as { turnstileToken?: string };
            if (!turnstileToken) {
              throw new Error("TURNSTILE_REQUIRED");
            }
            const verified = await verifyTurnstile(turnstileToken, "cmx_register", env.TURNSTILE_SECRET_KEY);
            if (!verified) {
              throw new Error("TURNSTILE_FAILED");
            }
          },
        },
      ],
    },

    // Custom error messages to prevent account enumeration
    errorCodes: {
      USER_NOT_FOUND: "Invalid credentials",
      INVALID_PASSWORD: "Invalid credentials",
      EMAIL_NOT_VERIFIED: "Please verify your email before signing in",
      ACCOUNT_SUSPENDED: "This account has been suspended",
      ACCOUNT_RESTRICTED: "This account has been restricted",
    },
  });
}

async function resolveIdentifierToEmail(identifier: string, pool: Pool): Promise<string | null> {
  if (identifier.includes("@")) {
    // Email provided directly
    const result = await pool.query(
      "SELECT email FROM cmx_accounts WHERE email = $1",
      [identifier.toLowerCase()]
    );
    return result.rows[0]?.email || null;
  }

  if (identifier.startsWith("CMX-")) {
    // CMX Player ID
    const result = await pool.query(
      "SELECT email FROM cmx_accounts WHERE cmx_player_id = $1",
      [identifier]
    );
    return result.rows[0]?.email || null;
  }

  // Username
  const result = await pool.query(
    "SELECT email FROM cmx_accounts WHERE username = $1",
    [identifier]
  );
  return result.rows[0]?.email || null;
}

export async function verifyTurnstile(token: string, action: string, secretKey: string): Promise<boolean> {
  const formData = new URLSearchParams();
  formData.append("secret", secretKey);
  formData.append("response", token);
  formData.append("action", action);

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });

    const data = await response.json() as { success: boolean; action?: string; "error-codes"?: string[] };
    return data.success && data.action === action;
  } catch {
    return false;
  }
}

export type AuthInstance = ReturnType<typeof createAuth>;