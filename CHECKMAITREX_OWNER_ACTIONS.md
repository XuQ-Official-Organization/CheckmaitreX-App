# CheckmaîtréX Owner Actions

**Date:** 2027-01-01
**Branch:** `feat/overnight-module-backends` (stacked on `feat/overnight-verification-fixes` @ `ca631db`)

Everything below requires **your** credentials, approvals, or external actions. Nothing here was done autonomously; no production writes were made. Authorized accounts only: mycmx.id@gmail.com (Vercel, Cloudflare, Neon) and checkmaitrex.app@gmail.com (email/other).

## P0 — blocking production

1. **Neon schema reconciliation.** Prod `neondb` drifted from repo migrations (prod-only: `cmx_account_identities`, `cmx_auth_events`, `cmx_auth_operations`, `cmx_otp_codes`, `rate_limit`; repo-only: `cmx_sessions`, all app-module tables). Approve authoring `003_reconcile.sql` from a `pg_dump --schema-only` of prod, reviewed on a Neon branch before any prod apply.
2. **Purge production test users** created by integration-test runs: `SELECT … FROM "user" WHERE email LIKE 'test%@example.com'` (appeared in 32 prod user rows). Approve cleanup or run it yourself.
3. **Delete scratch database** `cmx_migration_test` in project `cmx-auth` (created this session to verify migrations; 34 tables, zero data).
4. **Verify Vercel env for `checkmaitrex-auth-api`:** `DATABASE_URL` (assumed set since prod responds — confirm), `APPS_SCRIPT_SECRET` (unverified), `BOTID_BYPASS` (must be **unset** in prod), `NEXT_PUBLIC_APP_URL`.
5. **Email delivery decision & verification.** Choose Google Apps Script (currently referenced in code, unverified) or Resend/other; configure secret; send ONE real verification email to an owner-controlled inbox; confirm SPF/DKIM/DMARC posture. Until then, password recovery cannot ship.
6. ~~**Remove/guard `GET /debug/verify-token/:email`** — discloses live verification tokens.~~ **DONE** (this branch: route removed from `auth-api/index.ts`; integration tests no longer reference it)
7. **Production migration apply** (001/002/**003**) — only after (1)–(6); apply on a Neon branch first. `003_games_ratings.sql` adds `cmx_ratings`, `cmx_rating_history`, `admin_audit_log`.

## P1 — before public launch

8. **Deploy auth-api + wire module backends to staging.** Module backend code is complete (notifications → games/ratings → streak → admin RBAC → search) but NOT deployed. Owner must: deploy `auth-api/` to Vercel, reconcile + apply migrations 001–003 on a Neon branch, set the `role` for the first admin (`user.role` defaults to `'user'`; prod has no configured admin yet), point `VITE_DATA_MODE=api` at staging, wire staging, and re-run integration tests against staging with strict assertions.
9. **Staging environment** (Neon branch + Vercel preview + staging vars); re-point integration tests to staging with strict assertions. **PARTIAL** — code now env-gated (suites skip if `AUTH_API_URL`/`APP_API_URL` unset); staging target still pending owner staging environment setup.
10. **Rate limiting backend** (DB `rate_limit` table or Redis/Upstash) — distributed enforcement.
11. **CSP + Permissions-Policy headers** in `vercel.json`; decide legacy `api/` fate (delete vs unify). **DONE** — headers added to root `vercel.json`; CSP untested in browser, may need tuning.
12. **`@vercel/node` upgrade** (breaking, fixes 5 high-severity advisories) or explicit risk acceptance. DevDependency/type-only; runtime exposure limited to legacy `api/` multipart parsing — confirm whether legacy `api/` is even deployed.
13. **Observability:** log drain / error reporting (Vercel/Neon consoles otherwise suffice initially).

## P2 — optional

14. Custom domain + DNS (Cloudflare or Vercel) + update CORS/`NEXT_PUBLIC_APP_URL` + Apps Script authorized origin.
15. Production sender identity for email (verified domain, custom From).
16. Delete vestigial `worker/` (empty Cloudflare scaffold; unused Hyperdrive id inside).
17. Vercel BotID: confirm production behavior in dashboard; keep `BOTID_BYPASS` unset afterwards.
18. Bundle-size work (HomePage chunk 2.42 MB raw).

## Owner sign-off checklist

- [ ] Reviewed `CHECKMAITREX_MASTER_BASELINE_AUDIT.md` and `CHECKMAITREX_MASTER_COMPLETION_TRACKER.md`
- [ ] Approved/rejected schema reconciliation plan (item 1)
- [ ] Ran/approved prod purge (item 2) and scratch-db deletion (item 3)
- [ ] Verified env vars (item 4) and email (item 5)
- [ ] Code changes for S1 debug route merged (item 6) — **DONE on this branch**
- [ ] Release decision recorded (YES/NO) — **no deploy without explicit approval**
- [ ] PR merge decision (this branch → main) — **not merged by default**

## What this delegation deliberately did NOT do

No production deploys, no merges, no production/staging DB writes, no paid services, no new provider registrations, no external emails sent, no BotID dashboard changes, no `worker/` provisioning. All are listed above.

**Prepared by:** autonomous backend-engineer delegation, 2027-01-01.
