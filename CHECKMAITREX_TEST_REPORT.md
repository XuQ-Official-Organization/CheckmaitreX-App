# CheckmaîtréX Test Report

**Date:** 2027-01-01
**Branch:** `feat/overnight-master-implementation` (base `7514d95`)
**Runner:** Bun v1.4.4 (`bun test tests/`), Node v22.23.5, npm 10.9.9

## Results (this session, exact)

| Run | Command | Result |
|-----|---------|--------|
| 1 (earlier in session) | `npm test` | **85 pass / 0 fail**, 276 expects, **10 files** |
| 2 (final, after all edits) | `npm test` | **108 pass / 0 fail**, 289 expects, **11 files** |

Run-to-run variance comes from `tests/auth-api.integration.test.ts`, which calls the **live production** API; its pass/skip behavior depends on network responses and on whether BotID/rate limits blocked the request. Zero failures observed in either run. **The earlier "52 tests" figure in prior docs was stale.**

> **Important accounting honesty:** 23 of the 108 passes (`tests/app-modules.integration.test.ts`, 23 tests) probe module endpoints (puzzles/games/streak/search/learn/watch/tournaments/rankings/friends/calendar/highlights…) that **do not exist yet** and explicitly accept HTTP 404 as a "pass". They verify nothing about functionality; they are smoke placeholders. Real, meaningful passes: **85** (unit suites + auth-api live smoke probes). |

| Suite | Type | Tests | Notes |
|-------|------|-------|-------|
| chess-engine | unit | 15 | engine rules, FEN, checkmate/stalemate/draw, promotion, castling, en passant |
| design-system | unit | 8 | token completeness |
| glass-engine | unit | 6 | glass morphism tokens/variants |
| openings | unit | 4 | opening DB |
| puzzles | unit | 3 | region/theme data integrity |
| repository | unit | 5 | mock repository patterns |
| routing | unit | 6 | route defs, guards |
| streak | unit | 3 | streak logic |
| wasm-adapter | unit | 2 | WASM adapter + cross-check vs chess.js |
| auth-api.integration | integration (**live prod**) | 33+ | register/login/session/reset/profile probes against `checkmaitrex-auth-api.vercel.app` |
| app-modules.integration | integration (**live prod**, **404-accepting**) | 23 | probes for non-existent module endpoints; each accepts 200/403/404/429-class statuses — **not functional verification** |
| (11th file in run 2) | integration | — | same file executed more networked tests (e.g. verification paths not skipped) |

## Verified infrastructure checks

| Check | Result |
|-------|--------|
| `npm run build` (validate-chess-corner + audit-daily-quotes + test-chess-corner + `tsc -b` + `vite build`) | **PASS** (exit 0) |
| `npx tsc --noEmit` (`auth-api/`) | **PASS** (0 errors) |
| Migrations 001+002 on scratch Neon db `cmx_migration_test` | **PASS** — 34 tables, idempotent re-apply |
| Local PG16 verification (`scripts/local-pg-verify.ts`, ephemeral Docker postgres:16-alpine) | **PASS — 69 checks / 0 FAIL** (migrations 001-003 apply + idempotent, all 35+ referenced tables exist, 12 key tables' columns verified, 35 FKs, full auth→game→rating→notification→streak→leaderboard→admin SQL flow incl. real `computeRatingChange`) |
| `curl` production frontend | HTTP 200 |
| `curl` production auth `/session` | HTTP 200 `NO_SESSION` |
| `npm audit` | **10 vulns (1 low, 4 moderate, 5 high, 0 critical)** — prior "0 vulnerabilities" claim was incorrect |

## What is NOT tested (explicit)

- **E2E:** 0 — no Playwright/Cypress. Register→verify→login→logout journey not machine-verified.
- **Accessibility:** 0 automated (axe-core is a devDependency but not wired into any test).
- **Integration assertions are weak:** 200/400/401/403/404/409/429-class statuses all count as "pass"; green runs do not prove the live flow works. Live test runs may have created `test*@example.com` rows in production (twice this session).
- **Load/performance:** none. `HomePage` chunk = **2.42 MB** minified (133 kB gzip reported by Vite; raw chunk is a problem).
- **Visual/responsive:** not re-tested this session.
- **Security testing:** no DAST; dependency audit only.
- **Migrations against production:** never run (owner approval required).

## Known limitations (honest)

1. Integration suite is a live-network smoke probe with weak assertions and production side effects.
2. No test coverage for any non-auth backend (none exists) or for frontend components (RTL not configured).
3. Counts above are the only counts; no coverage percentage is claimed (none measured).
4. `bun test` runs sequentially; no CI wiring exists in repo (`.github/workflows` absent).

## Required next testing work

Wire integration tests to staging with strict assertions; Playwright for auth E2E; axe-core; contract tests for module APIs as they land; CI workflow (install → build → test → audit).

**Test status: 108/108 passing (0 fail) — but only 85 are meaningful (the other 23 pass on 404). NOT production-grade: no E2E, no a11y, weak integration assertions, prod-writing test suite.**

---

## Corrective pass (feat/overnight-verification-fixes)

**Date:** 2027-01-01  
**Branch:** `feat/overnight-verification-fixes`  
**Base:** `feat/overnight-master-implementation` @ `32334fd`

### Changes in this pass
- Removed `GET /debug/verify-token/:email` from `auth-api/index.ts` (S1 fix)
- Made integration suites env-gated: skip cleanly if `AUTH_API_URL`/`APP_API_URL` unset (S2 fix)
- Added CSP + Permissions-Policy headers to root `vercel.json` (S6 fix)
- Updated documentation to reflect evidence

### Test runs (no env vars set — production calls prevented)

| Command | Result |
|---------|--------|
| `npm ci` | **PASS** — 218 packages added, 10 vulnerabilities (1 low, 4 moderate, 5 high) |
| `npx tsc -b` | **PASS** — 0 errors |
| `npm run build` | **PASS** — exit 0 (19.50s) |
| `bun test tests/` | **52 pass / 2 skip / 0 fail** — 242 expects, 11 files |

### Integration suite behavior (no env vars)
- `tests/auth-api.integration.test.ts`: **SKIPPED** (1 test placeholder) — "AUTH_API_URL not set — skipping auth-api integration suite to avoid production calls"
- `tests/app-modules.integration.test.ts`: **SKIPPED** (1 test placeholder) — "AUTH_API_URL and APP_API_URL not set — skipping app-modules integration suite to avoid production calls"
- Unit suites (9 files): **52 tests pass** (chess-engine, design-system, glass-engine, openings, puzzles, repository, routing, streak, wasm-adapter)

### Accounting note on prior 108/108 figure
The earlier "108/108" figure included:
- 23 tests in `app-modules.integration.test.ts` that **accept HTTP 404 as pass** (probing non-existent module endpoints)
- Live production calls in both integration suites (no env gating)
- 33+ tests in `auth-api.integration.test.ts` hitting `https://checkmaitrex-auth-api.vercel.app`

**This corrective pass does NOT re-run the live-prod suites.** The 52/2/0 result above is with integration suites properly skipped. The 23 404-accepting probes and live-prod calls are documented but not re-executed.
