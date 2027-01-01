# CheckmaîtréX Release Readiness

**Date:** 2027-01-01
**Branch:** `feat/overnight-verification-fixes` (from `feat/overnight-master-implementation` tip `32334fd`)
**Target:** v1.0.0 public production release

## Verdict: **NOT READY FOR PRODUCTION**

| Gate | Status | Evidence |
|------|--------|----------|
| Frontend preserved & builds | ✅ PASS | `npm run build` exit 0; no pages removed |
| Unit tests | ✅ PASS | 52 pass / 0 fail (integration suites skipped) |
| E2E tests | ❌ FAIL | none exist |
| Integration tests | ⚠️ ENV-GATED | suites skip if `AUTH_API_URL`/`APP_API_URL` unset; no default prod calls |
| Auth backend | ⚠️ VERIFICATION PENDING | deployed & reachable; end-to-end unverified (no email, BotID unverified, DB drift) |
| Production DB | ❌ FAIL | repo migrations never applied; live schema drifted; no reconciliation |
| Email delivery | ❌ FAIL | never exercised; provider/secret unverified |
| Rate limiting | ⚠️ PARTIAL | implemented in-memory; not distributed |
| Security gates (S1/S2/S6) | ✅ FIXED | S1: debug route removed; S2: integration env-gated; S6: CSP + Permissions-Policy added (CSP untested in browser) |
| Admin/RBAC | ⚠️ IMPLEMENTED (code, not deployed) | `requireAdmin` (401/403 on `user.role`), `GET /admin/users`, `GET /admin/stats`, `POST /admin/users/:id/role`, audit-logged to `admin_audit_log`. Prod has no configured admin yet; owner must set the first admin role. |
| Module backends (games/ratings, notifications, streak, search) | ⚠️ IMPLEMENTED (code, not deployed) | `POST /games` with Elo + `cmx_ratings`/`cmx_rating_history`; `GET /games/history`; `GET /ratings/progress|distribution|milestones`; public `GET /leaderboard`; notifications + unread-count; streak + activity; search over bundled chess-corner content. None deployed or runtime-verified. |
| Observability | ❌ FAIL | console-only |
| Documentation | ✅ PASS | this series + module-backends pass updates (honest: implemented-not-deployed, not runtime-verified) |
| Owner approval | ❌ PENDING | release authority is owner-only |

## What "ready" would require (in order)

1. Reconcile production Neon schema (emulate `pg_dump --schema-only` of `neondb`; author 003 reconciliation) — owner approval for any prod apply.
2. Confirm `DATABASE_URL` in Vercel `checkmaitrex-auth-api`; run migrations on a Neon **branch** first.
3. Verify `APPS_SCRIPT_SECRET`; send one real verification email end-to-end; confirm delivery + link works.
4. ~~Remove `/debug/verify-token/:email`;~~ **DONE** (this branch) unify/remove legacy `api/`.
5. ~~Point integration tests at staging with strict assertions; purge prod `test*@example.com` rows.~~ **PARTIAL** — code env-gated; staging target pending owner env; purge still needed.
6. Distributed (DB/Redis) rate limiting; ~~CSP + Permissions-Policy headers~~ **DONE** (CSP untested in browser).
7. Decide `@vercel/node` upgrade (breaking) or risk acceptance for 5 high-severity advisories.
8. Deploy `auth-api/` to Vercel; reconcile + apply migrations 001–003 on a Neon **branch** first; set the role for the first admin; wire staging behind `VITE_DATA_MODE=api`; re-run integration tests against staging with strict assertions. Module backend code is complete (notifications → games/ratings → streak → admin RBAC → search) but not deployed.
9. Playwright E2E for register→verify→login→logout→reset; axe-core a11y.
10. Owner review of all CHECKMAITREX_*.md; owner release approval.

## Rollback / recovery

- Neon: point-in-time restore (7-day history) on `cmx-auth` project — covers prod mistakes.
- Vercel: instant rollback to previous deployment for both `checkmaitrex` and `checkmaitrex-auth-api`.
- Git: this branch is additive; `main` is untouched by this work (verified: no commits pushed to main).

**Release readiness: NO-GO.** Owner review checklist is in `CHECKMAITREX_OWNER_ACTIONS.md`.
