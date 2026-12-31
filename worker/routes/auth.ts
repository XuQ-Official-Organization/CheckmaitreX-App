/**
 * CMX Custom Auth Routes
 * Handles registration with Turnstile, CMX-specific flows
 */

import type { AuthInstance } from "../lib/auth/better-auth";
import { verifyTurnstile } from "../lib/auth/better-auth";
import { generateUniquePlayerId } from "../lib/auth/plugins/cmx-player-id";
import { Pool } from "pg";
import { SecurityMiddleware } from "../lib/middleware/security";

export interface Env {
  HYPERDRIVE: { connectionString: string };
  TURNSTILE_SECRET_KEY: string;
}

export async function handleAuthRoutes(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "https://checkmaitrex.vercel.app",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Max-Age": "86400",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/cmx", "");

  const pool = new Pool({ connectionString: env.HYPERDRIVE.connectionString });
  const security = new SecurityMiddleware(pool);

  try {
    // Apply security middleware (rate limiting, CSRF, origin validation)
    const securityResponse = await security.middleware(request, path);
    if (securityResponse) {
      return securityResponse;
    }

    switch (path) {
      case "/register":
        return await handleRegister(request, env, auth, pool);
      case "/login":
        return await handleLogin(request, env, auth, pool);
      case "/session":
        return await handleSession(request, env, auth);
      case "/logout":
        return await handleLogout(request, env, auth);
      case "/logout-all":
        return await handleLogoutAll(request, env, auth);
      case "/session/refresh":
        return await handleSessionRefresh(request, env, auth);
      case "/email/verification/resend":
        return await handleEmailVerificationResend(request, env, auth, pool);
      case "/email/verification/confirm":
        return await handleEmailVerificationConfirm(request, env, auth, pool);
      case "/password/reset/request":
        return await handlePasswordResetRequest(request, env, auth, pool);
      case "/password/reset/confirm":
        return await handlePasswordResetConfirm(request, env, auth, pool);
      default:
        return new Response(JSON.stringify({ error: "Not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
    }
  } catch (error) {
    console.error("Auth route error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } finally {
    await pool.end();
  }
}

async function handleRegister(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as {
    email: string;
    username: string;
    password: string;
    countryCode: string;
    turnstileToken: string;
  };

  // Verify Turnstile
  const turnstileResult = await verifyTurnstile(
    body.turnstileToken,
    "cmx_register",
    env.TURNSTILE_SECRET_KEY
  );

  if (!turnstileResult) {
    return new Response(JSON.stringify({
      success: false,
      error: "Security verification failed",
      errorCode: "TURNSTILE_FAILED",
    }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Validate input
  if (!body.email || !body.email.includes("@")) {
    return errorResponse("Invalid email", "INVALID_EMAIL");
  }
  if (!body.username || body.username.length < 3 || body.username.length > 20) {
    return errorResponse("Username must be 3-20 characters", "INVALID_USERNAME");
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(body.username)) {
    return errorResponse("Username can only contain letters, numbers, underscore, hyphen", "INVALID_USERNAME_FORMAT");
  }
  if (!body.password || body.password.length < 8) {
    return errorResponse("Password must be at least 8 characters", "WEAK_PASSWORD");
  }
  if (!body.countryCode || body.countryCode.length !== 2) {
    return errorResponse("Invalid country code", "INVALID_COUNTRY");
  }

  // Check for existing accounts
  const existingEmail = await pool.query("SELECT 1 FROM cmx_accounts WHERE email = $1", [body.email.toLowerCase()]);
  if (existingEmail.rows.length > 0) {
    return errorResponse("Account already exists", "DUPLICATE_EMAIL");
  }

  const existingUsername = await pool.query("SELECT 1 FROM cmx_accounts WHERE username = $1", [body.username]);
  if (existingUsername.rows.length > 0) {
    return errorResponse("Username taken", "DUPLICATE_USERNAME");
  }

  // Generate unique CMX Player ID with collision retry
  let cmxPlayerId: string;
  try {
    cmxPlayerId = await generateUniquePlayerId(pool);
  } catch (error) {
    return errorResponse("Failed to generate unique Player ID", "PLAYER_ID_GENERATION_FAILED");
  }

  // Register via Better Auth with generated Player ID and country code
  const result = await auth.api.signUpEmail({
    body: {
      email: body.email,
      password: body.password,
      name: body.username, // Better Auth uses 'name' for username
      cmxPlayerId,
      accountStatus: "pending_verification",
      verifiedBadge: false,
      countryCode: body.countryCode.toUpperCase(),
    },
    headers: request.headers,
  });

  if (result.error) {
    return errorResponse(result.error.message, result.error.code || "REGISTRATION_FAILED");
  }

  // Create CMX account record with all fields (Better Auth creates user, we create CMX account)
  try {
    await pool.query(
      `INSERT INTO cmx_accounts (
        user_id, cmx_player_id, username, email, account_status, verified_badge, country_code
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (user_id) DO NOTHING`,
      [
        result.data.user.id,
        cmxPlayerId,
        body.username,
        body.email.toLowerCase(),
        "pending_verification",
        false,
        body.countryCode.toUpperCase(),
      ]
    );
  } catch (error) {
    console.error("Failed to create CMX account record:", error);
    // Don't fail registration if CMX account creation fails - user exists in Better Auth
  }

  return new Response(JSON.stringify({
    success: true,
    message: "Registration successful. Please verify your email.",
    user: {
      userId: result.data.user.id,
      cmxPlayerId,
      username: body.username,
      email: body.email,
      status: "pending_verification",
    },
  }), {
    status: 201,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleLogin(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as {
    identifier: string; // email, username, or CMX-XXXXX
    password: string;
    turnstileToken: string;
  };

  // Verify Turnstile
  const turnstileResult = await verifyTurnstile(
    body.turnstileToken,
    "cmx_login",
    env.TURNSTILE_SECRET_KEY
  );

  if (!turnstileResult) {
    return errorResponse("Security verification failed", "TURNSTILE_FAILED");
  }

  // Resolve identifier to email
  const email = await resolveIdentifier(body.identifier, pool);
  if (!email) {
    return errorResponse("Invalid credentials", "INVALID_CREDENTIALS");
  }

  // Login via Better Auth
  const result = await auth.api.signInEmail({
    body: {
      email,
      password: body.password,
    },
    headers: request.headers,
  });

  if (result.error) {
    return errorResponse("Invalid credentials", "INVALID_CREDENTIALS");
  }

  // Get CMX account info
  const cmxAccount = await pool.query(
    "SELECT user_id, cmx_player_id, username, email, account_status, verified_badge FROM cmx_accounts WHERE email = $1",
    [email]
  );

  return new Response(JSON.stringify({
    success: true,
    user: cmxAccount.rows[0] || {
      userId: result.data.user.id,
      cmxPlayerId: result.data.user.cmxPlayerId,
      username: result.data.user.name,
      email: result.data.user.email,
    },
  }), {
    status: 200,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleSession(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return errorResponse("No active session", "UNAUTHENTICATED");
  }

  return new Response(JSON.stringify({
    success: true,
    user: session.user,
    session: session.session,
  }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleLogout(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  await auth.api.signOut({ headers: request.headers });

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleLogoutAll(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return errorResponse("No active session", "UNAUTHENTICATED");
  }

  await auth.api.revokeAllSessions({
    body: { userId: session.user.id },
    headers: request.headers,
  });

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleSessionRefresh(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return errorResponse("No active session", "UNAUTHENTICATED");
  }

  // Better Auth handles refresh automatically via cookie
  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleEmailVerificationResend(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { email: string; turnstileToken: string };

  // Verify Turnstile
  const turnstileResult = await verifyTurnstile(body.turnstileToken, "cmx_verify_resend", env.TURNSTILE_SECRET_KEY);
  if (!turnstileResult) {
    return errorResponse("Security verification failed", "TURNSTILE_FAILED");
  }

  const result = await auth.api.sendVerificationEmail({
    body: { email: body.email.toLowerCase() },
    headers: request.headers,
  });

  if (result.error) {
    // Don't reveal if email exists
    return new Response(JSON.stringify({
      success: true,
      message: "If the account exists, a verification email has been sent",
    }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  return new Response(JSON.stringify({
    success: true,
    message: "Verification email sent",
  }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handleEmailVerificationConfirm(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { token: string };

  const result = await auth.api.verifyEmail({
    body: { token: body.token },
    headers: request.headers,
  });

  if (result.error) {
    return errorResponse("Invalid or expired verification link", "INVALID_VERIFICATION_CODE");
  }

  // Update CMX account status to active
  await pool.query(
    "UPDATE cmx_accounts SET account_status = 'active' WHERE user_id = $1",
    [result.data.user.id]
  );

  return new Response(JSON.stringify({
    success: true,
    message: "Email verified successfully",
  }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handlePasswordResetRequest(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { email: string; turnstileToken: string };

  // Verify Turnstile
  const turnstileResult = await verifyTurnstile(body.turnstileToken, "cmx_password_reset", env.TURNSTILE_SECRET_KEY);
  if (!turnstileResult) {
    return errorResponse("Security verification failed", "TURNSTILE_FAILED");
  }

  const result = await auth.api.forgetPassword({
    body: { email: body.email.toLowerCase() },
    headers: request.headers,
  });

  // Always return success for security (don't reveal if email exists)
  return new Response(JSON.stringify({
    success: true,
    message: "If the account exists, a password reset email has been sent",
  }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function handlePasswordResetConfirm(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { token: string; password: string };

  if (!body.password || body.password.length < 8) {
    return errorResponse("Password must be at least 8 characters", "WEAK_PASSWORD");
  }

  const result = await auth.api.resetPassword({
    body: {
      token: body.token,
      password: body.password,
    },
    headers: request.headers,
  });

  if (result.error) {
    return errorResponse("Invalid or expired reset link", "INVALID_RESET_CODE");
  }

  // Revoke all sessions for the user
  if (result.data.user) {
    await auth.api.revokeAllSessions({
      body: { userId: result.data.user.id },
      headers: request.headers,
    });
  }

  return new Response(JSON.stringify({
    success: true,
    message: "Password reset successful. Please log in with your new password.",
  }), {
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

async function resolveIdentifier(identifier: string, pool: Pool): Promise<string | null> {
  if (identifier.includes("@")) {
    const result = await pool.query("SELECT email FROM cmx_accounts WHERE email = $1", [identifier.toLowerCase()]);
    return result.rows[0]?.email || null;
  }

  if (identifier.startsWith("CMX-")) {
    const result = await pool.query("SELECT email FROM cmx_accounts WHERE cmx_player_id = $1", [identifier]);
    return result.rows[0]?.email || null;
  }

  const result = await pool.query("SELECT email FROM cmx_accounts WHERE username = $1", [identifier]);
  return result.rows[0]?.email || null;
}

function errorResponse(error: string, errorCode: string, status = 400): Response {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "https://checkmaitrex.vercel.app",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Max-Age": "86400",
  };
  return new Response(JSON.stringify({ success: false, error, errorCode }), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://checkmaitrex.vercel.app",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Max-Age": "86400",
};