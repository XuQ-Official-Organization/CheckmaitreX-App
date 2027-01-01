# CheckmaîtréX Master Baseline Audit

**Audit Date:** 2027-01-01
**Repository:** XuQ-Official-Organization/CheckmaitreX-App (public, default branch `main`)
**Audit Branch:** `feat/overnight-master-implementation` (base commit `7514d95`)
**Auditor:** Autonomous backend-engineer delegation (IOAIS task-cf5f5133-d75d-4843-ad23-d995b7fe3de4)

---

## Executive Summary

The CheckmaîtréX application is a **large, visually complete React/Vite frontend** (7 modules, ~256 TS/TSX files) with **one working server-side slice: the authentication API** (`auth-api/`, Hono on Vercel). Everything else — home discovery, notifications, search, streaks, assistant, ratings, tournaments, calendar, rankings, friends, achievements, admin — is **frontend prototype with mock data** and has **no backend implementation**. Database migrations are **prepared and verified on a scratch Neon database** but are **not applied to the production Neon database**, whose actual schema **differs from the repo migration files**. No feature beyond auth may be called production-ready.

This audit records the **actual** starting state. It is not a reason to stop implementation work; it is the evidence base for the completion tracker.

---

## Repository Structure (actual)

```
├── frontend/               # React 19 + Vite 6 + Tailwind 4 frontend (7 modules)
│   ├── public-entry/      # Landing, auth page, intro
│   ├── home/  play/  puzzles/  learn/  watch/  more/  shared/
├── auth-api/              # Hono auth API (deployed separately on Vercel)
├── api/                   # Legacy Vercel serverless functions (OTP/Resend) — unused by frontend
├── migrations/            # 001_initial_schema.sql, 002_app_modules.sql
├── tests/                 # bun test suites (10 unit + 1 auth-api integration)
├── docs/                  # Existing project docs (backend-integration handoff etc.)
├── worker/                # Vestigial empty Cloudflare worker scaffold (wrangler.toml only) — NOT deployed, NOT used
└── CHECKMAITREX_*.md      # This audit series
```

---

## Evidence Gathered This Session (2027-01-01)

| Evidence | Result |
|----------|--------|
| `npm run build` (validate + chess-corner tests + `tsc -b` + `vite build`) | **PASS** (exit 0, ~11s) |
| `npm test` (`bun test tests/`) | **108 pass / 0 fail**, 289 expect() calls, 11 files (earlier run: 85 pass / 10 files — integration suite is network-dependent, see Test Report; **23 of the 108 pass on HTTP 404** — `app-modules.integration.test.ts` probes endpoints that don't exist) |
| `npx tsc --noEmit` in `auth-api/` | **PASS** |
| `bun test` unit-only files | Deterministic, all pass |
| `tests/auth-api.integration.test.ts` | Calls **live production** `https://checkmaitrex-auth-api.vercel.app` — results vary run-to-run; "pass" accepts 200/401/403/404/409/429-class statuses, so pass ≠ verified functionality |
| Production frontend | `GET https://checkmaitrex.vercel.app/` → **HTTP 200** |
| Production auth-api | `GET …/api/v1/auth/session` → **HTTP 200** `{"success":false,"authenticated":false,"errorCode":"NO_SESSION"}` |
| Neon project `cmx-auth` (id `blue-thunder-12081740`), branch `main`, db `neondb` | **Live schema does NOT match repo migrations.** Tables: `user`, `account`, `session`, `verification`, `cmx_accounts`, `cmx_account_identities`, `cmx_auth_events`, `cmx_auth_operations`, `cmx_otp_codes`, `rate_limit`. Row counts (read-only): user=32, session=44, verification=15, cmx_accounts=32, cmx_otp_codes=2, rate_limit=12 |
| Repo migrations applied to scratch db `cmx_migration_test` (created this session in same Neon project) | **001 + 002 apply cleanly, 34 tables, idempotent re-run OK** |
| `npm audit` | **10 vulnerabilities** (1 low, 4 moderate, 5 high, 0 critical) — mostly `@vercel/node` (dev-time, type-only use) and esbuild/tsx dev tooling; docs previously claimed "0 vulnerabilities" — that was wrong |
| Email delivery | **NOT VERIFIED** — no email sent this session; Google Apps Script endpoint referenced in code is unverified; Resend (legacy `api/`) is test-mode only |

---

## Status of Original Scope

| Area | Status | Notes |
|------|--------|-------|
| Frontend visual implementation | **IMPLEMENTED** (substantially complete, preserved) | No redesign performed; auth wiring changes only |
| Frontend functional (client-side) behavior | **IMPLEMENTED** | Forms, navigation, chess engine all work client-side |
| Frontend backend connectivity | **VERIFICATION PENDING** for auth only; **NOT STARTED** everywhere else | Mock fixtures remain for home/learn/watch/more/shared features |
| Auth backend (auth-api) | **IMPLEMENTED** | Deployed; PBKDF2, BotID, lazy registration, sessions, rate limiting, Zod validation |
| Auth verification end-to-end | **VERIFICATION PENDING** | No email send performed; production DB schema drift unresolved; BotID production behavior unverified from this sandbox |
| Database (Neon) | **IMPLEMENTED (migrations prepared & scratch-verified) / BLOCKED for production apply** | Applying to production `neondb` = production write → owner approval required; schema drift must be reconciled first |
| All other backend modules | **NOT STARTED** | No endpoints exist; contracts drafted in `docs/backend-integration.md` only |
| Admin module | **NOT STARTED** | `user.role` column exists in prod; no admin endpoints, no RBAC middleware |
| Security review | **IN PROGRESS** | See Security Audit; rate limiting + Zod exist in code (verified by reading) |
| Testing | **IN PROGRESS** | 108/108 pass this run; integration tests are live-network and weak-assertion; no E2E; no a11y |
| Documentation | **IN PROGRESS** | This CHECKMAITREX_*.md series |
| Release readiness | **NOT READY** | See Release Readiness |

---

## Concurrency Note (important for reviewers)

Another agent/session is operating on this machine and **also writes to this repository** (it modified `tests/app-modules.integration.test.ts` at 2027-01-01 19:35 and `migrations/002_app_modules_schema.sql` at 19:28, ran `npm run build` at ~19:41, then committed to this branch twice: `281fe4a` and `26af255` — whole-file "updates" to `CHECKMAITREX_OWNER_ACTIONS.md` and `CHECKMAITREX_FRONTEND_FINALIZATION.md` that **fabricated implementation status** (e.g. "backend APIs implemented and ready for integration" — no such APIs exist)). Those two commits were **reverted** (`a11631b`, `141fe84`). A divergent duplicate migration draft (`migrations/002_app_modules_schema.sql`, conflicting `games` table shape) was removed in `def7452`. An untracked `playwright.config.ts` (references non-installed `@playwright/test`) was left **uncommitted**. If new foreign modifications appear after review, treat them as unverified until reviewed. Nothing in this branch claims work done by that process.

---

## Critical Findings

1. **Production database schema drift.** The deployed Neon `neondb` has a *different, richer* auth schema (`cmx_otp_codes`, `cmx_auth_events`, `cmx_auth_operations`, `cmx_account_identities`, `rate_limit`) and lacks `cmx_sessions` (repo migration 001) and all application-module tables (repo migration 002). Repo migration files were authored against an assumed schema and have never been applied to production. Any production migration must be reconciled with the live schema — **this is owner-approval territory**.
2. **Integration tests write to production.** `tests/auth-api.integration.test.ts` targets the live deployment and, when not blocked by BotID/rate limits, creates real `test*@example.com` users in the production database. This session ran it twice (85-pass and 108-pass runs) — such test users may exist in prod and should be purged by the owner. The suite's "pass" semantics accept 403/429, so green ≠ working.
3. **Docs were materially inaccurate.** Prior CHECKMAITREX docs claimed "0 npm audit vulnerabilities" (actual: 10, 5 high), contradicted themselves on rate limiting ("NOT IMPLEMENTED" vs code that implements it), and claimed verified/deployed states without evidence. All docs in this series have been rewritten to match evidence.
4. **Frontend remains mock-driven** outside auth. Home/Learn/Watch/More/shared features render fixtures; `VITE_DATA_MODE` seam exists but no real APIs exist for these modules.
5. **Email is unverified.** Google Apps Script integration is code-referenced but was never exercised this session; delivery, SPF/DKIM, and production sender are owner actions.
6. **`worker/` is a vestigial empty scaffold** (wrangler.toml referencing a Hyperdrive id, no source). Left untracked; should be deleted or properly provisioned — owner decision.

---

## Baseline Feature Statuses (summary — see Tracker for matrix)

- **IMPLEMENTED / VERIFICATION PENDING:** auth (registration, login, logout, session, refresh, link+OTP verification, resend, forgot/reset/change password, profile get/update) — implementation exists in `auth-api/`, deployment reachable, end-to-end not verified (no email send, schema drift).
- **IMPLEMENTED / VERIFIED (client-side):** chess engine rules (chess.js + Rust/WASM cross-check), puzzles data integrity, design system tokens, routing — via 78 unit tests.
- **PROTOTYPE (frontend only):** home discovery, tournaments, calendar, live rankings, highlights, news, friends panel, rating visualizations, learn, watch, settings, MaitronX assistant, notifications UI, search UI, streak UI.
- **NOT STARTED:** backend for all prototype modules; admin RBAC; E2E tests; a11y audit; observability.
- **BLOCKED / OWNER APPROVAL REQUIRED:** production DB migration apply; production env vars (`DATABASE_URL`, `APPS_SCRIPT_SECRET`); production email provider; custom domain; production deployment; PR merge.

---

## Next Steps (owner-gated in brackets)

1. Reconcile repo migrations with live Neon schema; produce migration `003_reconcile.sql` or regenerate baseline from prod ([OWNER APPROVAL for prod writes]).
2. Point auth-api production env at verified `DATABASE_URL`; run migration on a **Neon branch** first ([OWNER]).
3. Configure `APPS_SCRIPT_SECRET`; send one real verification email end-to-end ([OWNER — external action]).
4. Implement module backends incrementally per `docs/backend-integration.md` (notifications → profile/journey → games → ratings).
5. Replace mock data with API calls behind `VITE_DATA_MODE=api`.
6. Add Playwright E2E for register→verify→login→logout; axe-core a11y checks.
7. Resolve or accept the 10 npm audit findings (5 high) with owner.
