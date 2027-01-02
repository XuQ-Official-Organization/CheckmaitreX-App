# CheckmaîtréX Backend Completion Report

**Date:** 2027-01-01
**Branch:** `feat/overnight-module-backends` (stacked on `feat/overnight-verification-fixes` @ `ca631db`)
**Status:** Code only — **implemented, NOT deployed, NOT runtime-verified.** No production writes, no deploys, no browser/E2E verification.

## Summary

The **auth API** (`auth-api/`, Hono v4, `@neondatabase/serverless`, BotID, Zod, PBKDF2/sessions) is the established pattern and remains the single backend slice. This branch adds **module backends** on top of it, all behind `requireAuth` (session cookie) with user-scoped SQL, Zod input validation, in-memory rate limiting (consistent with existing style), and consistent `{ success: false, error, errorCode }` error responses.

**Nothing here was deployed.** `main` is untouched. No migrations were applied to Neon (prod or scratch). No emails sent. Integration suites skip unless `AUTH_API_URL`/`APP_API_URL` is set.

## What was implemented (code only)

### Games + ratings (chess core) — `auth-api/index.ts`
- `POST /api/v1/games` — `requireAuth` + Zod (`gameSaveSchema`) + rate limit. Stores PGN/FEN, moves, timeControl, result, termination for the authenticated user. On completed games: looks up/creates `cmx_ratings` (base 1500), applies an Elo K-factor (32) vs opponent rating, writes `cmx_rating_history`, updates `cmx_ratings` and legacy `user_game_stats` counts. User-scoped (the authenticated user is the recorded player).
- `GET /api/v1/games/history?limit=&offset=` — `requireAuth`, user-scoped (`white_user_id = user.id OR black_user_id = user.id`).
- `GET /api/v1/ratings/progress` — current rating, games played, W/L/D, highest rating, recent `cmx_rating_history` (user-scoped).
- `GET /api/v1/ratings/distribution` — games by result and by time control from history (user-scoped).
- `GET /api/v1/ratings/milestones` — first time the user crossed each rating threshold (1200/1400/1600/1800/2000).
- `GET /api/v1/leaderboard?limit=` — **public** (no auth), top N by rating, usernames only (no emails), from `cmx_ratings` joined to `user`.
- Pure Elo logic extracted to `auth-api/lib/ratings.ts` (testable without HTTP/DB).

### Notifications — `auth-api/index.ts`
- `GET /api/v1/notifications?unread=&limit=` — `requireAuth`, user-scoped, cursor pagination, returns `items` + `unreadCount`.
- `POST /api/v1/notifications/:id/read` — `requireAuth`, user-scoped, marks one notification read, returns `unreadCount`.
- `POST /api/v1/notifications/read-all` — `requireAuth`, user-scoped.
- `GET /api/v1/notifications/unread-count` — `requireAuth`, user-scoped.
- Internal `createNotification(userId, category, title, message, iconKey, destination)` helper exposed for future system notifications (rating milestone, achievement unlocked, friend request). No existing call sites were present; the helper is wired and ready.

### Streak — `auth-api/index.ts`
- `GET /api/v1/streak` — `requireAuth`, user-scoped (current/longest streak, last activity date).
- `POST /api/v1/streak/activity` — records today's UTC date, increments/resets streak, best-streak tracking, using pure logic from `auth-api/lib/streak.ts`.

### Admin RBAC (minimal) — `auth-api/index.ts`
- `requireAdmin` middleware — 401 unauthenticated, 403 non-admin (uses `user.role`, now selected by `requireAuth`).
- `GET /api/v1/admin/users?limit=&offset=` — id, username, email, role, created_at (no password hashes). Admin only.
- `GET /api/v1/admin/stats` — counts: users, games, notifications. Admin only.
- `POST /api/v1/admin/users/:id/role` `{ role: 'user'|'admin' }` — Admin only, audit-logged.
- Every admin action audit-logged to `admin_audit_log` via `recordAdminAudit` (never stores passwords/secrets).

### Search (content-scoped) — `auth-api/index.ts`
- `GET /api/v1/search?q=&limit=` — `optionalAuth`, pure in-process search over the **bundled chess-corner content JSON** (facts/tips/history, copied to `auth-api/data/chess-corner/`), no DB writes. For an authenticated user, also surfaces their own games whose PGN/FEN/termination mention the query (user-scoped read only).

### Database (additive migration only — NOT applied)
- `migrations/003_games_ratings.sql` — adds `cmx_ratings`, `cmx_rating_history`, `admin_audit_log` (+ indexes + `updated_at` trigger). Idempotent (`CREATE TABLE IF NOT EXISTS`, `IF NOT EXISTS` triggers), no drops. To be applied by the owner on a Neon branch after reconciliation (001→003).

### Libraries
- `auth-api/lib/ratings.ts` — pure Elo (`expectedScore`, `actualScore`, `computeRatingChange`, `applyGameToRating`, `INITIAL_RATING=1500`, `K_FACTOR=32`).
- `auth-api/lib/streak.ts` — pure streak (`computeNextStreak`, `utcDateKey`, `previousUtcDateKey`, `initialStreakState`).

### Tests
- `tests/ratings.test.ts` — Elo expected/actual scores, rating changes, K factor, rating floor, `applyGameToRating` accumulation.
- `tests/streak-logic.test.ts` — UTC date keys, claim-today no-op, consecutive-day extend, gap reset, best-streak preservation, freeze behavior, initial state.

## What is NOT done / NOT verified

- **No deploy:** auth-api not deployed to Vercel. Endpoints exist in code only.
- **No DB access:** no migrations applied, no reads/writes against Neon (prod, scratch, or local). `cmx_ratings`, `cmx_rating_history`, `admin_audit_log` tables do not exist in any live DB.
- **No runtime verification:** no endpoint was called over HTTP. No browser/E2E tests run.
- **No admin configured:** prod has no configured admin yet; `user.role` defaults to `'user'`. The first admin must be set by the owner.
- **No distributed rate limiting:** in-memory only (per serverless instance), consistent with existing style.
- **No contract tests / OpenAPI spec** for module endpoints.
- **Email delivery** (Google Apps Script) never exercised; `APPS_SCRIPT_SECRET` unverified.
- Frontend API client (`frontend/shared/data/apiClient.ts`) is additive and not imported by any page — zero visual change in default (`mock`) mode. Not wired to staging.

## Integration tests

`tests/auth-api.integration.test.ts` and `tests/app-modules.integration.test.ts` target live deployments and **skip unless `AUTH_API_URL`/`APP_API_URL` is set**. They are not run against production by this branch.

## Endpoint inventory (auth-api, module-related)

**Auth (existing):** `/health`, `/api/v1/auth/*` (register/login/logout/session/refresh/verify/resend/reset/change/profile)

**Games/ratings:** `POST /api/v1/games` · `GET /api/v1/games/history` · `GET /api/v1/games/:gameId` · `GET /api/v1/games/stats` · `GET /api/v1/ratings/progress` · `GET /api/v1/ratings/distribution` · `GET /api/v1/ratings/milestones` · `GET /api/v1/leaderboard`

**Notifications:** `GET /api/v1/notifications` · `POST /api/v1/notifications/:id/read` · `POST /api/v1/notifications/read-all` · `GET /api/v1/notifications/unread-count`

**Streak:** `GET /api/v1/streak` · `POST /api/v1/streak/activity` (also existing `POST /api/v1/streak/claim`, `POST /api/v1/streak/freeze`)

**Search:** `GET /api/v1/search`

**Admin:** `GET /api/v1/admin/users` · `GET /api/v1/admin/stats` · `POST /api/v1/admin/users/:id/role`

**Backend status:** auth IMPLEMENTED (prior work); module backends IMPLEMENTED in code, NOT deployed, NOT runtime-verified.

## Post-verification defect found & fixed (2027-01-02)

**Critical pre-existing defect (in `auth-api/index.ts`, shipped since the master-implementation commit):** every GET route using `validateQuery(...)` returned HTTP 400 — `Object.fromEntries(c.req.query())` throws `TypeError` because Hono's `c.req.query()` is already a plain `Record<string,string>` (not iterable). This broke `/api/v1/notifications`, `/api/v1/games/history`, `/api/v1/ratings/*`, `/api/v1/leaderboard`, `/api/v1/admin/users`, puzzles history etc. — on production, right now. Found by local end-to-end verification (see below). Fixed by removing `Object.fromEntries` (`query = c.req.query() as Record<string,string>`).

Also found: `auth-api/lib/searchContent.ts` used `new URL('../data/chess-corner/', __dirname)` where `__dirname` was a filesystem path — `TypeError: Invalid URL` at import time, crashing module load (search route). Fixed by resolving against `import.meta.url` + `path.join`.

**Local API-level end-to-end verification (2027-01-02), localhost-only:** ephemeral postgres:16-alpine Docker container (fresh DB, migrations 001-003 applied) + local stub of the Apps Script email endpoint + the auth-api `index.ts` running via `bun` with ONLY the connection string swapped (neon `Pool` import temporarily replaced by `pg` for the test run and **reverted afterwards**; nothing of the shim shipped — `git status` clean, index.ts on HEAD uses `@neondatabase/serverless`). Harness: `/data/workspace/tmp/local-e2e/run-e2e.ts`.

**Result: 20/20 steps PASS.** Flow verified live against the `75e7630` code: register (201, lazy pending) → stub-email captured → verify via token read from the local DB (simulates the emailed link; no real email sent) → account created → login (200) → persistent `cmx_session` cookie → session check returns the username → record completed game (200, `gameId=757cd…`) → `cmx_ratings` row 1500→**1520** (+20, win) → `cmx_rating_history` row → `GET /api/v1/games/history` 200 (1 item) → `GET /api/v1/ratings/progress` 200 → public leaderboard 200 (user listed) → streak activity recorded + streak readable → notifications list + unread-count → admin gate **403 for non-admin → 200 after local SQL role grant** → admin users list 200 with no password hashes → logout → session invalidated.

Not claimed: production applied, deployed, browser-level E2E, real email delivery (stub used), real Neon apply (fresh local PG only). These remain owner-gated.
