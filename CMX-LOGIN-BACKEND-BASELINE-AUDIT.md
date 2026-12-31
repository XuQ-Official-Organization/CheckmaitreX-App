# CMX Login Backend Baseline Audit

**Date:** 2026-12-30  
**Repository:** XuQ-Official-Organization/CheckmaitreX-App  
**Branch:** main (up to date with origin/main)  
**Base Commit:** Current HEAD

---

## 1. Actual Repository State

### Branches
- **main** (default, current) - Landing page + PublicAuthPage frontend, worker stubs
- **feat/cmx-login-backend-complete** - Previous implementation attempt (Firebase + D1)
- **docs/backend-provider-preparation** - Documentation branch
- **feat/landing-page-production** - Landing page production branch
- **integration/consolidated** - Integration branch

### Working Tree Changes (Uncommitted)
- Modified: `frontend/app/routing/AppRoutes.tsx` (removed Suspense import)
- Modified: `frontend/landing/frontend/components/Motion.tsx` (simplified)
- Modified: `frontend/landing/frontend/pages/PublicAuthPage.tsx` (removed unused imports/state)
- Deleted: `frontend/landing/frontend/pages/PublicEntryPage.tsx` and `.fixed_play`
- Modified: `package.json` (added @typescript/typescript-linux-x64)
- Modified: `scripts/audit-daily-quotes.mjs` (fixed TypeScript import)
- Modified: `scripts/test-chess-corner-selector.mjs` (switched to esbuild)
- Modified: `vite.config.ts` (fixed __dirname)
- Untracked: `docs/backend-preparation/`, `worker/`, `wrangler.toml`, `tests/landing-page.test.ts`, `package-lock.json`

---

## 2. Existing Authentication Implementation

### Worker Backend (`worker/`)

| Component | File | Status | Notes |
|-----------|------|--------|-------|
| **Entry Point** | `worker/index.ts` | **STUB** | All auth endpoints return 501 NOT_IMPLEMENTED |
| **Database Types** | `worker/types/database.ts` | **IMPLEMENTED** | Complete TypeScript types for D1 schema |
| **Database Schema** | `worker/migrations/0001_initial_schema.sql` | **IMPLEMENTED** | 5 tables with indexes, FKs, triggers |
| **Firebase Adapter** | `worker/lib/adapters/firebase.ts` | **IMPLEMENTED** | Full Firebase Auth REST API wrapper |
| **Turnstile Adapter** | `worker/lib/adapters/turnstile.ts` | **IMPLEMENTED** | Server-side verification with actions |
| **Account Repository** | `worker/lib/repositories/account.ts` | **IMPLEMENTED** | Full D1 CRUD for all tables |
| **Session Service** | `worker/lib/services/session.ts` | **IMPLEMENTED** | AES-256-GCM, rotation, revocation |
| **Auth Service** | `worker/lib/services/auth.ts` | **IMPLEMENTED** | Register, login, session, logout, reset flows |
| **Rate Limiter** | `worker/lib/middleware/rateLimit.ts` | **IMPLEMENTED** | IP + identifier limits per endpoint |
| **Security Middleware** | `worker/lib/middleware/security.ts` | **IMPLEMENTED** | CSRF, Origin, security headers, cookies |
| **Crypto Utils** | `worker/lib/utils/crypto.ts` | **IMPLEMENTED** | SHA-256, AES-GCM, token generation |
| **Constants** | `worker/lib/utils/constants.ts` | **IMPLEMENTED** | Endpoints, configs, enums |

### Route Handlers (`worker/routes/auth.ts`)
- **NOT PRESENT** - Was deleted or never created. The `index.ts` has inline stub handlers.

---

## 3. Existing Database Implementation

### Schema: `worker/migrations/0001_initial_schema.sql`

| Table | Columns | Constraints | Purpose |
|-------|---------|-------------|---------|
| `cmx_accounts` | 10 columns | PK user_id, UNIQUE cmx_player_id, username, email | Core account |
| `cmx_account_identities` | 4 columns | PK identity_id, FK user_id, UNIQUE(provider, provider_uid) | Provider mappings |
| `cmx_account_sessions` | 15 columns | PK session_id, FK user_id, encrypted tokens | Session management |
| `cmx_auth_operations` | 8 columns | PK operation_id, FK user_id (nullable), idempotency | Idempotency tracking |
| `cmx_auth_events` | 7 columns | PK event_id, FK user_id (nullable) | Audit log |

**Indexes:** 15 indexes on email, username, player_id, user_id, token_hash, timestamps
**Triggers:** 3 triggers for updated_at / last_seen_at

**Database:** Cloudflare D1 (SQLite) - **NOT** Neon PostgreSQL

---

## 4. Existing Frontend Integration

### Public Routes (AppRoutes.tsx)
| Route | Component | Auth Required |
|-------|-----------|---------------|
| `/` | LandingPage | No |
| `/sign-in` | PublicAuthPage | No |
| `/register` | PublicAuthPage | No |
| `/auth` | PublicAuthPage | No |
| `/home/*` | AppLayout (all app routes) | **Yes (prototype)** |

### PublicAuthPage (`frontend/landing/frontend/pages/PublicAuthPage.tsx`)
- **Modes:** login, register, forgot, confirm
- **Fields:** identifier (email/username/CMX-ID), password, confirmPassword, email (forgot)
- **Validation:** Client-side with error display
- **Turnstile:** Placeholder only (`<div class="cxp-turnstile-placeholder">`)
- **Google Auth:** Disabled button with note "will be connected in next backend phase"
- **Mode Switching:** Links in footer (Create account / Back to Sign In)
- **Messages:** Shows "Frontend preview. No authentication provider..." disclaimer
- **Submission:** Simulated 1.5s delay, no actual API calls

### LandingPage (`frontend/landing/frontend/pages/LandingPage.tsx`)
- Hero with "Get Started" → `/register`, "Sign In" → `/sign-in`
- Feature cards linking to `/play`, `/puzzles`, `/learn`, `/watch`, `/maitronx`, `/profile`
- Footer with Privacy, Terms, Legal Center links

---

## 5. Existing Tests and Results

### Test Files
- `tests/landing-page.test.ts` - 7 landing page tests + 4 auth page tests + 1 routing test = **12 tests**
- `tests/` - Other test files (chess-engine, etc.)

### Last Test Run (bun test)
```
59 pass, 0 fail, 269 expect() calls
Ran 59 tests across 9 files. [103ms]
```
**Note:** The landing-page.test.ts was recently rewritten to match PublicAuthPage (was importing deleted AuthEntryNoticePage)

---

## 6. Previous Firebase/D1 Decisions

### From Code Evidence
1. **Firebase Auth** - Used as primary authentication provider via REST API
   - createAccount, signInWithPassword, sendEmailVerification, sendPasswordResetEmail, confirmPasswordReset, verifyEmail
   - Admin SDK operations (deleteAccount, revokeRefreshTokens, getUserByUid, setCustomClaims) are **NOT IMPLEMENTED** (throw errors)

2. **Cloudflare D1** - Used as primary database (SQLite)
   - Schema designed for D1 (PRAGMA foreign_keys, TEXT timestamps)
   - Uses D1 batch operations for atomic session rotation

3. **Cloudflare Turnstile** - Used for bot protection
   - Four distinct actions: cmx_register, cmx_login, cmx_verify_resend, cmx_password_reset
   - Server-side verification with idempotency keys

4. **Session Security** - AES-256-GCM encryption
   - Session tokens hashed with SHA-256 before storage
   - Firebase ID/refresh tokens encrypted at rest
   - Key versioning for rotation
   - CSRF tokens per session
   - 7-day idle / 30-day absolute expiry
   - 24-hour rotation interval

5. **Rate Limiting** - Per-endpoint IP + identifier limits
   - Register: 5/hr/IP, 3/hr/email
   - Login: 10/15min/IP, 5/15min/identifier
   - Verify resend: 5/hr/IP, 3/hr/account
   - Password reset: 5/hr/IP, 3/hr/email
   - Password reset confirm: 5/hr/IP

---

## 7. Existing Supabase References

**NONE FOUND** in current codebase. The `docs/backend-preparation/` directory may contain historical references but no active Supabase integration exists in the worker or frontend code.

---

## 8. Work That Can Be Preserved

| Component | Preservation Value | Changes Needed |
|-----------|-------------------|----------------|
| Database Schema Design | **HIGH** - Logical structure is sound | Migrate from SQLite to PostgreSQL syntax |
| TypeScript Types | **HIGH** | Update for Neon/pg types |
| Account Repository Pattern | **HIGH** | Rewrite for Neon (pg/Node postgres) |
| Session Service Logic | **HIGH** | Keep encryption/rotation logic, adapt to Better Auth sessions |
| Turnstile Adapter | **HIGH** | **KEEP AS-IS** - Cloudflare Turnstile unchanged |
| Rate Limiter Logic | **HIGH** | Adapt to Neon (needs rate_limit table) |
| Security Middleware | **HIGH** | Keep CSRF/Origin/headers, adapt cookie handling |
| Crypto Utilities | **HIGH** | **KEEP AS-IS** - Platform independent |
| Frontend PublicAuthPage | **HIGH** | Connect to real API endpoints, remove preview disclaimers |
| Frontend LandingPage | **HIGH** | **KEEP AS-IS** - Already production-ready |
| AppRoutes | **HIGH** | **KEEP AS-IS** - Routing structure correct |
| Test Structure | **MEDIUM** | Rewrite for new architecture |

---

## 9. Work That Must Be Replaced

| Component | Replacement Required |
|-----------|---------------------|
| **Firebase Adapter** | → Neon Managed Better Auth SDK |
| **D1 Database Binding** | → Neon PostgreSQL via Hyperdrive / @neondatabase/serverless |
| **D1 SQL Syntax** | → PostgreSQL syntax (SERIAL/UUID, TIMESTAMPTZ, etc.) |
| **Firebase Auth Operations** | → Better Auth API (signUp, signIn, sendVerificationEmail, etc.) |
| **Session Management** | → Better Auth session handling + CMX extensions |
| **Email Verification** | → Better Auth + qualified transactional email provider |
| **Password Reset** | → Better Auth + qualified transactional email provider |
| **Auth Service** | → Rewrite using Better Auth client/server APIs |
| **Worker Entry Point** | → Rewrite to use Better Auth + Neon |
| **Wrangler Config** | → Remove D1, add Hyperdrive binding for Neon |
| **Rate Limit Table** | → Create in Neon (not D1) |

---

## 10. Missing Requirements (Gap Analysis)

| Requirement | Current State | Gap |
|-------------|---------------|-----|
| **Neon PostgreSQL** | ❌ Not configured | Need Neon project, connection string, Hyperdrive |
| **Neon Managed Better Auth** | ❌ Not integrated | Need Better Auth SDK, configuration |
| **Transactional Email Provider** | ❌ Not selected | Need provider qualification (Resend, Brevo, etc.) |
| **Cloudflare R2** | ❌ Not implemented | Need bucket, upload/download Workers |
| **CMX Player ID Generation** | ⚠️ In AuthService | Move to Better Auth hook or CMX service |
| **Username Resolution (email/username/playerID)** | ⚠️ In AuthService | Implement via Better Auth + CMX lookup |
| **Account Status Enforcement** | ⚠️ In AuthService | Add to Better Auth session validation |
| **Verified Badge (admin-controlled)** | ⚠️ In schema | Add to CMX profile, not auth |
| **Session Revocation on Password Reset** | ⚠️ Partial | Implement via Better Auth revokeSessions |
| **Production Deployment** | ❌ Not configured | Need Vercel/Cloudflare env vars, owner approval |
| **End-to-End Tests** | ❌ Not implemented | Need test infrastructure |
| **Backup/Recovery Strategy** | ❌ Not documented | Neon branch/restore, R2 versioning |

---

## 11. Risks and Blockers

### Critical Blockers (Require Owner Action)
| Blocker | Description | Owner Action Required |
|---------|-------------|----------------------|
| **Neon Account** | Need Neon PostgreSQL project (Free tier) | Create Neon account, provision project |
| **Better Auth Access** | Neon Managed Better Auth may require waitlist/approval | Verify availability, request access |
| **Transactional Email** | No provider selected/configured | Qualify and approve provider (Resend/Brevo/SMTP2GO) |
| **Custom Email Domain** | Better Auth needs verified domain for production emails | Configure DNS, verify domain ownership |
| **Cloudflare R2** | Need bucket creation and CORS config | Create R2 bucket, configure CORS |
| **Production Secrets** | No Firebase/Turnstile/Neon secrets in Vercel/Cloudflare | Owner must add secrets to Vercel/Cloudflare dashboard |
| **Production Deployment** | No approval to deploy to checkmaitrex.vercel.app | Explicit owner approval required |

### Technical Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| **Better Auth Feature Parity** | Managed Better Auth may not support all self-hosted features | Verify feature matrix before committing |
| **Session Model Mismatch** | Better Auth sessions ≠ CMX session extensions | Design CMX session layer on top of Better Auth |
| **Hyperdrive Connection Limits** | Free tier has connection limits | Use connection pooling, monitor usage |
| **Neon Free Tier Limits** | 0.5 GB storage, 100 hrs compute/month | Monitor, plan for scale |
| **Email Deliverability** | Free tier providers have limits | Qualify provider, warm up domain |
| **Migration Complexity** | D1 → Neon schema migration | Use pg_dump/pg_restore or manual migration |

---

## 12. Classification Summary

| Item | Classification | Evidence |
|------|---------------|----------|
| Worker Entry Point | **STUB** | All handlers return 501 |
| Firebase Adapter | **IMPLEMENTED** | Complete REST wrapper |
| Turnstile Adapter | **IMPLEMENTED** | Complete with actions |
| Account Repository | **IMPLEMENTED** | Full D1 CRUD |
| Session Service | **IMPLEMENTED** | AES-GCM, rotation |
| Auth Service | **IMPLEMENTED** | All flows coded |
| Rate Limiter | **IMPLEMENTED** | D1-based |
| Security Middleware | **IMPLEMENTED** | CSRF, Origin, headers |
| Database Schema | **IMPLEMENTED** | D1 SQLite |
| Frontend PublicAuthPage | **IMPLEMENTED** | UI complete, no backend |
| Frontend LandingPage | **VERIFIED** | Production-ready UI |
| Tests | **VERIFIED** | 59 passing |
| Neon PostgreSQL | **NOT STARTED** | No config, no code |
| Better Auth | **NOT STARTED** | No integration |
| R2 Storage | **NOT STARTED** | No config, no code |
| Transactional Email | **BLOCKED** | No provider selected |
| Production Deploy | **BLOCKED** | Owner approval needed |

---

## 13. Next Steps (Phase 1: New Provider Architecture)

1. **Verify Neon Managed Better Auth availability and features**
2. **Create Neon project and obtain connection string**
3. **Configure Cloudflare Hyperdrive for Neon connection**
4. **Qualify transactional email provider (Resend/Brevo/SMTP2GO)**
5. **Create Cloudflare R2 bucket for profile images**
6. **Design PostgreSQL schema migration from D1 SQLite**
7. **Plan Better Auth + CMX integration architecture**
8. **Create implementation branch: `feat/cmx-login-backend-neon`**

---

**Audit Complete.** This baseline represents the actual state of the repository as of 2026-12-30. All implementation work must reference this audit to avoid duplicating existing work or overwriting valid components.