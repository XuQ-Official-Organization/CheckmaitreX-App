# CMX Login Implementation Plan

**Date:** 2026-12-30  
**Branch:** `feat/cmx-login-backend-neon` (to be created)  
**Base:** `main` (current HEAD)

---

## 1. Implementation Phases

### Phase 0: Prerequisites & Approvals (Week 0)
- [ ] Owner approves Neon project creation
- [ ] Owner approves Cloudflare Hyperdrive setup
- [ ] Owner approves R2 bucket creation
- [ ] Owner selects transactional email provider (Resend/Brevo/SMTP2GO)
- [ ] Owner provides/verifies custom email domain
- [ ] Verify Neon Managed Better Auth availability
- [ ] Create implementation branch `feat/cmx-login-backend-neon`

### Phase 1: Infrastructure Setup (Week 1)
- [ ] Create Neon PostgreSQL project (Free tier)
- [ ] Configure Cloudflare Hyperdrive binding to Neon
- [ ] Create Cloudflare R2 bucket for uploads
- [ ] Configure transactional email provider (API keys)
- [ ] Set up Better Auth on Neon (managed or self-hosted)
- [ ] Configure DNS for custom email domain
- [ ] Add secrets to Cloudflare Workers (via dashboard)

### Phase 2: Database Schema (Week 1-2)
- [ ] Run Better Auth schema migrations (auto-managed)
- [ ] Create CMX application tables (PostgreSQL syntax)
- [ ] Create rate_limit table
- [ ] Create indexes, foreign keys, constraints
- [ ] Set up triggers for updated_at
- [ ] Verify schema with test connection

### Phase 3: Worker Core Services (Week 2-3)
- [ ] Neon client (`worker/lib/neon.ts`) - Hyperdrive or @neondatabase/serverless
- [ ] Better Auth client (`worker/lib/better-auth.ts`) - Server-side SDK
- [ ] Turnstile adapter - **KEEP EXISTING** (no changes)
- [ ] Crypto utilities - **KEEP EXISTING** (no changes)
- [ ] Constants/enums - **ADAPT** for new architecture

### Phase 4: Repository Layer (Week 2-3)
- [ ] CMX Account Repository (`worker/lib/repositories/cmx-account.ts`)
- [ ] CMX Session Extensions Repository (`worker/lib/repositories/cmx-session.ts`)
- [ ] Auth Operations Repository (`worker/lib/repositories/auth-operations.ts`)
- [ ] Auth Events Repository (`worker/lib/repositories/auth-events.ts`)
- [ ] Rate Limit Repository (`worker/lib/repositories/rate-limit.ts`)

### Phase 5: Service Layer (Week 3)
- [ ] Auth Service (`worker/lib/services/auth-service.ts`) - Orchestrates Better Auth + CMX
- [ ] Session Service (`worker/lib/services/session-service.ts`) - CMX session extensions
- [ ] Email Service (`worker/lib/services/email-service.ts`) - Transactional emails

### Phase 6: Middleware (Week 3)
- [ ] Rate Limiter (`worker/lib/middleware/rate-limit.ts`) - Neon-backed
- [ ] Security Middleware (`worker/lib/middleware/security.ts`) - Adapt cookies

### Phase 7: Route Handlers (Week 3-4)
- [ ] `POST /api/v1/auth/register`
- [ ] `POST /api/v1/auth/login`
- [ ] `GET /api/v1/auth/session`
- [ ] `POST /api/v1/auth/session/refresh`
- [ ] `POST /api/v1/auth/logout`
- [ ] `POST /api/v1/auth/logout-all`
- [ ] `POST /api/v1/auth/email/verification/resend`
- [ ] `POST /api/v1/auth/email/verification/confirm`
- [ ] `POST /api/v1/auth/password/reset/request`
- [ ] `POST /api/v1/auth/password/reset/confirm`

### Phase 8: Worker Entry Point (Week 4)
- [ ] Update `worker/index.ts` with new routing
- [ ] Remove Firebase/D1 dependencies
- [ ] Add Hyperdrive/Better Auth bindings
- [ ] Health check endpoint

### Phase 9: Frontend Integration (Week 4)
- [ ] Remove preview disclaimers from PublicAuthPage
- [ ] Connect form submissions to real API endpoints
- [ ] Integrate Turnstile widget (replace placeholder)
- [ ] Add loading/error states
- [ ] Handle API response codes
- [ ] Store session cookie (HttpOnly via Worker response)
- [ ] Redirect to `/home` on success
- [ ] Handle account status responses

### Phase 10: Testing & Verification (Week 4-5)
- [ ] Unit tests for all services
- [ ] Integration tests (Neon, Better Auth, Turnstile, Email)
- [ ] End-to-end tests (full user journeys)
- [ ] Security tests (rate limits, CSRF, enumeration)
- [ ] Load tests (free tier limits)

### Phase 11: Documentation & Review (Week 5)
- [ ] Update all architecture documents
- [ ] Update API contracts
- [ ] Update provider registry
- [ ] Create ADR for architecture change
- [ ] Security threat model
- [ ] Final technical review report

---

## 2. Detailed Task Breakdown

### 2.1 Neon Client (`worker/lib/neon.ts`)

```typescript
// NEW FILE - Replace D1 binding
import { neon, Pool } from '@neondatabase/serverless';

export interface NeonEnv {
  HYPERDRIVE: { connectionString: string };
  // Or direct: NEON_DATABASE_URL: string
}

export function createNeonClient(env: NeonEnv) {
  // Use Hyperdrive for connection pooling
  return neon(env.HYPERDRIVE.connectionString);
}

// For transactions
export function createNeonPool(env: NeonEnv) {
  return new Pool({ connectionString: env.HYPERDRIVE.connectionString });
}
```

**Dependencies:** `@neondatabase/serverless` (add to package.json)

### 2.2 Better Auth Client (`worker/lib/better-auth.ts`)

```typescript
// NEW FILE - Replace Firebase Adapter
import { createAuthClient } from 'better-auth/client';

export interface BetterAuthEnv {
  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
}

export function createBetterAuthClient(env: BetterAuthEnv) {
  return createAuthClient({
    baseURL: env.BETTER_AUTH_URL,
    headers: {
      'Authorization': `Bearer ${env.BETTER_AUTH_SECRET}`,
    },
  });
}

// Type-safe wrapper for CMX needs
export interface CMXBetterAuthClient {
  signUp: {
    email: (data: {
      email: string;
      password: string;
      name: string; // username
      cmxPlayerId: string;
      countryCode: string;
    }) => Promise<{ data: { user: any; session: any } | null; error: any }>;
  };
  signIn: {
    email: (data: { email: string; password: string }) => Promise<{ data: { user: any; session: any } | null; error: any }>;
  };
  getSession: () => Promise<{ data: any | null; error: any }>;
  sendVerificationEmail: (data: { email: string }) => Promise<{ error: any }>;
  forgetPassword: (data: { email: string }) => Promise<{ error: any }>;
  resetPassword: (data: { token: string; password: string }) => Promise<{ error: any }>;
  revokeSessions: (userId: string) => Promise<{ error: any }>;
  revokeSession: (sessionToken: string) => Promise<{ error: any }>;
}
```

**Dependencies:** `better-auth` (add to package.json)

### 2.3 CMX Account Repository (`worker/lib/repositories/cmx-account.ts`)

```typescript
// REPLACE D1 AccountRepository
// PostgreSQL syntax, neon client

export class CMXAccountRepository {
  constructor(private sql: any) {} // neon client

  async createAccount(account: CMXAccount): Promise<void> {
    await this.sql`
      INSERT INTO cmx_accounts (
        user_id, cmx_player_id, username, chess_title, email,
        account_status, verified_badge, country_code
      ) VALUES (
        ${account.user_id}, ${account.cmx_player_id}, ${account.username},
        ${account.chess_title}, ${account.email}, ${account.account_status},
        ${account.verified_badge}, ${account.country_code}
      )
    `;
  }

  async getAccountById(userId: string): Promise<CMXAccount | null> {
    const result = await this.sql`
      SELECT * FROM cmx_accounts WHERE user_id = ${userId}
    `;
    return result[0] || null;
  }

  async getAccountByEmail(email: string): Promise<CMXAccount | null> {
    const result = await this.sql`
      SELECT * FROM cmx_accounts WHERE email = ${email.toLowerCase()}
    `;
    return result[0] || null;
  }

  async getAccountByUsername(username: string): Promise<CMXAccount | null> {
    const result = await this.sql`
      SELECT * FROM cmx_accounts WHERE username = ${username}
    `;
    return result[0] || null;
  }

  async getAccountByPlayerId(playerId: string): Promise<CMXAccount | null> {
    const result = await this.sql`
      SELECT * FROM cmx_accounts WHERE cmx_player_id = ${playerId}
    `;
    return result[0] || null;
  }

  async checkUsernameExists(username: string): Promise<boolean> {
    const result = await this.sql`
      SELECT 1 FROM cmx_accounts WHERE username = ${username}
    `;
    return result.length > 0;
  }

  async checkEmailExists(email: string): Promise<boolean> {
    const result = await this.sql`
      SELECT 1 FROM cmx_accounts WHERE email = ${email.toLowerCase()}
    `;
    return result.length > 0;
  }

  async checkPlayerIdExists(playerId: string): Promise<boolean> {
    const result = await this.sql`
      SELECT 1 FROM cmx_accounts WHERE cmx_player_id = ${playerId}
    `;
    return result.length > 0;
  }
}
```

### 2.4 Auth Service (`worker/lib/services/auth-service.ts`)

```typescript
// REPLACE Firebase-based AuthService
// Uses Better Auth client + CMX repositories

export class AuthService {
  constructor(
    private betterAuth: CMXBetterAuthClient,
    private cmxAccounts: CMXAccountRepository,
    private cmxSessions: CMXSessionRepository,
    private authOps: AuthOperationsRepository,
    private authEvents: AuthEventsRepository,
    private turnstile: TurnstileAdapter,
    private emailService: EmailService,
    private config: AuthConfig
  ) {}

  async register(input: RegistrationInput): Promise<AuthResult> {
    // 1. Check idempotency
    // 2. Verify Turnstile (cmx_register)
    // 3. Validate input
    // 4. Check rate limits
    // 5. Check duplicates (email, username, playerID)
    // 6. Create Better Auth account
    // 7. Create CMX account (playerID, username, status=pending_verification)
    // 8. Link CMX account to Better Auth user
    // 9. Send verification email
    // 10. Return session tokens
  }

  async login(input: LoginInput): Promise<AuthResult> {
    // 1. Verify Turnstile (cmx_login)
    // 2. Resolve identifier → email
    // 3. Check rate limits
    // 4. Better Auth signIn.email
    // 5. Get CMX account
    // 6. Check account_status === 'active'
    // 7. Create CMX session extensions (CSRF, device)
    // 8. Return session tokens
  }

  async getSession(sessionToken: string): Promise<SessionResult> {
    // 1. Validate session via Better Auth
    // 2. Get CMX session extensions
    // 3. Return account info
  }

  async logout(sessionToken: string): Promise<{ success: boolean }> {
    // 1. Better Auth revokeSession
    // 2. CMX revoke session extensions
  }

  async logoutAll(userId: string): Promise<{ success: boolean; count: number }> {
    // 1. Better Auth revokeSessions
    // 2. CMX revoke all session extensions
  }

  async refreshSession(sessionToken: string): Promise<SessionResult> {
    // 1. Better Auth refresh (if using refresh tokens)
    // 2. CMX rotate session extensions
  }

  async resendVerification(email: string, turnstileToken: string): Promise<AuthResult> {
    // 1. Verify Turnstile (cmx_verify_resend)
    // 2. Find account
    // 3. Better Auth sendVerificationEmail
  }

  async confirmVerification(token: string): Promise<AuthResult> {
    // 1. Better Auth verify email (if supported) or custom logic
    // 2. Update CMX account_status to 'active'
  }

  async requestPasswordReset(email: string, turnstileToken: string): Promise<AuthResult> {
    // 1. Verify Turnstile (cmx_password_reset)
    // 2. Better Auth forgetPassword (always returns success for security)
  }

  async confirmPasswordReset(token: string, newPassword: string): Promise<AuthResult> {
    // 1. Better Auth resetPassword
    // 2. Better Auth revokeSessions for user
    // 3. CMX revoke all session extensions
  }
}
```

---

## 3. Database Migrations

### Migration 001: Better Auth Schema (Auto-generated)
```sql
-- Better Auth manages its own schema
-- Run via: npx better-auth migrate
-- Creates: user, session, account, verification_token tables
```

### Migration 002: CMX Application Schema
```sql
-- CMX Application Tables (PostgreSQL)

-- 1. cmx_accounts
CREATE TABLE cmx_accounts (
    user_id UUID PRIMARY KEY NOT NULL,
    cmx_player_id VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    chess_title VARCHAR(50),
    email VARCHAR(254) UNIQUE NOT NULL,
    account_status VARCHAR(30) NOT NULL DEFAULT 'pending_verification',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_badge BOOLEAN NOT NULL DEFAULT FALSE,
    country_code CHAR(2)
);

-- 2. cmx_account_identities
CREATE TABLE cmx_account_identities (
    identity_id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES cmx_accounts(user_id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,  -- 'better-auth', 'google', etc.
    provider_uid VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(provider, provider_uid)
);

-- 3. cmx_account_sessions_ext (CMX session extensions)
CREATE TABLE cmx_account_sessions_ext (
    session_id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES cmx_accounts(user_id) ON DELETE CASCADE,
    better_auth_session_token_hash VARCHAR(64) NOT NULL, -- SHA-256 of Better Auth session token
    csrf_token_hash VARCHAR(64) NOT NULL,
    encryption_key_version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    idle_expires_at TIMESTAMPTZ NOT NULL,
    absolute_expires_at TIMESTAMPTZ NOT NULL,
    rotated_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    revocation_reason VARCHAR(50),
    device_label VARCHAR(255)
);

-- 4. cmx_auth_operations (Idempotency)
CREATE TABLE cmx_auth_operations (
    operation_id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES cmx_accounts(user_id) ON DELETE SET NULL,
    operation_type VARCHAR(30) NOT NULL,
    idempotency_key_hash VARCHAR(64) NOT NULL,
    request_fingerprint VARCHAR(255) NOT NULL,
    operation_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    result_reference VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- 5. cmx_auth_events (Audit)
CREATE TABLE cmx_auth_events (
    event_id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES cmx_accounts(user_id) ON DELETE SET NULL,
    event_type VARCHAR(30) NOT NULL,
    outcome VARCHAR(20) NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    request_id UUID NOT NULL DEFAULT gen_random_uuid(),
    ip_prefix_hash VARCHAR(64) NOT NULL,
    metadata_json JSONB
);

-- 6. rate_limit (Rate limiting)
CREATE TABLE rate_limit (
    key VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (key, created_at)
);

-- Indexes
CREATE INDEX idx_cmx_accounts_email ON cmx_accounts(email);
CREATE INDEX idx_cmx_accounts_username ON cmx_accounts(username);
CREATE INDEX idx_cmx_accounts_player_id ON cmx_accounts(cmx_player_id);
CREATE INDEX idx_cmx_account_identities_user_id ON cmx_account_identities(user_id);
CREATE INDEX idx_cmx_account_identities_provider_uid ON cmx_account_identities(provider, provider_uid);
CREATE INDEX idx_cmx_sessions_ext_user_id ON cmx_account_sessions_ext(user_id);
CREATE INDEX idx_cmx_sessions_ext_token_hash ON cmx_account_sessions_ext(better_auth_session_token_hash);
CREATE INDEX idx_cmx_sessions_ext_idle_expires ON cmx_account_sessions_ext(idle_expires_at);
CREATE INDEX idx_cmx_sessions_ext_absolute_expires ON cmx_account_sessions_ext(absolute_expires_at);
CREATE INDEX idx_cmx_auth_ops_user_id ON cmx_auth_operations(user_id);
CREATE INDEX idx_cmx_auth_ops_idempotency ON cmx_auth_operations(idempotency_key_hash);
CREATE INDEX idx_cmx_auth_ops_status ON cmx_auth_operations(operation_status);
CREATE INDEX idx_cmx_auth_events_user_id ON cmx_auth_events(user_id);
CREATE INDEX idx_cmx_auth_events_type ON cmx_auth_events(event_type);
CREATE INDEX idx_cmx_auth_events_occurred ON cmx_auth_events(occurred_at);
CREATE INDEX idx_rate_limit_key_created ON rate_limit(key, created_at);

-- Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cmx_accounts_updated_at
    BEFORE UPDATE ON cmx_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cmx_auth_operations_updated_at
    BEFORE UPDATE ON cmx_auth_operations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION update_last_seen()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_seen_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cmx_sessions_last_seen
    BEFORE UPDATE ON cmx_account_sessions_ext
    FOR EACH ROW EXECUTE FUNCTION update_last_seen();
```

---

## 4. Wrangler Configuration

```toml
# wrangler.toml
name = "checkmaitrex-auth"
main = "worker/index.ts"
compatibility_date = "2024-12-01"
compatibility_flags = ["nodejs_compat"]

[vars]
ENVIRONMENT = "development"
BETTER_AUTH_URL = "https://your-project.neon.tech/auth"
BETTER_AUTH_SECRET = "your-secret"  # Add via dashboard

[[hyperdrive]]
binding = "HYPERDRIVE"
id = "your-hyperdrive-id"

[[r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "checkmaitrex-uploads"

[assets]
directory = "dist"
not_found_handling = "single-page-application"
```

**Secrets to add via Cloudflare Dashboard:**
- `BETTER_AUTH_SECRET`
- `TURNSTILE_SECRET_KEY`
- `EMAIL_PROVIDER_API_KEY` (Resend/Brevo/SMTP2GO)

---

## 5. Package.json Dependencies

```json
{
  "dependencies": {
    "@neondatabase/serverless": "^0.9.0",
    "better-auth": "^1.0.0",
    "chess.js": "^1.4.0",
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.1.1",
    "three": "^0.180.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.0",
    "@types/node": "^26.6.12",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/three": "^0.180.0",
    "@vitejs/plugin-react": "^4.3.4",
    "axe-core": "^4.14.1",
    "tailwindcss": "^4.1.0",
    "typescript": "^7.1.2",
    "vite": "^6.0.5"
  }
}
```

---

## 6. Frontend Integration Changes

### PublicAuthPage.tsx - Key Changes

```typescript
// 1. Remove preview disclaimers
// 2. Add Turnstile widget integration
// 3. Connect to real API

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  clearErrors();
  setSubmitting(true);
  setMessage('');

  // Get Turnstile token
  const turnstileToken = await getTurnstileToken();
  if (!turnstileToken) {
    setErrors({ turnstile: 'Security verification required' });
    setSubmitting(false);
    return;
  }

  const idempotencyKey = crypto.randomUUID();
  const requestFingerprint = generateFingerprint();

  let endpoint = '';
  let body: any = { turnstileToken, idempotencyKey, requestFingerprint };

  if (mode === 'login') {
    endpoint = '/api/v1/auth/login';
    body = { ...body, identifier, password };
  } else if (mode === 'register') {
    endpoint = '/api/v1/auth/register';
    body = { ...body, email: identifier, username: identifier, password, countryCode: 'US' };
  } else if (mode === 'forgot') {
    endpoint = '/api/v1/auth/password/reset/request';
    body = { ...body, email };
  } else if (mode === 'confirm') {
    endpoint = '/api/v1/auth/password/reset/confirm';
    body = { ...body, identifier, password, actionCode: /* from URL */ };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (data.success) {
      // Session cookie set by Worker via Set-Cookie header
      if (mode === 'register') {
        // Show verification pending state
        setMode('verify-pending');
      } else {
        navigate('/home');
      }
    } else {
      setErrors(mapApiErrors(data));
    }
  } catch (error) {
    setErrors({ submit: 'Network error. Please try again.' });
  } finally {
    setSubmitting(false);
  }
};
```

---

## 7. Testing Strategy

### Unit Tests
- [ ] CMX Account Repository (CRUD operations)
- [ ] CMX Session Repository (create, validate, revoke, rotate)
- [ ] Auth Operations Repository (idempotency)
- [ ] Auth Events Repository (audit logging)
- [ ] Rate Limiter (IP + identifier limits)
- [ ] Security Middleware (CSRF, Origin, headers)
- [ ] Crypto Utilities (AES-GCM, SHA-256)
- [ ] Auth Service (all flows)
- [ ] Email Service (verification, reset)

### Integration Tests
- [ ] Neon connection and queries
- [ ] Better Auth client (signUp, signIn, session, reset)
- [ ] Turnstile verification (success, failure, wrong action)
- [ ] Email provider (verification, reset emails)
- [ ] Full registration flow
- [ ] Full login flow (email, username, playerID)
- [ ] Session validation and refresh
- [ ] Logout and logout-all
- [ ] Password reset flow
- [ ] Email verification flow

### End-to-End Tests (Playwright)
- [ ] Register → Verify Email → Login → Access /home
- [ ] Login with username → Access /home
- [ ] Login with playerID → Access /home
- [ ] Forgot Password → Reset → Login with new password
- [ ] Session expires → Refresh → Continue
- [ ] Logout → Session invalidated
- [ ] Logout All → All sessions invalidated
- [ ] Rate limit exceeded → 429 response
- [ ] Turnstile failure → Rejected
- [ ] Suspended account → Access denied
- [ ] Invalid credentials → Generic error

---

## 8. Timeline Summary

| Week | Focus | Deliverables |
|------|-------|--------------|
| 0 | Approvals & Setup | Branch created, infra provisioned |
| 1 | Database & Core | Neon, Hyperdrive, R2, Email, Better Auth, Schema |
| 2 | Repositories | CMX Account, Session, Ops, Events, Rate Limit |
| 3 | Services & Middleware | Auth, Session, Email, Rate Limit, Security |
| 4 | Routes & Frontend | 10 endpoints, PublicAuthPage integration |
| 5 | Testing & Docs | Unit, Integration, E2E, Documentation |

**Total: 5-6 weeks** (assuming approvals in Week 0)

---

## 9. Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Neon Managed Better Auth not available | Medium | High | Fallback: Self-host Better Auth on Neon |
| Email provider free tier insufficient | Low | Medium | Monitor usage, have backup provider |
| Hyperdrive connection issues | Low | High | Test thoroughly, fallback to direct @neondatabase/serverless |
| Better Auth feature gaps | Medium | Medium | Verify features before commit, document limitations |
| Migration complexity | Medium | High | No existing D1 production data to migrate |

---

## 10. Definition of Done

- [ ] All 10 API endpoints implemented and tested
- [ ] Neon PostgreSQL schema deployed
- [ ] Better Auth integrated and functional
- [ ] Turnstile verification working on all endpoints
- [ ] Transactional emails delivering (verification, reset)
- [ ] Frontend PublicAuthPage fully connected
- [ ] Session management (create, validate, refresh, revoke, revoke-all)
- [ ] Rate limiting enforced per endpoint
- [ ] Security headers, CSRF, Origin validation active
- [ ] All unit tests passing
- [ ] All integration tests passing
- [ ] All E2E tests passing
- [ ] Documentation updated (architecture, API, ADR)
- [ ] Security threat model completed
- [ ] Free tier capacity verified
- [ ] Owner approval for staging deployment

---

**Next Step:** Await owner approval on architecture and provider selections, then create implementation branch and begin Phase 1.