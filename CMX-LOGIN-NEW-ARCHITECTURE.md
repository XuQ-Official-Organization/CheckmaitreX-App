# CMX Login New Architecture

**Date:** 2026-12-30  
**Status:** PROPOSED - Requires owner review and approval before implementation

---

## 1. Architecture Overview

### Selected Provider Stack

| Layer | Provider | Purpose | Free Tier |
|-------|----------|---------|-----------|
| **Database** | Neon PostgreSQL | Primary relational database (CMX accounts, identities, sessions, audit) | 0.5 GB storage, 100 compute hrs/mo |
| **Authentication** | Neon Managed Better Auth | Email/password auth, sessions, email verification, password recovery | Included with Neon |
| **Edge Compute** | Cloudflare Workers | API endpoints, business logic, auth integration | 100K requests/day |
| **Connection Pooling** | Cloudflare Hyperdrive | Managed connection pooling for Neon from Workers | Included with Workers |
| **Bot Protection** | Cloudflare Turnstile | Challenge verification on auth endpoints | 1M free verifications/mo |
| **Object Storage** | Cloudflare R2 | Profile images, user uploads | 10 GB/mo, 1M Class A ops |
| **Transactional Email** | TBD (Resend/Brevo/SMTP2GO) | Verification emails, password reset emails | Varies by provider |

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      BROWSER (Frontend)                         │
│  LandingPage → PublicAuthPage (sign-in/register/forgot/confirm) │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE WORKERS                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ Auth Routes │  │ Rate Limit  │  │  Security   │              │
│  │ /register   │  │ IP + ID     │  │  CSRF/Origin│              │
│  │ /login      │  │ limits      │  │  headers    │              │
│  │ /session    │  │             │  │             │              │
│  │ /logout*    │  │             │  │             │              │
│  │ /verify*    │  │             │  │             │              │
│  │ /reset*     │  │             │  │             │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          ▼                                       │
│              ┌───────────────────────┐                           │
│              │  BETTER AUTH CLIENT   │                           │
│              │  (Server-side SDK)    │                           │
│              └───────────┬───────────┘                           │
│                          │                                       │
└──────────────────────────┼──────────────────────────────────────┘
                           │ HTTPS (via Hyperdrive)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NEON POSTGRESQL                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ Better Auth  │ │   CMX Tables │ │  Rate Limit  │            │
│  │ Tables       │ │ cmx_accounts │ │  Table       │            │
│  │ (users,      │ │ cmx_*_idents │ │              │            │
│  │  sessions,   │ │ cmx_sessions │ │              │            │
│  │  accounts)   │ │ cmx_*_ops    │ │              │            │
│  │              │ │ cmx_*_events │ │              │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
    ┌─────────────────┐       ┌─────────────────┐
    │ CLOUDFLARE R2   │       │ EMAIL PROVIDER  │
    │ Profile images  │       │ Verification    │
    │ User uploads    │       │ Password reset  │
    └─────────────────┘       └─────────────────┘
```

---

## 2. Neon PostgreSQL

### Configuration

```typescript
// Neon connection via Hyperdrive (recommended)
// Hyperdrive connection string format:
// postgres://user:password@hyperdrive-host:port/database

// Or direct via @neondatabase/serverless (for edge compatibility)
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.NEON_DATABASE_URL!);
```

### Free Tier Limits (Neon)
- **Storage:** 0.5 GB
- **Compute Hours:** 100 hours/month (auto-suspend after 5 min inactivity)
- **Projects:** 1 project free
- **Branches:** 10 branches
- **Point-in-time Restore:** 7 days
- **IP Allowlist:** Required for external connections

### Schema Strategy

**Two Schema Approach:**
1. **Better Auth Schema** - Managed by Better Auth (users, sessions, accounts, verification_tokens)
2. **CMX Application Schema** - Application-owned tables (cmx_accounts, cmx_account_identities, cmx_account_sessions_ext, cmx_auth_operations, cmx_auth_events)

**Table Separation:**
| Table | Owner | Purpose |
|-------|-------|---------|
| `user` | Better Auth | Core user record (email, password hash, email_verified) |
| `session` | Better Auth | Active sessions (token, expires_at, user_id) |
| `account` | Better Auth | OAuth accounts (provider, provider_account_id) |
| `verification_token` | Better Auth | Email verification, password reset tokens |
| `cmx_accounts` | CMX | Player ID, username, status, verified_badge, country |
| `cmx_account_identities` | CMX | Mapping: CMX user_id → Better Auth user_id + provider |
| `cmx_account_sessions_ext` | CMX | Extended session metadata (CSRF, device, rotation) |
| `cmx_auth_operations` | CMX | Idempotency tracking for auth flows |
| `cmx_auth_events` | CMX | Audit log (no credentials) |
| `rate_limit` | CMX | Rate limiting counters |

---

## 3. Neon Managed Better Auth

### Capabilities (Verified from Neon Docs)

| Feature | Supported | Notes |
|---------|-----------|-------|
| Email/Password Registration | ✅ | Via Better Auth core |
| Email/Password Login | ✅ | Via Better Auth core |
| Email Verification | ✅ | Token-based, configurable expiry |
| Password Reset | ✅ | Secure token flow |
| Session Management | ✅ | JWT or database sessions |
| Session Revocation | ✅ | Single and all-sessions |
| OAuth Providers | ✅ | Google, GitHub, etc. (configurable) |
| Custom Fields | ✅ | Via Better Auth plugins |
| Webhooks | ✅ | For external integrations |
| Rate Limiting | ⚠️ | Basic; CMX adds application-level |
| Custom Domain | ✅ | Requires verified domain |
| Multi-factor Auth | ⚠️ | Check current support |

### Integration Pattern

```typescript
// Server-side Better Auth client (Cloudflare Worker)
import { createAuthClient } from 'better-auth/client';

const authClient = createAuthClient({
  baseURL: 'https://your-neon-auth-domain.neon.tech',
  // or use the Neon-provided endpoint
});

// Registration
const { data, error } = await authClient.signUp.email({
  email: 'user@example.com',
  password: 'securePassword123',
  name: 'Username', // Better Auth uses 'name' field
  // Custom fields via plugin
  cmxPlayerId: 'CMX-ABC123',
  countryCode: 'US',
});

// Login
const { data, error } = await authClient.signIn.email({
  email: 'user@example.com',
  password: 'securePassword123',
});

// Session validation
const { data: session } = await authClient.getSession();

// Email verification request
await authClient.sendVerificationEmail({ email: 'user@example.com' });

// Password reset request
await authClient.forgetPassword({ email: 'user@example.com' });

// Password reset confirm
await authClient.resetPassword({
  token: 'reset-token-from-email',
  password: 'newSecurePassword123',
});
```

### CMX Identity Mapping

```
Better Auth User (user.id) ←→ CMX Account (cmx_accounts.user_id)
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
             cmx_account_identities (provider: 'better-auth', provider_uid: user.id)
                    │
                    ▼
            CMX Player ID (CMX-XXXXXX) - Application owned
            Username - Application owned, unique
            Account Status - Application controlled
            Verified Badge - Admin controlled
```

---

## 4. Cloudflare Workers Integration

### Worker Structure

```
worker/
├── index.ts              # Entry point, routing
├── lib/
│   ├── neon.ts           # Neon client (Hyperdrive or serverless)
│   ├── better-auth.ts    # Better Auth server client
│   ├── turnstile.ts      # Turnstile verification (EXISTING - KEEP)
│   ├── repositories/
│   │   ├── cmx-account.ts    # CMX account operations
│   │   ├── cmx-session.ts    # Extended session metadata
│   │   ├── auth-operations.ts # Idempotency
│   │   └── auth-events.ts    # Audit log
│   ├── services/
│   │   ├── auth-service.ts   # Orchestrates Better Auth + CMX
│   │   └── session-service.ts # CMX session extensions
│   ├── middleware/
│   │   ├── rate-limit.ts     # Rate limiting (Neon table)
│   │   └── security.ts       # CSRF, Origin, headers
│   └── utils/
│       ├── crypto.ts         # AES-GCM, SHA-256 (EXISTING - KEEP)
│       └── constants.ts      # Config, enums
├── migrations/
│   ├── 001_better_auth_schema.sql  # Better Auth tables (auto-managed)
│   └── 002_cmx_schema.sql          # CMX application tables
└── routes/
    └── auth.ts           # Auth endpoint handlers
```

### Hyperdrive Configuration

```toml
# wrangler.toml
name = "checkmaitrex-auth"
main = "worker/index.ts"
compatibility_date = "2024-12-01"
compatibility_flags = ["nodejs_compat"]

[vars]
ENVIRONMENT = "development"
BETTER_AUTH_URL = "https://your-project.neon.tech/auth"
BETTER_AUTH_SECRET = "your-better-auth-secret"

[[hyperdrive]]
binding = "HYPERDRIVE"
id = "your-hyperdrive-id"  # Created via Cloudflare dashboard
```

### Worker Code Pattern

```typescript
// worker/lib/neon.ts
import { neon } from '@neondatabase/serverless';

export function createNeonClient(env: Env) {
  // Use Hyperdrive binding for connection pooling
  return neon(env.HYPERDRIVE.connectionString);
}

// worker/lib/better-auth.ts
import { createAuthClient } from 'better-auth/client';

export function createBetterAuthClient(env: Env) {
  return createAuthClient({
    baseURL: env.BETTER_AUTH_URL,
    // Headers for server-to-server calls
    headers: {
      'Authorization': `Bearer ${env.BETTER_AUTH_SECRET}`,
    },
  });
}
```

---

## 5. Cloudflare Turnstile (EXISTING - PRESERVE)

### Current Implementation: `worker/lib/adapters/turnstile.ts`
- **Status:** COMPLETE, PRODUCTION-READY
- **Actions:** `cmx_register`, `cmx_login`, `cmx_verify_resend`, `cmx_password_reset`
- **Features:** Server-side Siteverify, idempotency keys, action validation, hostname validation
- **Action:** **KEEP AS-IS** - No changes needed

---

## 6. Cloudflare R2

### Configuration

```toml
# wrangler.toml
[[r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "checkmaitrex-uploads"
```

### Usage
- **Profile Images:** Upload via presigned URLs from Worker
- **User Content:** Chess diagrams, avatars, covers
- **Security:** Private by default, signed URLs for access
- **Validation:** Content-type, file size, ownership checks in Worker

---

## 7. Transactional Email Provider

### Provider Evaluation (Free Tier, No Card Required)

| Provider | Free Tier | Email Verification | Password Reset | Custom Domain | Notes |
|----------|-----------|-------------------|----------------|---------------|-------|
| **Resend** | 3,000/mo | ✅ | ✅ | ✅ | Developer-friendly, React Email |
| **Brevo** | 300/day | ✅ | ✅ | ✅ | Formerly Sendinblue |
| **SMTP2GO** | 1,000/mo | ✅ | ✅ | ✅ | Pure SMTP |
| **MailerSend** | 3,000/mo | ✅ | ✅ | ✅ | Good API |
| **Postmark** | 100/mo | ✅ | ✅ | ✅ | High deliverability, paid for scale |
| **Neon Shared SMTP** | Dev only | ⚠️ | ⚠️ | ❌ | Not for production |

### Recommendation: **Resend** or **Brevo**
- Both have generous free tiers
- Support custom domains
- Good APIs for programmatic sending
- No credit card required for free tier

### Integration Pattern

```typescript
// worker/lib/email.ts
export async function sendVerificationEmail(
  email: string,
  verificationUrl: string,
  env: Env
): Promise<void> {
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'CheckmaîtréX <noreply@checkmaitrex.com>',
      to: email,
      subject: 'Verify your CheckmaîtréX account',
      html: `<a href="${verificationUrl}">Verify your account</a>`,
    }),
  });
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
  env: Env
): Promise<void> {
  // Similar pattern
}
```

---

## 8. API Contracts (Adapted from Existing)

### Endpoints (Unchanged from Current Design)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Register new account |
| POST | `/api/v1/auth/login` | Login (email/username/playerID) |
| GET | `/api/v1/auth/session` | Validate current session |
| POST | `/api/v1/auth/session/refresh` | Rotate session tokens |
| POST | `/api/v1/auth/logout` | Revoke current session |
| POST | `/api/v1/auth/logout-all` | Revoke all user sessions |
| POST | `/api/v1/auth/email/verification/resend` | Resend verification email |
| POST | `/api/v1/auth/email/verification/confirm` | Confirm email via token |
| POST | `/api/v1/auth/password/reset/request` | Request password reset |
| POST | `/api/v1/auth/password/reset/confirm` | Confirm password reset |

### Request/Response Schemas

**Register Request:**
```json
{
  "email": "user@example.com",
  "username": "chessplayer1",
  "password": "SecurePass123",
  "countryCode": "US",
  "turnstileToken": "turnstile-challenge-token",
  "idempotencyKey": "client-generated-uuid",
  "requestFingerprint": "client-fingerprint"
}
```

**Register Response (Success):**
```json
{
  "success": true,
  "sessionToken": "cmx_session_token",
  "csrfToken": "cmx_csrf_token",
  "account": {
    "userId": "uuid",
    "cmxPlayerId": "CMX-ABC123",
    "username": "chessplayer1",
    "email": "user@example.com",
    "status": "pending_verification"
  }
}
```

**Login Request:**
```json
{
  "identifier": "user@example.com",  // email OR username OR CMX-XXXXXX
  "password": "SecurePass123",
  "turnstileToken": "turnstile-challenge-token",
  "idempotencyKey": "client-generated-uuid",
  "requestFingerprint": "client-fingerprint"
}
```

---

## 9. Security Architecture

### Threat Model & Controls

| Threat | Control | Implementation |
|--------|---------|----------------|
| Credential Stuffing | Turnstile + Rate Limiting | 5/hr register, 10/15min login per IP |
| Account Enumeration | Generic error messages | "Invalid credentials" for both user/not found |
| Session Hijacking | AES-256-GCM encryption, Secure cookies | `__Host-cmx_session`, HttpOnly, SameSite=Strict |
| CSRF | Double-submit cookie + header validation | `X-CSRF-Token` header + cookie |
| Token Replay | Idempotency keys on all mutations | SHA-256 hash stored with expiry |
| SQL Injection | Parameterized queries | Neon/pg prepared statements |
| XSS | CSP headers, input validation | Security middleware headers |
| PII Exposure | IP prefix hashing in audit logs | First 2 octets IPv4 / 64 bits IPv6 |

### Cookie Security

```typescript
// Session cookie: __Host-cmx_session
// - Secure: true
// - HttpOnly: true  
// - SameSite: Strict
// - Path: /
// - Max-Age: 30 days
// - Domain: (none - host-only)

// CSRF cookie: cmx_csrf
// - Secure: true
// - HttpOnly: true
// - SameSite: Strict
// - Path: /
// - Max-Age: 24 hours
```

---

## 10. Frontend Integration

### Current State: `frontend/landing/frontend/pages/PublicAuthPage.tsx`
- **UI:** Complete, production-ready design
- **Modes:** login, register, forgot, confirm
- **Validation:** Client-side with error display
- **Turnstile:** Placeholder only
- **Google Auth:** Disabled button
- **Disclaimer:** "Frontend preview. No authentication provider..."

### Required Changes

1. **Remove preview disclaimers**
2. **Connect form submission to real API endpoints**
3. **Integrate Turnstile widget** (replace placeholder)
4. **Handle API responses** (success, error codes, rate limits)
5. **Store session token** in memory + cookie (HttpOnly via Worker)
6. **Redirect to `/home`** on successful login/register
7. **Handle account status** (pending_verification, suspended, etc.)
8. **Add loading states** during API calls

### API Integration Pattern

```typescript
// frontend/shared/lib/api.ts
const API_BASE = '/api/v1';

export async function register(data: RegisterInput) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // For cookie
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function login(data: LoginInput) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}
```

---

## 11. Migration Strategy

### Phase 1: Infrastructure Setup (Week 1)
1. Create Neon project, get connection string
2. Create Cloudflare Hyperdrive binding to Neon
3. Create Cloudflare R2 bucket
4. Qualify and configure transactional email provider (Resend)
5. Configure Better Auth on Neon (if available) or self-host Better Auth on Neon

### Phase 2: Database Migration (Week 1-2)
1. Run Better Auth schema migration (auto-generated)
2. Create CMX application tables in Neon (PostgreSQL syntax)
3. Migrate any existing D1 data (if applicable)
4. Set up indexes, constraints, triggers

### Phase 3: Worker Implementation (Week 2-3)
1. Replace Firebase Adapter → Better Auth Client
2. Replace D1 Repository → Neon/pg Repository
3. Keep Turnstile Adapter (unchanged)
4. Adapt Session Service → Better Auth sessions + CMX extensions
5. Adapt Auth Service → Better Auth flows + CMX logic
5. Update Rate Limiter → Neon table
6. Keep Security Middleware (adapt cookie handling)

### Phase 4: Frontend Integration (Week 3)
1. Connect PublicAuthPage to real API
2. Integrate Turnstile widget
3. Remove preview disclaimers
4. Add error/loading states
5. Test all flows end-to-end

### Phase 5: Testing & Verification (Week 4)
1. Unit tests for all services
2. Integration tests (Neon, Better Auth, Turnstile, Email)
3. End-to-end tests (register → verify → login → session → logout)
4. Security testing (rate limits, CSRF, enumeration)
5. Load testing (free tier limits)

---

## 12. Free Tier Capacity Planning

| Resource | Free Limit | CMX Estimate | Headroom |
|----------|------------|--------------|----------|
| Neon Storage | 0.5 GB | ~50 MB (100K users) | 90% |
| Neon Compute | 100 hrs/mo | ~20 hrs/mo | 80% |
| Workers Requests | 100K/day | ~10K/day | 90% |
| Turnstile Verifications | 1M/mo | ~100K/mo | 90% |
| R2 Storage | 10 GB | ~1 GB | 90% |
| R2 Class A Ops | 1M/mo | ~100K/mo | 90% |
| Email (Resend) | 3,000/mo | ~1,000/mo | 67% |

**Verdict:** Free tiers are sufficient for launch and early growth. Monitoring required.

---

## 13. Open Questions & Decisions Needed

| Question | Status | Decision Required |
|----------|--------|-------------------|
| Neon Managed Better Auth availability | ❓ Unknown | Verify if GA or waitlist |
| Better Auth self-hosted on Neon vs Managed | ❓ Unknown | Choose based on features |
| Transactional email provider selection | ❓ Open | Owner to approve Resend/Brevo/SMTP2GO |
| Custom email domain | ❓ Not configured | Owner to provide/verify domain |
| Better Auth OAuth providers needed | ❓ Open | Google? GitHub? Chess.com? Lichess? |
| Session storage: JWT vs Database | ❓ Design | Database for revocation support |
| CMX Player ID generation location | ❓ Design | Better Auth hook or CMX service |

---

## 14. Approval Required

**Before implementation begins, owner must approve:**

1. ✅ Neon project creation (free tier)
2. ✅ Cloudflare Hyperdrive configuration
3. ✅ Cloudflare R2 bucket creation
3. ✅ Transactional email provider selection (Resend/Brevo/SMTP2GO)
4. ✅ Custom email domain for production emails
5. ✅ Better Auth configuration (managed vs self-hosted)
6. ✅ Implementation branch creation: `feat/cmx-login-backend-neon`
7. ❌ **NO production deployment** without explicit approval
8. ❌ **NO production secrets** without owner adding to Vercel/Cloudflare
9. ❌ **NO paid provider activation** without approval

---

**Document Status:** PROPOSED - Awaiting owner review and approval to proceed to implementation.