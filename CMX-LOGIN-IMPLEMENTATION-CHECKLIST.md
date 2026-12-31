# CMX Login Implementation Checklist

**Status Tracking:** NOT STARTED | IN PROGRESS | IMPLEMENTED | VERIFIED | BLOCKED | OWNER APPROVAL REQUIRED

---

## Phase 0: Prerequisites & Approvals

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 0.1 | Owner approves Neon project creation | OWNER APPROVAL REQUIRED | - | - | Free tier, no card required |
| 0.2 | Owner approves Cloudflare Hyperdrive setup | OWNER APPROVAL REQUIRED | - | - | Included in Workers free plan |
| 0.3 | Owner approves R2 bucket creation | OWNER APPROVAL REQUIRED | - | - | 10 GB free |
| 0.4 | Owner selects transactional email provider | OWNER APPROVAL REQUIRED | - | - | Resend/Brevo/SMTP2GO |
| 0.5 | Owner provides/verifies custom email domain | OWNER APPROVAL REQUIRED | - | - | Required for production emails |
| 0.6 | Verify Neon Managed Better Auth availability | NOT STARTED | - | - | Check Neon docs/waitlist |
| 0.7 | Create implementation branch | NOT STARTED | - | - | `feat/cmx-login-backend-neon` |

---

## Phase 1: Infrastructure Setup

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 1.1 | Create Neon PostgreSQL project | NOT STARTED | - | - | Free tier: 0.5 GB, 100 hrs/mo |
| 1.2 | Configure Cloudflare Hyperdrive | NOT STARTED | - | - | Bind to Neon connection string |
| 1.3 | Create Cloudflare R2 bucket | NOT STARTED | - | - | `checkmaitrex-uploads` |
| 1.4 | Configure transactional email provider | NOT STARTED | - | - | API keys in Cloudflare secrets |
| 1.5 | Set up Better Auth on Neon | NOT STARTED | - | - | Managed or self-hosted |
| 1.6 | Configure DNS for email domain | NOT STARTED | - | - | SPF, DKIM, DMARC records |
| 1.7 | Add Worker secrets (Cloudflare Dashboard) | NOT STARTED | - | - | BETTER_AUTH_SECRET, TURNSTILE_SECRET, EMAIL_API_KEY |

---

## Phase 2: Database Schema

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 2.1 | Run Better Auth schema migrations | NOT STARTED | - | - | Auto-managed by Better Auth |
| 2.2 | Create CMX application tables | NOT STARTED | - | - | PostgreSQL syntax |
| 2.3 | Create rate_limit table | NOT STARTED | - | - | For rate limiting middleware |
| 2.4 | Create indexes & foreign keys | NOT STARTED | - | - | Per schema design |
| 2.5 | Set up updated_at triggers | NOT STARTED | - | - | PL/pgSQL functions |
| 2.6 | Verify schema with test connection | NOT STARTED | - | - | Query all tables |

---

## Phase 3: Worker Core Services

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 3.1 | Neon client (`worker/lib/neon.ts`) | NOT STARTED | - | - | @neondatabase/serverless |
| 3.2 | Better Auth client (`worker/lib/better-auth.ts`) | NOT STARTED | - | - | better-auth/client |
| 3.3 | Turnstile adapter - KEEP EXISTING | VERIFIED | `worker/lib/adapters/turnstile.ts` | 2026-12-30 | No changes needed |
| 3.4 | Crypto utilities - KEEP EXISTING | VERIFIED | `worker/lib/utils/crypto.ts` | 2026-12-30 | No changes needed |
| 3.5 | Constants/enums - ADAPT | NOT STARTED | - | - | Update for new architecture |

---

## Phase 4: Repository Layer

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 4.1 | CMX Account Repository | NOT STARTED | - | - | Neon/pg, PostgreSQL syntax |
| 4.2 | CMX Session Extensions Repository | NOT STARTED | - | - | Better Auth session token hash |
| 4.3 | Auth Operations Repository | NOT STARTED | - | - | Idempotency tracking |
| 4.4 | Auth Events Repository | NOT STARTED | - | - | Audit logging |
| 4.5 | Rate Limit Repository | NOT STARTED | - | - | Neon table |

---

## Phase 5: Service Layer

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 5.1 | Auth Service | NOT STARTED | - | - | Orchestrates Better Auth + CMX |
| 5.2 | Session Service | NOT STARTED | - | - | CMX session extensions |
| 5.3 | Email Service | NOT STARTED | - | - | Transactional emails |

---

## Phase 6: Middleware

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 6.1 | Rate Limiter (Neon-backed) | NOT STARTED | - | - | Replace D1 with Neon table |
| 6.2 | Security Middleware (adapt cookies) | NOT STARTED | - | - | Keep CSRF/Origin, adapt for Better Auth |

---

## Phase 7: Route Handlers

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 7.1 | POST /api/v1/auth/register | NOT STARTED | - | - | Turnstile, Better Auth, CMX account |
| 7.2 | POST /api/v1/auth/login | NOT STARTED | - | - | Identifier resolution, session |
| 7.3 | GET /api/v1/auth/session | NOT STARTED | - | - | Validate session, return account |
| 7.4 | POST /api/v1/auth/session/refresh | NOT STARTED | - | - | Rotate tokens |
| 7.5 | POST /api/v1/auth/logout | NOT STARTED | - | - | Revoke current session |
| 7.6 | POST /api/v1/auth/logout-all | NOT STARTED | - | - | Revoke all sessions |
| 7.7 | POST /api/v1/auth/email/verification/resend | NOT STARTED | - | - | Turnstile, Better Auth |
| 7.8 | POST /api/v1/auth/email/verification/confirm | NOT STARTED | - | - | Verify token, activate account |
| 7.9 | POST /api/v1/auth/password/reset/request | NOT STARTED | - | - | Turnstile, Better Auth |
| 7.10 | POST /api/v1/auth/password/reset/confirm | NOT STARTED | - | - | Reset password, revoke sessions |

---

## Phase 8: Worker Entry Point

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 8.1 | Update `worker/index.ts` routing | NOT STARTED | - | - | Remove Firebase/D1, add Hyperdrive |
| 8.2 | Health check endpoint | NOT STARTED | - | - | `/health` |
| 8.3 | CORS & security headers | NOT STARTED | - | - | Reuse existing constants |

---

## Phase 9: Frontend Integration

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 9.1 | Remove preview disclaimers | NOT STARTED | - | - | PublicAuthPage.tsx |
| 9.2 | Connect register to API | NOT STARTED | - | - | Handle success/error |
| 9.3 | Connect login to API | NOT STARTED | - | - | Email/username/playerID |
| 9.4 | Connect forgot password to API | NOT STARTED | - | - | Generic response |
| 9.5 | Connect confirm reset to API | NOT STARTED | - | - | Token from URL |
| 9.6 | Integrate Turnstile widget | NOT STARTED | - | - | Replace placeholder |
| 9.7 | Add loading/error states | NOT STARTED | - | - | Per mode |
| 9.8 | Handle account status responses | NOT STARTED | - | - | pending_verification, suspended |
| 9.9 | Redirect to `/home` on success | NOT STARTED | - | - | Via navigate() |

---

## Phase 10: Testing & Verification

### Unit Tests

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 10.1 | CMX Account Repository | NOT STARTED | - | - | CRUD operations |
| 10.2 | CMX Session Repository | NOT STARTED | - | - | Create, validate, revoke, rotate |
| 10.3 | Auth Operations Repository | NOT STARTED | - | - | Idempotency |
| 10.4 | Auth Events Repository | NOT STARTED | - | - | Audit logging |
| 10.5 | Rate Limiter | NOT STARTED | - | - | IP + identifier limits |
| 10.6 | Security Middleware | NOT STARTED | - | - | CSRF, Origin, headers |
| 10.7 | Crypto Utilities | NOT STARTED | - | - | AES-GCM, SHA-256 |
| 10.8 | Auth Service (all flows) | NOT STARTED | - | - | Register, login, session, reset |
| 10.9 | Email Service | NOT STARTED | - | - | Verification, reset |

### Integration Tests

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 10.10 | Neon connection & queries | NOT STARTED | - | - | Pool, transactions |
| 10.11 | Better Auth client | NOT STARTED | - | - | signUp, signIn, session, reset |
| 10.12 | Turnstile verification | NOT STARTED | - | - | Success, failure, wrong action |
| 10.13 | Email provider | NOT STARTED | - | - | Verification, reset emails |
| 10.14 | Full registration flow | NOT STARTED | - | - | End-to-end |
| 10.15 | Full login flow (3 identifiers) | NOT STARTED | - | - | Email, username, playerID |
| 10.16 | Session validation & refresh | NOT STARTED | - | - | |
| 10.17 | Logout & logout-all | NOT STARTED | - | - | |
| 10.18 | Password reset flow | NOT STARTED | - | - | |
| 10.19 | Email verification flow | NOT STARTED | - | - | |

### End-to-End Tests (Playwright)

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 10.20 | Register → Verify → Login → /home | NOT STARTED | - | - | Full journey |
| 10.21 | Login with username | NOT STARTED | - | - | |
| 10.22 | Login with playerID | NOT STARTED | - | - | |
| 10.23 | Forgot → Reset → Login new password | NOT STARTED | - | - | |
| 10.24 | Session expiry → Refresh | NOT STARTED | - | - | |
| 10.25 | Logout → Session invalidated | NOT STARTED | - | - | |
| 10.26 | Logout All → All invalidated | NOT STARTED | - | - | |
| 10.27 | Rate limit → 429 | NOT STARTED | - | - | |
| 10.28 | Turnstile failure → Rejected | NOT STARTED | - | - | |
| 10.29 | Suspended account → Denied | NOT STARTED | - | - | |
| 10.30 | Invalid credentials → Generic error | NOT STARTED | - | - | |

---

## Phase 11: Documentation & Review

| # | Item | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| 11.1 | Update architecture documents | NOT STARTED | - | - | CMX-LOGIN-NEW-ARCHITECTURE.md |
| 11.2 | Update API contracts | NOT STARTED | - | - | Endpoint specs |
| 11.3 | Update provider registry | NOT STARTED | - | - | Neon, Better Auth, Email |
| 11.4 | Create ADR for architecture change | NOT STARTED | - | - | Firebase/D1 → Neon/Better Auth |
| 11.5 | Security threat model | NOT STARTED | - | - | CMX-LOGIN-SECURITY-THREAT-MODEL.md |
| 11.6 | Final technical review report | NOT STARTED | - | - | CMX-LOGIN-TEST-AND-VERIFICATION-REPORT.md |
| 11.7 | Outstanding owner approval list | NOT STARTED | - | - | Production deploy, secrets, etc. |

---

## Free Tier Capacity Verification

| # | Resource | Limit | Projected Usage | Status | Notes |
|---|----------|-------|-----------------|--------|-------|
| F1 | Neon Storage | 0.5 GB | ~50 MB | NOT STARTED | 100K users |
| F2 | Neon Compute | 100 hrs/mo | ~20 hrs/mo | NOT STARTED | |
| F3 | Workers Requests | 100K/day | ~10K/day | NOT STARTED | |
| F4 | Turnstile Verifications | 1M/mo | ~100K/mo | NOT STARTED | |
| F5 | R2 Storage | 10 GB | ~1 GB | NOT STARTED | |
| F6 | R2 Class A Ops | 1M/mo | ~100K/mo | NOT STARTED | |
| F7 | Email (Resend) | 3,000/mo | ~1,000/mo | NOT STARTED | |

---

## Security Verification

| # | Control | Status | Evidence | Verification Date | Notes |
|---|---------|--------|----------|-------------------|-------|
| S1 | Turnstile server-side verification | NOT STARTED | - | - | All mutating endpoints |
| S2 | Rate limiting (IP + identifier) | NOT STARTED | - | - | Per endpoint config |
| S3 | Account enumeration prevention | NOT STARTED | - | - | Generic error messages |
| S4 | Session encryption (AES-256-GCM) | NOT STARTED | - | - | Better Auth + CMX extensions |
| S5 | Secure cookies (__Host-) | NOT STARTED | - | - | HttpOnly, SameSite=Strict |
| S6 | CSRF protection (double-submit) | NOT STARTED | - | - | Header + cookie |
| S7 | Origin validation | NOT STARTED | - | - | Allowed origins list |
| S8 | Security headers (CSP, etc.) | NOT STARTED | - | - | Middleware |
| S9 | PII redaction in logs | NOT STARTED | - | - | IP prefix hashing |
| S10 | Dependency vulnerability scan | NOT STARTED | - | - | npm audit / Snyk |

---

## Production Readiness Gates

| # | Gate | Status | Evidence | Verification Date | Notes |
|---|------|--------|----------|-------------------|-------|
| G1 | All unit tests passing | NOT STARTED | - | - | |
| G2 | All integration tests passing | NOT STARTED | - | - | |
| G3 | All E2E tests passing | NOT STARTED | - | - | |
| G4 | Security review complete | NOT STARTED | - | - | |
| G5 | Free tier capacity verified | NOT STARTED | - | - | |
| G6 | Backup/recovery tested | NOT STARTED | - | - | Neon branch/restore |
| G7 | Documentation complete | NOT STARTED | - | - | |
| G8 | Owner approval for staging | OWNER APPROVAL REQUIRED | - | - | |
| G9 | Owner approval for production | OWNER APPROVAL REQUIRED | - | - | |
| G10 | Production secrets configured | OWNER APPROVAL REQUIRED | - | - | |

---

## Summary

| Category | Total | NOT STARTED | IN PROGRESS | IMPLEMENTED | VERIFIED | BLOCKED | OWNER APPROVAL |
|----------|-------|-------------|-------------|-------------|----------|---------|----------------|
| Prerequisites | 7 | 6 | 0 | 0 | 0 | 0 | 1 |
| Infrastructure | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| Database | 6 | 6 | 0 | 0 | 0 | 0 | 0 |
| Core Services | 5 | 3 | 0 | 0 | 2 | 0 | 0 |
| Repositories | 5 | 5 | 0 | 0 | 0 | 0 | 0 |
| Services | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| Middleware | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| Routes | 10 | 10 | 0 | 0 | 0 | 0 | 0 |
| Worker Entry | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| Frontend | 9 | 9 | 0 | 0 | 0 | 0 | 0 |
| Testing | 30 | 30 | 0 | 0 | 0 | 0 | 0 |
| Documentation | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| Free Tier | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| Security | 10 | 10 | 0 | 0 | 0 | 0 | 0 |
| Production Gates | 10 | 8 | 0 | 0 | 0 | 0 | 2 |
| **TOTAL** | **131** | **126** | **0** | **0** | **2** | **0** | **3** |

---

**Next Action:** Await owner approval on Phase 0 items, then create branch and begin implementation.