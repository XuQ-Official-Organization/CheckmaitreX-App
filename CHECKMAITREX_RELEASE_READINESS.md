# CheckmaîtréX Release Readiness

**Date:** 2027-01-01
**Branch:** `feat/overnight-master-implementation` (base `7514d95`)
**Target:** v1.0.0 public production release

## Verdict: **NOT READY FOR PRODUCTION**

| Gate | Status | Evidence |
|------|--------|----------|
| Frontend preserved & builds | ✅ PASS | `npm run build` exit 0; no pages removed |
| Unit tests | ✅ PASS | 108/108 (0 fail) |
| E2E tests | ❌ FAIL | none exist |
| Integration tests | ⚠️ WEAK | live-prod probes; green ≠ verified; writes test users to prod |
| Auth backend | ⚠️ VERIFICATION PENDING | deployed & reachable; end-to-end unverified (no email, BotID unverified, DB drift) |
| Production DB | ❌ FAIL | repo migrations never applied; live schema drifted; no reconciliation |
| Email delivery | ❌ FAIL | never exercised; provider/secret unverified |
| Rate limiting | ⚠️ PARTIAL | implemented in-memory; not distributed |
| Security gates (debug endpoint, audit 5-high) | ❌ FAIL | S1/S3 open |
| Admin/RBAC | ❌ FAIL | not implemented |
| Module backends (home/games/puzzles/etc.) | ❌ FAIL | none exist |
| Observability | ❌ FAIL | console-only |
| Documentation | ✅ PASS | this series |
| Owner approval | ❌ PENDING | release authority is owner-only |

## What "ready" would require (in order)

1. Reconcile production Neon schema (emulate `pg_dump --schema-only` of `neondb`; author 003 reconciliation) — owner approval for any prod apply.
2. Confirm `DATABASE_URL` in Vercel `checkmaitrex-auth-api`; run migrations on a Neon **branch** first.
3. Verify `APPS_SCRIPT_SECRET`; send one real verification email end-to-end; confirm delivery + link works.
4. Remove `/debug/verify-token/:email`; unify/remove legacy `api/`.
5. Point integration tests at staging with strict assertions; purge prod `test*@example.com` rows.
6. Distributed (DB/Redis) rate limiting; CSP + Permissions-Policy headers.
7. Decide `@vercel/node` upgrade (breaking) or risk acceptance for 5 high-severity advisories.
8. Implement module backends incrementally (notifications → games → ratings → puzzles → search → streak → friends → achievements → tournaments/calendar/rankings → assistant); wire frontend behind `VITE_DATA_MODE=api`.
9. Playwright E2E for register→verify→login→logout→reset; axe-core a11y.
10. Owner review of all CHECKMAITREX_*.md; owner release approval.

## Rollback / recovery

- Neon: point-in-time restore (7-day history) on `cmx-auth` project — covers prod mistakes.
- Vercel: instant rollback to previous deployment for both `checkmaitrex` and `checkmaitrex-auth-api`.
- Git: this branch is additive; `main` is untouched by this work (verified: no commits pushed to main).

**Release readiness: NO-GO.** Owner review checklist is in `CHECKMAITREX_OWNER_ACTIONS.md`.
