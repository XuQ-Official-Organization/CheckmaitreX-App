# CheckmaîtréX Backend Completion Report

**Date:** 2027-01-01
**Branch:** `feat/overnight-master-implementation` (base `7514d95`)

## Summary

One backend slice exists and is deployed: the **auth API** (`auth-api/`, Hono v4 on Vercel, `@neondatabase/serverless`, BotID, Zod, PBKDF2). Everything else is **not started** — only handoff contracts in `docs/backend-integration.md` and a prepared (scratch-verified, not prod-applied) module schema in `migrations/002_app_modules.sql`. Legacy `api/` (Vercel serverless, OTP+Resend) is unused by the frontend and should be retired or unified — owner decision.

## Auth API (`auth-api/index.ts`, 1126 lines) — what the code actually does

Verified by reading the code this session:

- PBKDF2-SHA256, 100,000 iterations, 16-byte salt, Base64(salt+hash)
- Zod schemas on all endpoints (register/login/otp/resend/reset/profile) — replaces earlier manual checks
- In-memory per-instance rate limiter (register 5/min, login 10/min, resend/reset 3/min) — **not distributed**; serverless instances reset independently; prod has an unused `rate_limit` table (schema drift)
- Lazy registration: no user row until email verification (verification table holds pending JSON)
- Sessions: 32-byte hex tokens, HttpOnly/Secure/SameSite=Lax cookies, 30-day (90 with rememberMe), rotation on refresh, revocation on logout/password change/reset
- Verification tokens: single-use, 24h expiry; reset tokens single-use, 1h expiry; generic "if account exists" responses (enumeration protection)
- CMX Player ID `CMX-XXXXXX` generation with uniqueness retry
- CORS restricted to `https://checkmaitrex.vercel.app`
- BotID `checkBotId` on POST register/login/resend/reset-request; `BOTID_BYPASS=true` env escape hatch for testing
- `/health` GET; `/debug/verify-token/:email` debug route — **must be removed/disabled before public launch** (token disclosure by email)

**Typechecks:** `npx tsc --noEmit` in `auth-api/` → 0 errors.
**Deployed:** HTTP 200 from sandbox this session (`/api/v1/auth/session` → `{"success":false,"authenticated":false,"errorCode":"NO_SESSION"}`).

## What is NOT done

- No backend endpoints for: notifications, search, streak, assistant, highlights, ratings, tournaments, calendar, rankings, friends, achievements, games storage, profile journey, admin, audit logging (repo code).
- No distributed rate limiting (in-memory only).
- No token cleanup job (expired verification/session rows accumulate).
- Debug endpoint `/debug/verify-token/:email` exposed.
- No contract tests, no OpenAPI spec.
- Legacy `api/` duplicates auth logic with weaker controls (no BotID, Resend test-mode) — should be deleted.

## Integration tests

`tests/auth-api.integration.test.ts` targets the **live production** deployment; counts vary per run; assertions accept 403/429-class statuses, so green ≠ end-to-end verification. It creates real `test*@example.com` users in prod when not blocked — this session ran it twice; see Test Report and Owner Actions (purge test users).

## Endpoint inventory (auth-api)

GET `/health` · POST `/api/v1/auth/register` · POST `/login` · POST `/logout` · GET `/session` · POST `/session/refresh` · POST `/email/verification/verify` · POST `/email/verification/otp` · POST `/email/verification/resend` · POST `/password/reset/request` · POST `/password/reset/confirm` · POST `/password/change` · GET `/profile` · PATCH `/profile` · GET `/debug/verify-token/:email` (**remove before launch**)

**Backend status: auth IMPLEMENTED, VERIFICATION PENDING; all other modules NOT STARTED.**
