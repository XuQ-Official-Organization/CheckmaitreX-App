# CMX Login API Contracts and Session Security

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Decision:** D61 — fixed implementation baseline  
**Scope:** Initial CMX Account email/password authentication only  
**Status:** Owner-approved architecture and documentation; implementation not started

## 1. Fixed provider stack

| Responsibility | Provider | Contract |
|---|---|---|
| Credentials, password verification, email actions | Firebase Authentication standard Spark | Email/Password only; no Identity Platform, phone/SMS or paid features |
| Public API and security enforcement | Cloudflare Workers Free | All browser auth requests enter through CMX Worker API |
| Canonical CMX data and sessions | Cloudflare D1 Free | CMX owns user ID, Player ID, roles, status, badge and sessions |
| Bot mitigation | Cloudflare Turnstile Free | Siteverify from Worker is mandatory |
| Verification/reset email delivery | Firebase Auth built-in email | No separate email provider in initial release |

Firebase UID is an external subject, stored only in `cmx_account_identities.provider_uid`. CMX `user_id` is an immutable UUID and CMX Player ID is a separate public identifier.

## 2. Browser and API topology

The browser calls only same-origin routes under `/api/v1/auth/*`. The application host (currently Vercel) must reverse-proxy/rewrite those paths to the Cloudflare Worker. The Worker sets cookies for the application host. A direct browser call to a separate `workers.dev` origin is not accepted for session authentication. If same-origin routing cannot be configured and verified, implementation is blocked; do not weaken cookie attributes.

The frontend must not call Firebase Auth REST/SDK directly for the initial login flow. The Worker is the only component that receives Firebase refresh tokens, Turnstile secret, session encryption key or raw CMX session cookie.

## 3. API conventions

- Base path: `/api/v1/auth`.
- Request/response body: JSON, UTF-8. Maximum request body 16 KiB for auth endpoints.
- Every response includes `requestId`; never include provider error details or account-existence clues.
- Cookie-authenticated unsafe requests require exact allowlisted `Origin` and `X-CMX-CSRF` header.
- Registration/login/verification resend/password-reset request require Turnstile token and independent rate limits.
- Idempotency key required for register and password-reset confirmation; accept UUIDv4 in `Idempotency-Key` header. Reusing a key with a different normalized request body returns 409.
- All timestamps are ISO 8601 UTC strings in API responses. Database timestamps are UTC Unix milliseconds.

### Standard error envelope

```json
{
  "error": {
    "code": "AUTH_INVALID_CREDENTIALS",
    "message": "Unable to sign in with those details.",
    "requestId": "req_..."
  }
}
```

Stable public codes: `AUTH_INVALID_CREDENTIALS`, `AUTH_ACTION_REQUIRED`, `AUTH_RATE_LIMITED`, `AUTH_CHALLENGE_FAILED`, `AUTH_SESSION_REQUIRED`, `AUTH_CSRF_FAILED`, `AUTH_INVALID_REQUEST`, `AUTH_CONFLICT`, `AUTH_UNAVAILABLE`. Do not distinguish unknown email, unknown username, unknown Player ID, wrong password, disabled Firebase user or suspended CMX account in public login errors. Detailed internal causes go to redacted audit events.

## 4. Endpoint contracts

### 4.1 Register — `POST /register`

Headers: `Idempotency-Key` required. Body:

```json
{
  "email": "player@example.com",
  "username": "boardmaster",
  "password": "user-supplied-secret",
  "countryCode": "PH",
  "turnstileToken": "..."
}
```

Validation: email normalized without provider-specific dot/plus rewriting; username normalized by the fixed CMX policy and length/character rules; password policy applied before Firebase call; country code ISO 3166-1 alpha-2 or null; Turnstile action must equal `cmx_register` and hostname must match the production/staging allowlist.

Worker sequence: validate input → Siteverify → enforce IP/identifier rate limits → reserve/check normalized username/email through D1 uniqueness constraints → Firebase `accounts:signUp` → create CMX account with status `pending_email_verification`, Firebase identity mapping and restricted session in D1 → request Firebase verification email → set session/CSRF cookies. If D1 creation fails after Firebase signup, attempt Firebase `accounts:delete` compensation using the new ID token; if compensation fails, record a redacted reconciliation incident and return `AUTH_UNAVAILABLE`. Do not silently create an unlinked Firebase account.

Success: `201` with `{ "data": { "account": { "userId", "playerId", "username", "status": "pending_email_verification", "emailVerified": false }, "verificationRequired": true }, "requestId": "..." }`. Never return password, Firebase tokens, session secret or full provider payload.

### 4.2 Login — `POST /login`

Body:

```json
{
  "identifier": "boardmaster-or-player-id-or-email",
  "password": "user-supplied-secret",
  "turnstileToken": "..."
}
```

Worker resolves email/username/Player ID in D1, verifies Turnstile action `cmx_login`, then calls Firebase `accounts:signInWithPassword`. It validates Firebase ID-token signature and claims, performs `accounts:lookup`, verifies identity mapping and CMX account status, creates an opaque CMX session and sets cookies. Unknown identifier, wrong password, disabled identity, suspended account and unverified email all return a generic public response. An unverified account may receive only a restricted verification session if the account mapping is already valid.

Success: `200` with `{ "data": { "account": { "userId", "playerId", "username", "status", "emailVerified", "verifiedBadge" }, "session": { "expiresAt", "idleExpiresAt" } }, "requestId": "..." }`.

### 4.3 Current session — `GET /session`

Requires valid session cookie. Worker validates cookie digest, session expiry/revocation, account status, Firebase token signature/expiry and revocation state through account lookup. Returns only safe profile/session data:

```json
{
  "data": {
    "authenticated": true,
    "account": { "userId": "...", "playerId": "...", "username": "...", "status": "active", "emailVerified": true, "verifiedBadge": false },
    "session": { "expiresAt": "...", "idleExpiresAt": "..." }
  },
  "requestId": "..."
}
```

Unauthenticated/expired/revoked: `401 AUTH_SESSION_REQUIRED`; clear invalid cookies. No roles, permissions or badge values are accepted from client state.

### 4.4 Refresh — `POST /session/refresh`

Requires valid CMX session and CSRF/Origin checks. Worker exchanges the encrypted Firebase refresh token when the ID token is near expiry, validates the new token and account lookup, rotates the CMX session secret, atomically revokes the old digest and issues a new cookie/CSRF token. Returns the same safe session shape as `GET /session`. Concurrent refresh requests must be serialized or handled with compare-and-swap so only one rotation wins; losing requests receive `401 AUTH_SESSION_REQUIRED` and must re-authenticate rather than resurrecting an old token.

### 4.5 Logout — `POST /logout`

Requires valid cookie and CSRF/Origin checks. Revokes the current session row and clears session/CSRF cookies. Idempotent; returns `204`. It does not revoke the Firebase account's global refresh tokens or other devices' sessions.

### 4.6 Logout all — `POST /logout-all`

Requires valid cookie and CSRF/Origin checks. Revokes all CMX sessions for the authenticated canonical `user_id`, clears current cookies and returns `204`. Does not disable or delete the Firebase account.

### 4.7 Resend verification — `POST /email/verification/resend`

Body: `{ "turnstileToken": "..." }`; requires a restricted or authenticated session. Verify Turnstile action `cmx_verify_resend`, enforce per-account/IP cooldown, then use Firebase `accounts:sendOobCode` with `VERIFY_EMAIL`. Always return `202` with a generic message whether an email was sent or the account is already verified. Do not expose email delivery status or account existence.

### 4.8 Confirm verification — `POST /email/verification/confirm`

Body: `{ "oobCode": "..." }`. Worker calls Firebase `accounts:update` with the action code, then performs fresh `accounts:lookup`; it requires `emailVerified=true`, resolves the Firebase UID mapping and transitions only `pending_email_verification` to `active` (never overrides locked/suspended/deactivated). Returns `200` with safe account state. Action code is single-use, short-lived and never logged. This endpoint may be reached from the verified same-origin action handler; the code must not be stored in localStorage or analytics.

### 4.9 Password reset request — `POST /password/reset/request`

Body: `{ "email": "player@example.com", "turnstileToken": "..." }`. Verify Turnstile action `cmx_password_reset`, enforce IP/email rate limits, and request Firebase `PASSWORD_RESET` action email. Always return `202` with identical generic text regardless of whether the email exists. Never reveal account existence.

### 4.10 Password reset confirm — `POST /password/reset/confirm`

Headers: `Idempotency-Key` required. Body: `{ "oobCode": "...", "newPassword": "new-user-supplied-secret" }`. Worker validates password policy, calls Firebase `accounts:update` with action code and new password, resolves UID mapping, revokes every CMX session for that user, and writes a redacted audit event. Return `200` with `{ "data": { "passwordReset": true, "reauthenticationRequired": true }, "requestId": "..." }`. Do not automatically sign in. Never log or persist the password/action code.

## 5. Fixed D1 model

The final account/session schema is defined in [CMX Account Database Schema Baseline](CMX-ACCOUNT-DATABASE-SCHEMA-BASELINE.md). Required tables:

- `cmx_accounts`: 10 physical columns — `user_id`, `cmx_player_id`, `username`, `chess_title`, `email`, `account_status`, `created_at`, `updated_at`, `verified_badge`, `country_code`.
- `cmx_account_identities`: provider-to-CMX mapping; Firebase UID is stored only here.
- `cmx_account_sessions`: token digest, encrypted Firebase ID token and refresh token, ID-token expiry, key version, CSRF digest, timestamps and revocation metadata.
- `cmx_auth_operations`: hashed idempotency keys, request fingerprints, operation status and compensation/reconciliation state.
- `cmx_auth_events`: redacted security/audit events.

Do not create `cmx_password`, `auth_provider_uid` in the core account row, `cmx_password_resets` or `cmx_email_verifications` tables for the initial Firebase-managed flow.

## 6. Session and cryptographic requirements

- Generate 32 bytes from a cryptographically secure random source; encode as URL-safe base64 without padding.
- Persist SHA-256 digest of the cookie secret only. Compare digests in constant time where application comparison occurs.
- Encrypt both Firebase ID token and refresh token using AES-256-GCM with a unique 96-bit nonce per encryption and authenticated additional data binding the session ID and key version. Store ciphertext, nonce, expiry and key version; never reuse a nonce with a key.
- Keep the ID token encrypted at rest and refresh it server-side when fewer than five minutes remain before expiry; do not call the refresh endpoint on every request.
- Store encryption keys only as Worker secrets; rotate with key version and re-encrypt live session rows through a controlled migration.
- Cookie: `__Host-cmx_session; Secure; HttpOnly; SameSite=Strict; Path=/`; no Domain attribute. Separate CSRF cookie is Secure, SameSite=Strict, Path=/, readable by the client; store only its digest and require matching `X-CMX-CSRF` header.
- Idle expiry 7 days; absolute expiry 30 days; rotate at least every 24 hours and on privilege-sensitive changes. Logout current session; logout-all revokes all CMX sessions.
- On every protected request, validate CMX session and current account status; verify/refresh Firebase token and use `accounts:lookup` to enforce disabled/email verification/validSince. No revocation cache in initial release.
- Pending-email accounts may access only session, resend verification, confirm verification and logout endpoints. All product APIs require active status.

## 7. Registration consistency and idempotency

Firebase and D1 do not share a transaction. The registration operation therefore uses a durable idempotency record/operation state in D1 before or during provisioning, with a bounded reconciliation path. Enforce unique email and username in D1. If Firebase signup succeeds but D1 persistence fails, delete the just-created Firebase user; if deletion fails, record a reconciliation incident without exposing details. A retry with the same idempotency key returns the original safe result or resumes reconciliation. A retry with a different payload returns 409. A Firebase UID without a CMX identity mapping is an orphan and must be rejected at login, not auto-provisioned.

## 8. Rate-limit baseline

Initial conservative defaults (tunable only through reviewed configuration):

| Operation | Limit |
|---|---|
| Register | 5 attempts / IP / hour; 3 attempts / normalized email / hour |
| Login | 10 attempts / IP / 15 minutes; 5 attempts / normalized identifier / 15 minutes |
| Verification resend | 3 / account / hour; 5 / IP / hour |
| Password reset request | 3 / normalized email / hour; 5 / IP / hour |
| Password reset confirm | 5 / IP / hour; Firebase action code remains single-use |

Use generic responses, progressive cooldown and telemetry. Avoid permanent account lockouts triggered only by unauthenticated traffic. The rate-limit implementation must fit the free-tier limits and be load-tested; if exact per-key atomic limits cannot be guaranteed by selected primitives, use a conservative D1-backed strategy and measure write volume before release.

## 9. Mandatory release gates

No implementation is complete until all gates pass:

1. **Repository and frontend audit:** confirm actual app host, API routing, current login UI states and no conflicting direct Firebase client calls.
2. **Same-origin routing:** prove `/api/v1/auth/*` reaches Worker and `__Host-` cookie set/send/clear behavior on supported Android and desktop browsers.
3. **Provider isolation:** dedicated non-production Firebase project, Turnstile widget/secret and D1 database; free-tier/no-card and quota behavior verified. Never use production accounts/data for tests.
4. **Database:** reviewed migrations, uniqueness, foreign keys, idempotency, Player ID collision retry, rollback and backup/restore tests. Staging writes require separate owner approval.
5. **Auth contract:** all endpoint request/response/status/error cases tested, including unknown identifiers and generic reset/login responses.
6. **Revocation:** disabled account, password reset, revoked refresh token, deleted user and `validSince` change invalidate CMX sessions as specified.
7. **Session security:** digest-only storage, AES-GCM encryption, key rotation, cookie flags, CSRF, Origin, rotation races, expiry, logout and logout-all.
8. **Abuse:** Turnstile expiry/replay/action/hostname mismatch, rate limits, brute-force and enumeration tests.
9. **Failure handling:** Firebase/D1 partial failure, Siteverify outage, provider timeout, D1 quota exhaustion, idempotent retry and reconciliation.
10. **Privacy/security:** redacted logs, retention, export/deletion policy, dependency/security scan and independent security review.
11. **Acceptance:** Android and desktop end-to-end tests, accessibility, regression and performance tests.
12. **Release authorization:** staging review, explicit owner production approval, deployment, then post-deployment verification. No merge/deploy/production modification without explicit approval.

## 10. Implementation sequence (fixed order)

1. Audit current repository and frontend login flow; map UI states to this API without changing UI design scope.
2. Confirm same-origin Vercel-to-Worker route feasibility; if not feasible, stop and resolve routing before auth implementation.
3. Implement shared request/response schemas, validation, error mapping and test fixtures.
4. Implement D1 migrations/repositories on an approved non-production environment only after staging-write approval.
5. Implement Firebase and Turnstile adapters with mocked unit/contract tests first.
6. Implement registration saga, identity mapping and reconciliation.
7. Implement session/cookie/CSRF/refresh/revocation service.
8. Implement login, verification, recovery, logout and logout-all endpoints.
9. Integrate frontend through same-origin CMX routes; remove/forbid direct Firebase client auth for initial flow.
10. Run automated security, integration, Android/desktop and failure-mode suites.
11. Conduct independent security review and owner acceptance.
12. Obtain explicit approval for staging writes, then separate explicit approval for production changes/deployment.

## 11. Explicitly out of scope for first login release

Google, Chess.com and Lichess OAuth; phone/SMS; Firebase Identity Platform; social identity linking; magic links; third-party email provider; paid plans/add-ons; production database changes; production secrets/settings; production deployment. These remain future decisions, not hidden assumptions.

## 12. Official technical references

- Firebase Auth REST API: https://firebase.google.com/docs/reference/rest/auth
- Firebase account lookup REST method: https://firebase.google.com/docs/reference/rest/auth#section-get-account-info
- Firebase session management/revocation: https://firebase.google.com/docs/auth/admin/manage-sessions
- Firebase pricing plans: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Cloudflare Turnstile plans: https://developers.cloudflare.com/turnstile/plans/
- Turnstile server-side validation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/
- MDN cookie prefixes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie#cookie_prefixes

---
**Status note:** This document fixes the architecture and implementation contract. It does not mean provider accounts are connected, secrets configured, database/migrations created, code implemented, tests passed, staging approved, or production released.
