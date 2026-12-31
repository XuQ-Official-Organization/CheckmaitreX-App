/**
 * CMX Custom Auth Routes
 * Registration/login with Turnstile, OTP email verification, and CMX flows.
 */

import type { AuthInstance } from "../lib/auth/better-auth";
import { verifyTurnstile } from "../lib/auth/better-auth";
import { generateUniquePlayerId } from "../lib/auth/plugins/cmx-player-id";
import { ensureOtpSchema, createOtpCode, verifyOtpCode, sendOtpEmail } from "../lib/auth/otp";
import { Pool } from "pg";
import { SecurityMiddleware } from "../lib/middleware/security";

export interface Env {
  HYPERDRIVE: { connectionString: string };
  TURNSTILE_SECRET_KEY: string;
  BETTER_AUTH_SECRET: string;
  APPS_SCRIPT_URL: string;
  APPS_SCRIPT_SECRET: string;
}

export type AuthCallResult =
  | { ok: true; data: any; headers: Headers }
  | { ok: false; status: number; message: string; code: string };

async function callAuthApi(
  operation: (args: Record<string, unknown>) => Promise<any>,
  body: Record<string, unknown>,
  request: Request
): Promise<AuthCallResult> {
  try {
    const result = await operation({ body, headers: request.headers, returnHeaders: true });
    return {
      ok: true,
      data: result?.response ?? result,
      headers: result?.headers ?? new Headers(),
    };
  } catch (error: any) {
    const payload = error?.body && typeof error.body === "object" ? error.body : {};
    return {
      ok: false,
      status: typeof error?.statusCode === "number" ? error.statusCode : 400,
      message: payload.message ?? error?.message ?? "Authentication request failed.",
      code: payload.code ?? error?.code ?? "AUTH_ERROR",
    };
  }
}

function jsonResponse(
  data: unknown,
  status = 200,
  authHeaders?: Headers,
  extraHeaders?: Headers
): Response {
  const headers = new Headers({
    "Content-Type": "application/json",
    ...corsHeaders,
  });
  if (extraHeaders) {
    extraHeaders.forEach((value, key) => {
      if (key.toLowerCase() !== "set-cookie") headers.set(key, value);
    });
  }
  // Direct auth.api calls with returnHeaders:true expose the cookies Better
  // Auth set (session token, cookie cache, etc.) on the result headers.
  const setCookies = (authHeaders as unknown as { getSetCookie?: () => string[] } | null | undefined)?.getSetCookie?.() ?? [];
  setCookies.forEach((cookie) => headers.append("Set-Cookie", cookie));
  return new Response(JSON.stringify(data), { status, headers });
}

function authFailure(
  result: Extract<AuthCallResult, { ok: false }>,
  fallback: string,
  fallbackCode: string
): Response {
  if (result.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
    return errorResponse("Account already exists", "DUPLICATE_EMAIL", result.status);
  }
  if (result.code === "USERNAME_TAKEN" || result.code === "USERNAME_ALREADY_TAKEN") {
    return errorResponse("Username taken", "DUPLICATE_USERNAME", result.status);
  }
  if (result.code === "EMAIL_NOT_VERIFIED") {
    return errorResponse("Please verify your email before signing in.", "EMAIL_NOT_VERIFIED", result.status);
  }
  if (result.code === "ACCOUNT_SUSPENDED") {
    return errorResponse("This account has been suspended.", "ACCOUNT_SUSPENDED", result.status);
  }
  if (result.code === "ACCOUNT_RESTRICTED") {
    return errorResponse("This account has been restricted.", "ACCOUNT_RESTRICTED", result.status);
  }
  if (fallbackCode === "INVALID_CREDENTIALS" && result.code === "INVALID_EMAIL_OR_PASSWORD") {
    return errorResponse("Invalid credentials", "INVALID_CREDENTIALS", result.status);
  }
  return errorResponse(result.message || fallback, result.code || fallbackCode, result.status);
}

async function findAccountByIdentifier(identifier: string, pool: Pool): Promise<any | null> {
  const value = identifier.trim();
  if (!value) return null;

  let sql: string;
  let param: string;
  if (value.includes("@")) {
    sql = `WHERE a.email = $1`;
    param = value.toLowerCase();
  } else if (/^CMX-/i.test(value)) {
    sql = `WHERE a.cmx_player_id = $1`;
    param = value.toUpperCase();
  } else {
    sql = `WHERE lower(a.username) = lower($1)`;
    param = value;
  }

  const result = await pool.query(
    `SELECT a.user_id, a.cmx_player_id, a.username, a.email, a.account_status, u."emailVerified" AS email_verified
       FROM cmx_accounts a
       JOIN "user" u ON u.id = a.user_id
       ${sql}
      LIMIT 1`,
    [param]
  );
  return result.rows[0] ?? null;
}

async function allowOtpResend(pool: Pool, email: string): Promise<boolean> {
  const bucket = Math.floor(Date.now() / 3600000);
  const key = `otp_resend:${bucket}:${Math.abs(email.split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)).toString(36)}`;
  const count = await pool.query(
    `SELECT count(*)::int AS count FROM rate_limit
      WHERE key = $1 AND created_at > now() - interval '1 hour'`,
    [key]
  );
  if ((count.rows[0]?.count ?? 0) >= 3) return false;
  await pool.query("INSERT INTO rate_limit (key) VALUES ($1)", [key]);
  return true;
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
    return errorResponse("Security verification failed", "TURNSTILE_FAILED");
  }

  // Validate input. Usernames are 1-10 chars, lowercase a-z / 0-9 / underscore.
  const email = (body.email || "").trim().toLowerCase();
  const username = body.username || "";
  const password = body.password;
  const country = (body.countryCode || "").toUpperCase();

  if (!email || !email.includes("@")) {
    return errorResponse("Invalid email", "INVALID_EMAIL");
  }
  if (!/^[a-z0-9_]{1,10}$/.test(username)) {
    return errorResponse(
      "Username must be 1-10 characters: lowercase letters, numbers, or underscore only.",
      "INVALID_USERNAME_FORMAT"
    );
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 60) {
    return errorResponse("Password must be between 8 and 60 characters.", "WEAK_PASSWORD");
  }
  if (!/^[A-Z]{2}$/.test(country)) {
    return errorResponse("Invalid country code", "INVALID_COUNTRY");
  }

  // Check for existing accounts
  const existingEmail = await pool.query("SELECT 1 FROM cmx_accounts WHERE email = $1", [email]);
  if (existingEmail.rows.length > 0) {
    return errorResponse("Account already exists", "DUPLICATE_EMAIL");
  }

  const existingUsername = await pool.query("SELECT 1 FROM cmx_accounts WHERE lower(username) = lower($1)", [username]);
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

  // Register via Better Auth. returnHeaders preserves the session cookie so the
  // account can be used immediately after OTP verification.
  const call = await callAuthApi(
    (args) => auth.api.signUpEmail(args as any),
    {
      email,
      password,
      name: username,
      username,
      cmxPlayerId,
      accountStatus: "pending_verification",
      verifiedBadge: false,
      countryCode: country,
      turnstileToken: body.turnstileToken,
    },
    request
  );

  if (!call.ok) {
    return authFailure(call, "Registration failed.", "REGISTRATION_FAILED");
  }

  const user = call.data?.user;
  if (!user?.id) {
    return errorResponse("Registration failed.", "REGISTRATION_FAILED", 500);
  }

  // Create/update the CMX account record (Better Auth owns the user/session).
  try {
    await pool.query(
      `INSERT INTO cmx_accounts (
        user_id, cmx_player_id, username, email, account_status, verified_badge, country_code
      ) VALUES ($1, $2, $3, $4, 'pending_verification', FALSE, $5)
      ON CONFLICT (user_id) DO UPDATE
         SET cmx_player_id = EXCLUDED.cmx_player_id,
             username = EXCLUDED.username,
             email = EXCLUDED.email,
             account_status = 'pending_verification',
             verified_badge = FALSE,
             country_code = EXCLUDED.country_code,
             updated_at = NOW()`,
      [user.id, cmxPlayerId, username, email, country]
    );
  } catch (error) {
    console.error("Failed to create CMX account record:", error);
    return errorResponse(
      "Account was created but the profile could not be saved. Please try signing in or contact support.",
      "PROFILE_SAVE_FAILED",
      500
    );
  }

  // Generate and e-mail the 6-digit OTP. Better Auth's link email is disabled;
  // this code is the single verification path.
  let emailSent = false;
  try {
    await ensureOtpSchema(pool);
    const code = await createOtpCode(pool, user.id, email, env.BETTER_AUTH_SECRET);
    await sendOtpEmail(email, code, env);
    emailSent = true;
  } catch (error) {
    console.error("Failed to send OTP:", error);
  }

  return jsonResponse(
    {
      success: true,
      message: emailSent
        ? "Account created. Enter the 6-digit code sent to your email."
        : "Account created, but the verification email could not be sent. Please request a new code.",
      verificationRequired: true,
      emailSent,
      user: {
        userId: user.id,
        cmxPlayerId,
        username,
        email,
        status: "pending_verification",
      },
    },
    201,
    call.headers
  );
}

async function handleLogin(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as {
    identifier: string;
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

  // Resolve username / CMX ID / email to the account, then distinguish
  // "no account" (sign up) from wrong password / unverified account.
  const account = await findAccountByIdentifier(body.identifier || "", pool);
  if (!account) {
    return errorResponse(
      "No account found. Please sign up.",
      "ACCOUNT_NOT_FOUND",
      401
    );
  }

  if (account.account_status !== "active" || !account.email_verified) {
    if (account.account_status === "pending_verification" || !account.email_verified) {
      return errorResponse(
        "Please verify your email/OTP before signing in.",
        "EMAIL_NOT_VERIFIED",
        403
      );
    }
    if (account.account_status === "suspended") {
      return errorResponse("This account has been suspended.", "ACCOUNT_SUSPENDED", 403);
    }
    if (account.account_status === "restricted") {
      return errorResponse("This account has been restricted.", "ACCOUNT_RESTRICTED", 403);
    }
    return errorResponse("This account is not active.", "ACCOUNT_INACTIVE", 403);
  }

  // Login via Better Auth. The session cookie is copied back to the client.
  const call = await callAuthApi(
    (args) => auth.api.signInEmail(args as any),
    { email: account.email, password: body.password },
    request
  );

  if (!call.ok) {
    return authFailure(call, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const authUser = (call.data?.user ?? {}) as Record<string, any>;
  return jsonResponse(
    {
      success: true,
      user: {
        ...account,
        ...authUser,
        // The CMX row is authoritative for identity fields; Better Auth's
        // user object can leave username null, so merge the account values in.
        username: account.username ?? authUser.username ?? null,
        name: authUser.name ?? account.username,
        cmxPlayerId: account.cmx_player_id ?? authUser.cmxPlayerId ?? null,
        accountStatus: account.account_status ?? authUser.accountStatus ?? null,
        emailVerified: account.email_verified ?? authUser.emailVerified ?? null,
      },
    },
    200,
    call.headers
  );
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

  return jsonResponse({
    success: true,
    user: session.user,
    session: session.session,
  });
}

async function handleLogout(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  await auth.api.signOut({ headers: request.headers });

  return jsonResponse({ success: true });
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
    returnHeaders: true,
  } as any);

  return jsonResponse({ success: true });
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
  return jsonResponse({
    success: true,
    user: session.user,
    session: session.session,
  });
}

async function handleEmailVerificationResend(
  request: Request,
  env: Env,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { email: string; turnstileToken?: string };
  const email = (body.email || "").trim().toLowerCase();

  // Optional Turnstile when the client supplies a token (the login/register
  // flows do); the OTP resend is additionally limited by rate_limit below.
  if (body.turnstileToken) {
    const turnstileResult = await verifyTurnstile(
      body.turnstileToken,
      "cmx_verify_resend",
      env.TURNSTILE_SECRET_KEY
    );
    if (!turnstileResult) {
      return errorResponse("Security verification failed", "TURNSTILE_FAILED");
    }
  }

  const user = await pool.query(
    `SELECT id, "emailVerified" FROM "user" WHERE lower(email) = $1 LIMIT 1`,
    [email]
  );

  // Do not reveal whether the account exists.
  if (user.rows.length === 0 || user.rows[0].email_verified) {
    return jsonResponse({
      success: true,
      message: "If the account exists and is unverified, a verification code has been sent.",
    });
  }

  if (!(await allowOtpResend(pool, email))) {
    return errorResponse(
      "Too many code requests. Please try again later.",
      "RATE_LIMITED",
      429
    );
  }

  try {
    await ensureOtpSchema(pool);
    const code = await createOtpCode(pool, user.rows[0].id, email, env.BETTER_AUTH_SECRET);
    await sendOtpEmail(email, code, env);
  } catch (error) {
    console.error("Failed to resend OTP:", error);
    return errorResponse(
      "Could not send the verification email. Please try again.",
      "EMAIL_SEND_FAILED",
      502
    );
  }

  return jsonResponse({ success: true, message: "Verification code sent." });
}

async function handleEmailVerificationOtp(
  request: Request,
  env: Env,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { email: string; code: string };
  const email = (body.email || "").trim().toLowerCase();
  const code = (body.code || "").trim();

  if (!email || !/^\d{6}$/.test(code)) {
    return errorResponse("Enter the 6-digit code we sent to your email.", "INVALID_OTP");
  }

  try {
    await ensureOtpSchema(pool);
    const result = await verifyOtpCode(pool, email, code, env.BETTER_AUTH_SECRET);
    if (result.ok) {
      return jsonResponse({ success: true, message: "Email verified successfully." });
    }
    if (result.reason === "EXPIRED") {
      return errorResponse("This code has expired. Please request a new one.", "OTP_EXPIRED", 400);
    }
    if (result.reason === "ATTEMPTS") {
      return errorResponse(
        "Too many attempts. Please request a new code.",
        "OTP_ATTEMPTS_EXCEEDED",
        429
      );
    }
    return errorResponse("Invalid or expired code.", "INVALID_OTP", 400);
  } catch (error) {
    console.error("OTP verification failed:", error);
    return errorResponse("Unable to verify the code. Please try again.", "OTP_VERIFY_FAILED", 500);
  }
}

async function handleEmailVerificationConfirm(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { token: string };

  // Link verification is a fallback for older emails; the OTP flow is primary.
  const call = await callAuthApi(
    (args) => auth.api.verifyEmail(args as any),
    { token: body.token },
    request
  );

  if (!call.ok) {
    return errorResponse("Invalid or expired verification link", "INVALID_VERIFICATION_CODE");
  }

  const user = call.data?.user ?? call.data;
  if (user?.id) {
    await pool.query(
      `UPDATE "user"
          SET "emailVerified" = TRUE, "accountStatus" = 'active'
        WHERE id = $1`,
      [user.id]
    );
    await pool.query(
      "UPDATE cmx_accounts SET account_status = 'active' WHERE user_id = $1",
      [user.id]
    );
  }

  return jsonResponse({ success: true, message: "Email verified successfully" });
}

async function handlePasswordResetRequest(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { email: string; turnstileToken: string };

  // Verify Turnstile
  const turnstileResult = await verifyTurnstile(
    body.turnstileToken,
    "cmx_password_reset",
    env.TURNSTILE_SECRET_KEY
  );
  if (!turnstileResult) {
    return errorResponse("Security verification failed", "TURNSTILE_FAILED");
  }

  const call = await callAuthApi(
    (args) => auth.api.forgetPassword(args as any),
    { email: body.email.toLowerCase() },
    request
  );

  // Always return success for security (don't reveal if email exists)
  if (!call.ok && call.code !== "EMAIL_NOT_FOUND") {
    console.error("Password reset request failed:", call.message);
  }
  return jsonResponse({
    success: true,
    message: "If the account exists, a password reset email has been sent",
  });
}

async function handlePasswordResetConfirm(
  request: Request,
  env: Env,
  auth: AuthInstance,
  pool: Pool
): Promise<Response> {
  const body = await request.json() as { token: string; password: string };

  if (
    typeof body.password !== "string" ||
    body.password.length < 8 ||
    body.password.length > 60
  ) {
    return errorResponse("Password must be between 8 and 60 characters.", "WEAK_PASSWORD");
  }

  const call = await callAuthApi(
    (args) => auth.api.resetPassword(args as any),
    { token: body.token, newPassword: body.password },
    request
  );

  if (!call.ok) {
    return authFailure(call, "Invalid or expired reset link", "INVALID_RESET_CODE");
  }

  return jsonResponse({
    success: true,
    message: "Password reset successful. Please log in with your new password.",
  });
}

export async function handleAuthRoutes(
  request: Request,
  env: Env,
  auth: AuthInstance
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/cmx", "");

  const pool = new Pool({ connectionString: env.HYPERDRIVE.connectionString });
  // CSRF is intentionally disabled here: Better Auth enforces its own CSRF
  // protection on /api/v1/auth/*, and the CMX custom routes handle
  // pre-auth and session flows with Origin checks + rate limiting. The legacy
  // cmx_account_sessions CSRF table is not used by Better Auth cookies.
  const security = new SecurityMiddleware(pool, { csrfEnabled: false });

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
        return await handleEmailVerificationResend(request, env, pool);
      case "/email/verification/otp":
        return await handleEmailVerificationOtp(request, env, pool);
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
    return errorResponse("Internal server error", "INTERNAL_SERVER_ERROR", 500);
  } finally {
    await pool.end();
  }
}

function errorResponse(error: string, errorCode: string, status = 400): Response {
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