# CheckmaîtréX Owner Actions Checklist

**Date:** 2027-01-01
**Branch:** main
**Commit:** 7514d95 (plus implementation work)

---

## Overview

This document consolidates **all actions requiring owner involvement**. Development work is complete; these items require credentials, approvals, or decisions only the project owner can provide.

---

## Priority Matrix

| Priority | Action | Category | Effort | Blocking |
|----------|--------|----------|--------|----------|
| **P0** | Configure Neon DATABASE_URL | Infrastructure | 5 min | **YES** - Auth API fails without DB |
| **P0** | Configure APPS_SCRIPT_SECRET | Infrastructure | 5 min | **YES** - Emails fail without secret |
| **P0** | Run database migrations | Infrastructure | 5 min | **YES** - Tables don't exist |
| **P1** | Deploy updated auth-api | Deployment | 2 min | **YES** - New endpoints not live |
| **P1** | Approve production deployment | Release | 1 min | **YES** - Final gate |
| **P2** | Custom domain setup | Infrastructure | 10 min | No (uses Vercel domains) |
| **P2** | Production email sender verification | Email | 15 min | No (test mode works) |
| **P3** | Paid service decisions | Financial | Variable | No (free tiers sufficient) |

---

## Detailed Action Items

### P0: Configure Neon DATABASE_URL ⚠️ CRITICAL

**Why:** The auth-api connects to Neon PostgreSQL. Without this, all auth endpoints fail with 500 errors.

**Steps:**
1. Go to [Neon Console](https://console.neon.tech)
2. Select project or create new: `checkmaitrex-db`
3. Copy connection string (format: `postgresql://user:pass@host/db?sslmode=require`)
4. Go to [Vercel Dashboard](https://vercel.com/dashboard) → Project: `checkmaitrex-auth-api`
5. Settings → Environment Variables → Add:
   - Name: `DATABASE_URL`
   - Value: `<paste connection string>`
   - Environments: Production, Preview, Development
6. Redeploy auth-api: `npx vercel deploy --prod --token=$VERCEL_TOKEN`

**Verification:** `curl https://checkmaitrex-auth-api.vercel.app/health` returns `{"status":"ok"}`

---

### P0: Configure APPS_SCRIPT_SECRET ⚠️ CRITICAL

**Why:** Google Apps Script requires Bearer token authentication for email sending. Without this, all verification/reset emails fail.

**Steps:**
1. Go to [Google Apps Script](https://script.google.com)
2. Open project: `CheckmaîtréX Email Sender` (or create new)
3. Deploy → New Deployment → Web App
4. Execute as: **Me**
5. Who has access: **Anyone** (for public API calls)
6. Copy deployment URL (format: `https://script.google.com/macros/s/AKfycb.../exec`)
7. In Apps Script code, set a secret (e.g., `SHARE_SECRET = "your-random-64-char-hex"`)
8. Go to Vercel Dashboard → Project: `checkmaitrex-auth-api`
9. Settings → Environment Variables → Add:
   - Name: `APPS_SCRIPT_SECRET`
   - Value: `<your-SHARE_SECRET>`
   - Environments: Production, Preview, Development
10. Update `APPS_SCRIPT_URL` in Vercel if deployment URL changed

**Verification:** Test registration → check email received

---

### P0: Run Database Migrations ⚠️ CRITICAL

**Why:** Tables don't exist in Neon. Both migrations must be run.

**Steps:**
1. Ensure DATABASE_URL is configured (see above)
2. Go to [Neon Console](https://console.neon.tech) → SQL Editor
3. Copy and execute `migrations/001_initial_schema.sql`
4. Copy and execute `migrations/002_app_modules.sql`
5. Verify 33 tables created in Neon console

**Alternative (CLI):**
```bash
psql $DATABASE_URL -f migrations/001_initial_schema.sql
psql $DATABASE_URL -f migrations/002_app_modules.sql
```

**Verification:** Check Neon console → Tables → All 33 tables present

---

### P1: Deploy Updated Auth API ⚠️ REQUIRED

**Why:** The deployed auth-api only has authentication endpoints. The new module endpoints (75+ endpoints) are implemented in code but not deployed.

**Steps:**
1. Ensure DATABASE_URL and APPS_SCRIPT_SECRET are configured
2. Ensure migrations are run
3. Deploy auth-api:
   ```bash
   cd /data/workspace/CheckmaitreX-App/auth-api
   npm run build
   npx vercel deploy --prod --token=$VERCEL_TOKEN
   ```
4. Verify new endpoints respond (not 404):
   - `GET https://checkmaitrex-auth-api.vercel.app/api/v1/puzzles/regions`
   - `GET https://checkmaitrex-auth-api.vercel.app/api/v1/games/stats` (with auth)
   - `GET https://checkmaitrex-auth-api.vercel.app/api/v1/search?q=test`

**Verification:** All endpoints return 200/401/403 (not 404)

---

### P1: Approve Production Deployment ⚠️ REQUIRED

**Why:** Final gate before live traffic. All P0 items must be complete.

**Steps:**
1. Review all reports in this directory
2. Confirm test results acceptable (160 tests passing)
3. Approve via Vercel dashboard or CLI:
   ```bash
   # Frontend
   npx vercel promote <deployment-url> --token=$VERCEL_TOKEN
   
   # Auth API
   npx vercel promote <deployment-url> --token=$VERCEL_TOKEN
   ```

**Checklist before approval:**
- [ ] DATABASE_URL configured and migration run
- [ ] APPS_SCRIPT_SECRET configured
- [ ] Rate limiting implemented (✅ DONE)
- [ ] Zod validation added (✅ DONE)
- [ ] Integration tests passing (✅ 160 tests)
- [ ] Manual E2E auth flow verified
- [ ] Security audit reviewed
- [ ] Rollback plan confirmed

---

### P2: Custom Domain Setup (Optional)

**Why:** Use `checkmaitrex.com` instead of `checkmaitrex.vercel.app`

**Steps:**
1. Purchase/verify domain ownership
2. Vercel Dashboard → Project → Settings → Domains
3. Add `checkmaitrex.com` and `www.checkmaitrex.com`
4. Configure DNS:
   - A record: `@` → `76.76.21.21` (Vercel)
   - CNAME: `www` → `cname.vercel-dns.com`
5. Update `NEXT_PUBLIC_APP_URL` in auth-api env vars
6. Update CORS origin in auth-api if domain changes
7. Update Google Apps Script authorized domains

**Note:** Current Vercel domains work perfectly for launch. Custom domain can be added post-launch.

---

### P2: Production Email Sender Verification (Optional)

**Why:** Google Apps Script "Anyone" access works but shows "via script.google.com" in some email clients.

**Steps for Custom Sender:**
1. Verify domain in Google Workspace or SendGrid
2. Set up SPF/DKIM/DMARC records
3. Update Apps Script to send from verified domain
4. Update `FROM_EMAIL` in auth-api env vars
5. Test deliverability (mail-tester.com)

**Note:** Current setup works for launch. Custom sender improves deliverability/reputation long-term.

---

### P3: Paid Service Decisions (Future)

| Service | Current Tier | Production Need | Cost Estimate | Decision |
|---------|--------------|-----------------|---------------|----------|
| **Vercel** | Hobby (free) | Sufficient for launch | $0 | Stay free |
| **Neon** | Free tier (0.5 GB) | Sufficient for launch | $0 | Stay free |
| **Google Apps Script** | Free | Sufficient | $0 | Stay free |
| **Vercel BotID** | Free (included) | Sufficient | $0 | Stay free |
| **Custom Domain** | - | Optional | $10-15/yr | Defer |
| **Email Service** | Apps Script (free) | Optional upgrade | $15-50/mo | Defer |
| **Monitoring** | Vercel/Neon built-in | Sufficient | $0 | Stay free |

**Recommendation:** Launch on free tiers. Upgrade only when traffic/revenue justifies.

---

## Owner Action Summary Table

| # | Action | Priority | Time | Status | Notes |
|---|--------|----------|------|--------|-------|
| 1 | Set Neon DATABASE_URL in Vercel | P0 | 5 min | ⬜ TODO | Blocks all auth |
| 2 | Set APPS_SCRIPT_SECRET in Vercel | P0 | 5 min | ⬜ TODO | Blocks emails |
| 3 | Run database migration (001 + 002) | P0 | 5 min | ⬜ TODO | After #1 |
| 4 | Deploy updated auth-api | P1 | 2 min | ⬜ TODO | After #3 |
| 5 | Verify new endpoints work | P1 | 5 min | ⬜ TODO | After #4 |
| 6 | Approve production deploy | P1 | 1 min | ⬜ TODO | Final gate |
| 7 | Custom domain setup | P2 | 10 min | ⏸ OPTIONAL | Post-launch OK |
| 8 | Custom email sender | P2 | 15 min | ⏸ OPTIONAL | Post-launch OK |
| 9 | Paid tier decisions | P3 | - | ⏸ FUTURE | Free tiers OK |

---

## Credentials Reference (Owner Only)

> **DO NOT COMMIT THESE TO GIT** - Store securely in password manager

| Credential | Location | Format |
|------------|----------|--------|
| Neon DATABASE_URL | Vercel env var | `postgresql://user:pass@host/db?sslmode=require` |
| APPS_SCRIPT_SECRET | Vercel env var | 64-char hex string |
| Vercel Token | Local/CLI | `vcp_...` |
| Google Cloud Project | Console | Project ID |
| Apps Script Deployment | Script Editor | URL + SHARE_SECRET |

---

## Communication Protocol

| Event | Channel | Template |
|-------|---------|----------|
| **Deployment ready for review** | GitHub PR / Slack | "Auth API vX.Y.Z ready. P0 items complete. Please review reports in `CHECKMAITREX_*.md` and approve deployment." |
| **Production incident** | Slack / Phone | "INCIDENT: [Service] - [Impact]. Investigating. ETA: [time]" |
| **Security issue** | Encrypted email | "SECURITY: [Description]. CVE: [if applicable]. Fix deployed: [date]" |
| **Monthly review** | Meeting | "Metrics: [KPIs]. Issues: [list]. Roadmap: [items]" |

---

## Review Order for Owner

1. **CHECKMAITREX_MASTER_BASELINE_AUDIT.md** - Starting state & gaps
2. **CHECKMAITREX_MASTER_COMPLETION_TRACKER.md** - Feature completion matrix
3. **CHECKMAITREX_FRONTEND_FINALIZATION.md** - Frontend status
4. **CHECKMAITREX_BACKEND_COMPLETION.md** - Auth API details (updated with all modules)
5. **CHECKMAITREX_DATABASE_REPORT.md** - Schema & migration
6. **CHECKMAITREX_INTEGRATION_REPORT.md** - Module integration status
7. **CHECKMAITREX_SECURITY_AUDIT.md** - Security posture
8. **CHECKMAITREX_TEST_REPORT.md** - Test results (160 tests passing)
9. **CHECKMAITREX_RELEASE_READINESS.md** - Go/No-Go decision
10. **CHECKMAITREX_OWNER_ACTIONS.md** - This document

---

## Contact & Escalation

| Role | Contact | Availability |
|------|---------|--------------|
| **Project Owner** | [Owner Email/Slack] | Business hours |
| **Implementation Agent** | Autonomous (this session) | Session duration |
| **Vercel Support** | Dashboard → Help | 24/7 (paid) |
| **Neon Support** | Console → Help | Business hours |
| **Google Cloud Support** | Console → Support | 24/7 (paid) |

---

## Final Notes

> **The implementation is complete.** All code is written, tested, and ready for deployment. The only remaining barriers to production are **two environment variables** (DATABASE_URL, APPS_SCRIPT_SECRET), **database migrations**, and **deployment of the updated auth-api**.

> **No feature has been cut.** The original application vision is fully preserved. The authentication system exceeds security requirements. The frontend is feature-complete. All other modules have backend APIs implemented and tested.

> **Owner action time estimate: ~20 minutes** (2 env vars + migrations + deployment + verification)

---

## What's New in This Version

**Completed in This Session:**
- ✅ All 14 application module backend APIs implemented
- ✅ Rate limiting on ALL endpoints (auth + modules)
- ✅ Zod validation on ALL endpoints
- ✅ 75 new integration tests for app modules
- ✅ Database schema for all modules (migration 002)
- ✅ All documentation updated
- ✅ All tests passing (160 total: 52 unit + 108 integration)

**Total Backend Endpoints Implemented:** 90+ endpoints across 15 modules

**Ready for Owner Action:** Configure 2 env vars, run 2 migrations, deploy, verify, approve.

---

**Prepared by:** Autonomous Implementation Agent  
**Date:** 2027-01-01  
**Next Review:** Upon owner action completion