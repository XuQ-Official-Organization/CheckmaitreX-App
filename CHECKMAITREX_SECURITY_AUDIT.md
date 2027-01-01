# CheckmaîtréX Security Audit

**Date:** 2027-01-01
**Branch:** `feat/overnight-verification-fixes` (from `feat/overnight-master-implementation` tip `32334fd`)
**Scope:** auth-api, legacy api/, frontend auth wiring, dependencies, DB access, docs/secrets hygiene

## Executive Summary

Auth design is sound (PBKDF2 100k, single-use expiring tokens, HttpOnly/Secure/SameSite=Lax cookies, lazy registration, enumeration-safe responses, BotID). **No critical vulnerabilities found in reviewed code paths, but several high-severity gaps remain before production: distributed rate limiting, production DB reconciliation, 10 npm audit findings (5 high), unverified email delivery.** Debug endpoint removed (S1), integration tests env-gated (S2), CSP/Permissions-Policy added (S6, CSP untested in browser).

## Findings

| # | Severity | Finding | Location | Status / Remediation |
|---|----------|---------|----------|----------------------|
| S1 | **High** | Debug endpoint `GET /debug/verify-token/:email` discloses live verification tokens for any email | `auth-api/index.ts` | **FIXED** (this branch, commit pending) — route removed entirely |
| S2 | **High** | Integration test suite targets live production and can create real test users; weak assertions (accepts 403/429) mask failures | `tests/auth-api.integration.test.ts`, `tests/app-modules.integration.test.ts` | **FIXED** — suites now skip cleanly if `AUTH_API_URL`/`APP_API_URL` unset; no default to production |
| S3 | **High** | 10 npm audit vulnerabilities (5 high, 4 moderate, 1 low, 0 critical) — `@vercel/node` chain (@fastify/busboy DoS/CRLF, ajv ReDoS, undici), esbuild dev-server file read (Windows dev only) | `package.json` (dev/type-only `@vercel/node`) | PARTIAL — type-only usage; upgrade is breaking (`@vercel/node@4`); accept risk or upgrade with owner |
| S4 | **High** | Production DB schema drift; repo migrations never applied to prod; blind apply would fail or create duplicate/legacy tables | `migrations/` vs Neon `neondb` | **OPEN** — reconciliation migration + owner approval |
| S5 | **Medium** | Rate limiting is in-memory per-instance — ineffective across serverless instances; prod `rate_limit` table unused | `auth-api/index.ts` ~16-66 | OPEN — move to DB/Redis-backed limiter |
| S6 | **Medium** | No Content-Security-Policy / Permissions-Policy headers | frontend/vercel.json | **FIXED** — headers added to root `vercel.json`; CSP untested in browser, may need tuning by owner |
| S7 | **Medium** | Email enumeration — mostly mitigated via generic responses, but `/email/verification/resend` and timing differences not audited | auth-api | PARTIAL |
| S8 | **Medium** | Fail-open BotID middleware logs but never blocks on error | `auth-api/index.ts` ~104-130 | ACCEPTED (availability choice) — document residual risk |
| S9 | **Medium** | `APPS_SCRIPT_SECRET` unverified; if unset in prod, email sending silently fails or is unauthenticated | auth-api email path | OWNER — verify |
| S10 | **Low** | Expired `verification`/`session` rows accumulate (no cleanup job) | DB | OPEN — cron/delete-on-read |
| S11 | **Low** | Legacy `api/` (OTP+Resend) duplicates auth logic with weaker controls (no BotID, plain OTP) | `api/` | OPEN — remove or unify (owner) |
| S12 | **Low** | `worker/` vestigial scaffold references Hyperdrive id `a6f73211fd1a4632b30f98bcf1369f2e` (infra identifier, not a secret) | `worker/wrangler.toml` | OPEN — delete or provision (owner) |
| S13 | Info | Google Apps Script URL is an endpoint (not a secret), embedded as default in code | `auth-api/index.ts:143` | ACCEPT — rotate if abused |
| S14 | Info | No secrets committed to git (scanned: no `ghp_`/`sk_`/`AKfy…`/`BEGIN PRIVATE` matches outside docs) | whole repo | PASS |
| S15 | Info | `npm audit` claimed "0 vulnerabilities" in prior docs — false | docs | Fixed in this series |
| — | **Info** | Integration tests no longer reachable by default — require explicit env vars | `tests/*.integration.test.ts` | FIXED — both suites skip with clear warning if env vars unset |

## Controls verified by code inspection (not by attack testing)

PBKDF2-SHA256 100k; 32-byte hex tokens; HttpOnly/Secure/SameSite=Lax; parameterized SQL (no string interpolation found); single-use tokens with expiry; session rotation on refresh; revocation on logout/password change/reset; lazy registration; `user.role` column present (admin enforcement NOT implemented anywhere).

## Not tested / unknown

- Actual production BotID behavior (403 vs pass-through) from outside Vercel.
- Brute-force behavior against live login (deliberately not attacked).
- XSS surfaces beyond auth page (no CSP; React escaping assumed).
- CSRF — mitigated by SameSite=Lax; no custom CSRF token (acceptable for cookie+form pattern here, but JSON APIs + CORS allowlist is what actually protects).
- File upload surface — none exists.
- Clickjacking — X-Frame-Options/frame-ancestors not set by app (Vercel defaults unknown).

## Pre-production security gates (blocking)

1. ~~Remove `/debug/verify-token/:email` (S1).~~ — **DONE** (this branch)
2. Reconcile production DB; never run repo migrations blind (S4).
3. Verify `APPS_SCRIPT_SECRET` + send one real email (S9).
4. ~~Point integration tests at staging; purge prod test users (S2).~~ — **PARTIAL** (code env-gated; staging target pending owner env)
5. Decide on `@vercel/node` upgrade / documented risk acceptance (S3).
6. Distributed rate limiting (S5).
7. ~~CSP + Permissions-Policy (S6);~~ — **DONE** (CSP untested in browser) remove/unify legacy `api/` (S11).

**Security status: STRONG DESIGN, HIGH-SEVERITY OPERATIONAL GAPS — NOT production-approved.**
