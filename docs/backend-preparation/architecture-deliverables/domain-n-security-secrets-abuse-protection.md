# Domain N — Security, Secrets Management and Abuse Protection

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain N of 25 (architecture domains A–Y)  
**Status:** Owner-approved Turnstile security component direction — documentation only; configuration and verification pending  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain N defines the security architecture for CheckmaîtréX: bot/abuse entry protection, WAF/edge protection, rate limiting, secrets and key management, supply-chain scanning, CI/CD security, and monitoring. It covers security design and candidate providers without introducing any application code or secrets.

This domain is preparation only. Production security is not certified (per IMPLEMENTATION-COVERAGE.md).

## 2. Current verified production state

- Security not certified by the production inventory (AuthN/AuthZ, input validation, abuse controls, privacy, secrets, dependency review)
- No secrets stored in the application (no runtime backend)
- GitHub Actions CI runs `npm run build` on PRs
- No bot protection, WAF, or rate limiting beyond the hosting platform's defaults

## 3. Proposed security direction

Candidates (from provider registry §4.2, D14, D15, D18, D20, D29, D33):

- **Bot / abuse entry protection:** Cloudflare Turnstile Free — selected for CMX registration/login/recovery abuse controls; up to 20 widgets, unlimited challenges/verification requests and up to 10 hostnames per widget; not authentication, fraud detection, content moderation or authorization; server-side Siteverify mandatory
- **WAF / edge protection:** provider-managed WAF candidate; do not treat a second product in the same provider account as an independent failure domain; application-level rate limits plus emergency feature lockdown as fallback
- **Secrets and key management:** provider-native secrets useful as emergency controls but may share the same account/control-plane failure domain; secrets stored only in approved GitHub/Cloudflare secret stores, never in docs/frontend/Git
- **Supply-chain scanning:** D1 (document OCR/malware/backup catalog) and D29 (developer security) referenced for SAST/SCA context

Turnstile is selected as the initial bot-protection component. Workers Free is selected as the API enforcement layer and D1 Free as the CMX account/session data store (D60). No security integration has been configured or tested.

## 4. Security design (documentation only)

- **Bot protection:** Turnstile widget on registration/login/recovery risk controls; Worker must call Siteverify and reject missing, invalid, expired or replayed tokens. A client-side widget result is not sufficient.
- **Rate limiting:** Workers enforce independent per-IP, per-account and per-action limits for registration, login, verification resend and recovery; avoid account-enumeration leaks and allow safe recovery from false positives.
- **Secrets management:** provider credentials, API keys, and signing keys stored only in approved GitHub/Cloudflare secret stores; never committed to Git, never in documentation examples, never in frontend code or public build artifacts
- **No secrets in documentation:** this and all architecture deliverables contain no provider credentials or secrets
- **Input validation:** all backend input validated and sanitized at the edge before reaching business logic or providers
- **Dependency review:** SAST/SCA and dependency checks in CI (Domain P); supply-chain scanning considered
- **WAF / edge protection:** evaluated per provider; a second product in the same account is not an independent failure domain

No Turnstile site keys, WAF rules, secret values, or security scanning code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D14 — Security controls, secrets, observability and CI/CD fallback audit
- D15 — One-million-user capacity, free-tier ceilings and scale economics (illustrative)
- D18 — Document OCR, malware and backup provider catalog
- D20 — Support and community provider research
- D29 — Developer security provider research
- D33 — API gateway and traffic routing research
- Registry §4.2 — Cloudflare Turnstile
- Registry §5.3 — GitHub Actions and repository security

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Turnstile Free | Up to 20 widgets; unlimited challenges/verification requests; up to 10 hostnames/widget; 7-day analytics lookback | Widget count bounded; hostname allowlist and server-side Siteverify required |
| WAF free tier | Provider-specific rule/request limits | Rate limits and basic protection within free allowance; advanced WAF features deferred |
| Secrets | No free/paid distinction; must not be committed | Secret store usage is operational, not quota-bound; rotation procedure required |
| Supply-chain scanning | GitHub Actions hosted minutes | CI scanning bounded by Actions allowance for repository visibility/account plan |

## 7. Fallback and redundancy

- At least one fallback sought for critical security dependencies where feasible (D10–D13)
- Provider-native secrets/logs/build features are useful emergency controls but may share the same account/control-plane failure domain; not counted as independent fallbacks
- Emergency feature lockdown is application-level, provider-independent

## 8. Release gate / verification requirements

Before security controls protect production:

- Turnstile configured and server-side verification tested on registration/login forms
- Rate limits tested (genuine users not blocked; abuse throttled)
- Secret store configured; rotation procedure documented; no secrets in repo/docs/frontend
- CI dependency check (SAST/SCA) enabled and passing on PRs
- WAF/edge protection evaluated; independence of any second product confirmed

## 9. Relation to other domains

- Depends on Domain A (principles: no secrets in docs/Git/frontend; server-side adapters)
- Consumed by Domain B (edge rate limiting), Domain H (login abuse controls), Domain J (abuse-controlled messaging), Domain P (CI/CD security)
- Turnstile is bot protection, not authentication (Domain H) or authorization (Domain I)

## 10. Status

Owner-approved Turnstile component direction for initial CMX Login (D60). Configuration, Siteverify testing, rate-limit tests, token-revocation design and security review remain pending; no application or production changes have been made.

---
*End of Domain N deliverable.*
 
## 11. Owner-approved CMX Login security components and mandatory gates (D60)

Cloudflare Turnstile Free is selected for registration, login and recovery abuse protection. Cloudflare Workers Free is the selected API enforcement layer. These components do not replace CMX authorization or session security.

- Turnstile Siteverify must be called server-side. Client-side widget completion is not proof of verification.
- Worker rate limits must independently cover registration, login, verification resend and password recovery.
- Firebase ID-token signature validation alone does not establish revocation. A Workers-compatible Firebase revocation/password-reset propagation strategy must be demonstrated before implementation.
- CMX owns revocable application sessions; store only protected/hashed session secrets, rotate them, support logout and per-session/admin revocation, and enforce account status on protected routes.
- Firebase private credentials, Turnstile secret and CMX session-signing secrets must remain in approved server-side secret stores. Public site keys are not secret; secret keys must never enter frontend bundles, docs or Git.
- No Turnstile widget, secret, rate-limit rule or production security setting has been configured.

Official sources:
- https://developers.cloudflare.com/turnstile/plans/
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://firebase.google.com/docs/auth/manage-sessions


## 11. Fixed CMX Login security baseline (D61 — owner-approved)

The canonical threat controls and endpoint contracts are in [CMX Login API Contracts and Session Security](CMX-LOGIN-API-CONTRACTS-AND-SESSION-SECURITY.md). The following controls are mandatory acceptance criteria, not optional hardening.

- Run Turnstile Siteverify from the Worker for registration, login, verification resend and password-reset request. Validate success, expected hostname, expected action and token age; reject missing, invalid, replayed or mismatched tokens. Treat Turnstile as abuse mitigation, never identity or authorization.
- Validate Firebase ID-token signature and claims against Google's published signing keys; validate issuer, project audience, subject, expiry and issued-at/auth-time claims. Refresh through Firebase's secure token endpoint when required.
- Use Firebase `accounts:lookup` to verify the current account's `disabled`, `emailVerified` and `validSince` values. Reject disabled users and tokens whose `auth_time` predates `validSince`. Re-check on each protected request in the initial release; no revocation cache until separately tested and approved.
- CMX sessions are opaque, random, revocable and application-owned. Store only a digest of the session cookie and encrypt Firebase refresh-token material with AES-256-GCM. Secrets remain Worker-side; include a key identifier/version and a documented rotation procedure.
- Cookie-authenticated unsafe requests require exact Origin allowlisting and a CSRF token/header check. Cookie attributes are Secure, HttpOnly, SameSite=Strict, Path=/ and host-only. The `__Host-` prefix is mandatory.
- Use same-origin routing from the app host to the Worker. Cross-site cookie reliance is prohibited. A missing same-origin route is a release blocker.
- Rate-limit register, login, verification resend and password-reset request independently by a combination of IP and normalized identifier; use escalating cooldowns and generic public responses. Never lock an account permanently solely because of unauthenticated requests.
- Password-reset completion revokes all CMX sessions. External Firebase password/credential changes are detected by the account lookup/revocation boundary and must invalidate affected CMX sessions.
- Never log passwords, Firebase ID/refresh tokens, CMX session secrets, Turnstile tokens/secrets, email action codes, raw request bodies containing credentials, or encryption keys. Redact provider error payloads before telemetry.
- D1 writes must be parameterized. Enforce unique constraints and foreign keys. Use idempotency keys for registration and recovery operations; handle Firebase/D1 partial failure with compensating Firebase deletion and reconciliation logging.
- Security tests must cover CSRF, Origin spoofing, cookie theft/replay, session fixation, refresh rotation races, revoked/disabled users, stale email verification, Turnstile replay, enumeration, brute force, duplicate registration races, orphan Firebase identities, secret leakage and D1 quota failure.

**Release blocker:** Do not enable real user registration/login until same-origin cookie routing, Firebase revocation checks, Turnstile server verification, session revocation, rate limits and the above security tests pass in an isolated non-production environment.
