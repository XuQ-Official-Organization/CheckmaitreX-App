# CMX Login Security Threat Model

**Date:** 2026-12-30  
**Version:** 1.0  
**Status:** DRAFT - To be completed during implementation

---

## 1. System Overview

### Trust Boundaries

```
┌─────────────────────────────────────────────────────────────────┐
│                        INTERNET (Untrusted)                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Attacker      │  │  Legitimate     │  │  Bot/Scraper    │ │
│  │   (External)    │  │  User           │  │  (Automated)    │ │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘ │
└───────────┼────────────────────┼────────────────────┼───────────┘
            │ HTTPS              │ HTTPS              │ HTTPS
            ▼                    ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE EDGE (Trusted)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Turnstile  │  │  WAF/DDoS    │  │  Rate Limit  │         │
│  │  Verification│  │  Protection  │  │  (Edge)      │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼──────────────────┼──────────────────┼────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                  CLOUDFLARE WORKERS (Trusted)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Auth Routes │  │  Security    │  │  Rate Limit  │         │
│  │  (API)       │  │  Middleware  │  │  (App-level) │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼──────────────────┼──────────────────┼────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                  NEON POSTGRESQL (Trusted)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Better Auth  │  │  CMX Tables  │  │  Rate Limit  │         │
│  │  Tables      │  │  (App Data)  │  │  Table       │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICES (Semi-Trusted)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Email Provider│  │  Cloudflare  │  │  Cloudflare  │         │
│  │ (Resend/     │  │  R2          │  │  Turnstile   │         │
│  │  Brevo)      │  │              │  │  (API)       │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Summary

1. **Registration:** Browser → Turnstile → Worker → Better Auth (create user) → Neon (CMX account) → Email Provider (verification) → Browser
2. **Login:** Browser → Turnstile → Worker → Better Auth (verify credentials) → Neon (CMX account + session ext) → Browser (session cookie)
3. **Session Validation:** Browser (cookie) → Worker → Better Auth (validate) → Neon (CMX session ext) → Browser
4. **Password Reset:** Browser → Turnstile → Worker → Better Auth (generate token) → Email Provider (reset link) → Browser → Worker → Better Auth (reset) → Neon (revoke sessions)

---

## 2. Asset Inventory

| Asset | Classification | Location | Protection |
|-------|----------------|----------|------------|
| User Credentials (password hash) | **CRITICAL** | Better Auth (Neon) | bcrypt/scrypt (Better Auth managed) |
| Session Tokens | **CRITICAL** | Browser (cookie), Neon (hash) | AES-256-GCM (CMX ext), HttpOnly, Secure, SameSite=Strict |
| Refresh Tokens | **CRITICAL** | Better Auth (Neon) | Better Auth managed |
| Email Verification Tokens | **HIGH** | Better Auth (Neon) | Time-limited, single-use |
| Password Reset Tokens | **HIGH** | Better Auth (Neon) | Time-limited, single-use |
| Turnstile Secret Key | **HIGH** | Cloudflare Worker Secrets | Never in code, rotated periodically |
| Better Auth Secret | **CRITICAL** | Cloudflare Worker Secrets | Never in code, rotated periodically |
| Email Provider API Key | **HIGH** | Cloudflare Worker Secrets | Never in code |
| CMX Player IDs | **MEDIUM** | Neon (CMX tables) | Application-owned, not PII |
| Usernames | **MEDIUM** | Neon (CMX tables) | Public within app |
| Email Addresses | **PII** | Better Auth + Neon | Encrypted at rest (Neon), TLS in transit |
| IP Addresses | **PII** | Audit logs (hashed) | Prefix-hashed (first 2 octets/64 bits) |
| Audit Logs | **MEDIUM** | Neon (cmx_auth_events) | No credentials, metadata only |

---

## 3. Threat Analysis (STRIDE)

### Spoofing

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| S-1 | Attacker impersonates legitimate user via stolen session token | Medium | High | Short session expiry (7d idle/30d absolute), rotation (24h), Secure/HttpOnly/SameSite cookies, CSRF protection |
| S-2 | Attacker impersonates CMX backend to frontend | Low | High | TLS pinning, certificate transparency monitoring |
| S-3 | Attacker spoofs email provider to send fake verification | Low | Medium | DKIM/SPF/DMARC on custom domain, verify sender |
| S-4 | Attacker uses stolen Turnstile secret to bypass bot protection | Low | Medium | Secret rotation, monitoring for abuse |

### Tampering

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| T-1 | Attacker modifies session cookie to escalate privileges | Low | High | AES-256-GCM encryption with integrity (GCM tag), SHA-256 hash verification |
| T-2 | Attacker modifies request parameters (IDOR) | Medium | Medium | Server-side authorization checks, ownership validation |
| T-3 | Attacker tampers with email verification link | Low | Medium | Cryptographically signed tokens, expiry |
| T-4 | SQL injection via identifier parameter | Low | High | Parameterized queries (neon/pg), no string concatenation |
| T-5 | Attacker modifies rate limit counters | Low | Medium | Atomic DB operations, server-side only |

### Repudiation

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| R-1 | User denies performing sensitive action (password reset) | Low | Medium | Audit logs (cmx_auth_events) with IP prefix hash, request ID |
| R-2 | Admin denies granting/revoking verified badge | Low | Low | Audit logs with admin user ID, timestamp |
| R-3 | System cannot prove authentication occurred | Low | High | Immutable audit trail, request correlation IDs |

### Information Disclosure

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| I-1 | Account enumeration via error messages | High | Medium | **Generic errors**: "Invalid credentials" for both user not found and wrong password; "If account exists, email sent" for reset/verify |
| I-2 | Session token leaked via logs | Low | High | Never log session tokens, cookies, or auth headers; structured logging with redaction |
| I-3 | Email addresses exposed in API responses | Medium | Medium | Minimal data in responses; no bulk user listing endpoints |
| I-4 | Database credentials leaked | Low | Critical | Cloudflare Worker secrets, never in code, rotated |
| I-5 | PII in audit logs (full IP, email) | Medium | Medium | IP prefix hashing, no emails in metadata_json, request IDs only |
| I-6 | Timing attacks on identifier resolution | Low | Medium | Constant-time comparison, generic error timing |

### Denial of Service

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| D-1 | Credential stuffing / brute force login | High | High | Turnstile (cmx_login), rate limiting (10/15min/IP, 5/15min/identifier), exponential backoff |
| D-2 | Registration flood (fake accounts) | Medium | High | Turnstile (cmx_register), rate limiting (5/hr/IP, 3/hr/email), email verification required |
| D-3 | Password reset spam | Medium | Medium | Turnstile (cmx_password_reset), rate limiting (5/hr/IP, 3/hr/email), generic response |
| D-4 | Verification email resend abuse | Low | Medium | Turnstile (cmx_verify_resend), rate limiting (5/hr/IP, 3/hr/account) |
| D-5 | Database connection exhaustion | Low | High | Hyperdrive connection pooling, Neon auto-scaling, query timeouts |
| D-6 | Worker CPU exhaustion (crypto) | Low | Medium | Web Crypto API (native), operation timeouts |

### Elevation of Privilege

| ID | Threat | Likelihood | Impact | Mitigation |
|----|--------|------------|--------|------------|
| E-1 | Regular user gains admin privileges | Low | Critical | No admin endpoints in auth API; verified badge only via separate admin system |
| E-2 | Attacker accesses another user's sessions | Low | High | Session ownership validation, user_id in session, revocation by user_id |
| E-3 | Attacker bypasses account status checks | Low | High | Server-side status validation on every authenticated request |
| E-4 | Attacker uses OAuth account takeover | Low | High | Better Auth OAuth security, account linking verification |

---

## 4. Security Controls Matrix

| Control | Implementation | Verification |
|---------|---------------|--------------|
| **Authentication** | Better Auth (email/password), Turnstile challenge | Integration tests |
| **Authorization** | Server-side account status checks, session ownership | Unit tests |
| **Input Validation** | Zod schemas on all endpoints, parameterized queries | Unit tests |
| **Output Encoding** | JSON responses, CSP headers | Security headers test |
| **Session Management** | Better Auth sessions + CMX extensions, rotation, revocation | Integration tests |
| **CSRF Protection** | Double-submit cookie + header validation | Integration tests |
| **Rate Limiting** | Per-endpoint IP + identifier limits (Neon) | Load tests |
| **Bot Protection** | Turnstile server-side Siteverify with action validation | Integration tests |
| **Encryption in Transit** | TLS 1.3 (Cloudflare), HTTPS only | SSL Labs A+ |
| **Encryption at Rest** | Neon (managed), AES-256-GCM for CMX session extensions | Config review |
| **Secrets Management** | Cloudflare Worker Secrets, rotation policy | Audit |
| **Audit Logging** | cmx_auth_events (no PII, IP prefix hash) | Log review |
| **Security Headers** | CSP, HSTS, X-Frame-Options, etc. | Security headers test |
| **Dependency Scanning** | npm audit, Snyk/GitHub Dependabot | CI/CD pipeline |

---

## 5. Incident Response

### Detection
- Rate limit anomalies (429 spikes)
- Turnstile failure rates
- Authentication failure patterns
- Database error rates
- Email delivery failures

### Response Procedures

| Incident | Detection | Containment | Eradication | Recovery |
|----------|-----------|-------------|-------------|----------|
| Credential stuffing | 429 spikes, Turnstile failures | Increase rate limits, enable stricter Turnstile | Block attacking IPs, rotate secrets | Monitor, gradually restore limits |
| Session token leak | Unusual session activity, user reports | Revoke all sessions for affected users | Rotate encryption keys, investigate source | Re-issue sessions, notify users |
| Database breach | Neon alerts, unusual queries | Revoke Hyperdrive credentials, isolate | Rotate all secrets, assess data exposure | Restore from backup, notify authorities |
| Email provider compromise | Bounce spikes, spam reports | Disable API key, switch provider | Rotate API key, verify domain reputation | Resume with new key, monitor deliverability |

### Communication
- Internal: Security team, engineering lead
- External: Affected users (if PII exposed), regulators (if required)
- Timeline: 72 hours for breach notification (GDPR)

---

## 6. Compliance Considerations

| Regulation | Applicability | Controls |
|------------|---------------|----------|
| **GDPR** | If EU users | Data minimization, right to deletion (account delete), DPA with Neon/Cloudflare/Email provider, breach notification |
| **CCPA** | If CA users | Data access/deletion requests, no sale of data |
| **COPPA** | Not applicable (chess platform, 13+) | Age gate if needed |
| **SOC 2** | Future goal | Audit logging, access controls, encryption, monitoring |

---

## 7. Residual Risks (Accepted)

| Risk | Reason for Acceptance | Monitoring |
|------|----------------------|------------|
| Neon free tier compute limits | Cost constraint; upgrade path exists | Alert at 80% usage |
| Email deliverability on free tier | Cost constraint; dedicated IP on paid | Bounce/spam rate monitoring |
| Turnstile free tier (1M/mo) | Sufficient for launch; paid available | Usage alerts at 80% |
| Better Auth managed feature gaps | Trade-off for managed service | Document limitations, plan migration if needed |

---

## 8. Security Testing Requirements

| Test Type | Frequency | Tools |
|-----------|-----------|-------|
| SAST | Every PR | GitHub CodeQL, SonarCloud |
| DAST | Pre-deployment | OWASP ZAP |
| Dependency Scan | Daily | npm audit, Dependabot |
| Penetration Test | Quarterly | External firm |
| Rate Limit Load Test | Pre-launch | k6, artillery |
| Session Security Test | Pre-launch | Custom scripts |
| Turnstile Bypass Attempt | Pre-launch | Custom scripts |

---

## 9. Approval & Sign-off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Security Engineer | - | - | - |
| Backend Lead | - | - | - |
| Product Owner | - | - | - |

---

**Document Status:** DRAFT - To be finalized during implementation with actual test results and configuration evidence.