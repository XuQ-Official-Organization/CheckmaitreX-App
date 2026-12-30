# Domain H — Authentication and Identity Management

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain H of 25 (architecture domains A–Y)  
**Status:** Owner-approved initial provider architecture direction — documentation only; integration and security verification pending  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D60) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain H defines the authentication and identity architecture for CheckmaîtréX: how users sign in, how identity is represented, session handling, MFA, account export, and how the application remains decoupled from any single identity provider. It covers candidate identity providers and selection criteria without introducing any application code.

This domain is preparation only. Production has no authentication, authorization, or user persistence.

## 2. Current verified production state

- No authentication, authorization, or user persistence in production
- No user accounts, sign-in, or sessions
- Theme preference stored in LocalStorage (`cx-theme`) is not identity

## 3. Proposed authentication direction

The initial provider architecture is finalized by owner approval in D60:
- Firebase Authentication Email/Password on standard Spark for credential lifecycle.
- Cloudflare Workers Free for CMX API, token verification and authorization enforcement.
- Cloudflare D1 Free for canonical CMX account data.
- Cloudflare Turnstile Free for server-verified bot/abuse protection.
- Firebase Auth built-in email delivery for verification and password reset.

Supabase Auth/PostgreSQL is a migration alternative only, not a live fallback. Auth0, Clerk and Appwrite are not selected. Google, Chess.com and Lichess sign-in are excluded from initial scope. Account-level verification and security testing remain mandatory before implementation.

## 4. Authentication design (documentation only)

- **Application-owned identity:** every user has an application-owned stable ID independent of the identity provider's user ID (registry principle 6); provider IDs are mapped through an adapter, never exposed as the sole application identity
- **Server-side adapter:** all identity provider calls go through a server-side adapter with timeouts, caching, rate limits, schema validation, and a provider-independent interface (registry principle 7); no provider-specific auth SDK objects in frontend or domain code
- **Select only needed methods:** enable only the required sign-in methods; do not enable unused providers or methods that carry different billing (e.g., phone auth)
- **Session handling:** sessions managed server-side with short-lived tokens; session storage and rotation within free-tier limits
- **MFA:** evaluated against the selected provider's free allowance; not assumed available
- **Account export:** identity data must be exportable to support portability and vendor exit (Domain U)
- **No secrets in frontend:** provider credentials and config secrets live only in approved secret stores (registry principle 6)

No sign-in pages, auth middleware, or provider SDK code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D37 — Authentication and identity provider research
- A3 — Authentication alternatives (Auth0 Free, Clerk Hobby, Firebase Auth, Appwrite)
- Registry §4.1 — Firebase Authentication and Firebase Cloud Messaging
- Registry §2 — Authentication: Firebase Authentication / Supabase Auth
- Registry §846 — Identity comparison guidance

No provider research is duplicated here; provider names, allowances, and sources live in the registry. D60 records the owner-approved initial CMX Login provider decision and current quotas.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Firebase Spark | No-cost Auth methods and FCM; phone auth and other services may bill | Enable only needed methods; verify billing treatment per method |
| Auth0 Free | Up to 25,000 MAU; custom domain requires card verification | MAU ceiling measured; custom domain deferred unless card acceptable |
| Supabase Free | 50,000 monthly active users; projects pause after one week inactivity | Inactivity pausing tested; not assumed always-available |
| MAU / sign-in volume | Provider-specific monthly active user ceilings | Sign-up and sign-in rates measured against free allowance |

## 7. Fallback and redundancy

- At least one independent fallback identity path sought before production qualification (D10–D13)
- Degraded mode: if identity is unavailable, unauthenticated access to static content continues; authenticated features degrade gracefully
- Identity provider is never the only copy of user identity; application-owned identity records support migration (Domain U)

## 8. Release gate / verification requirements

Before authentication is enabled in production:

- Owner-approved provider direction recorded in D60; verify account eligibility, Spark/Free plan status, no-card setup and exact enabled methods before connection
- Account created and verified on the permanent Free plan (no card where possible)
- MAU and sign-in quotas confirmed at account level
- Account export tested
- No provider-specific auth SDK objects in application/frontend code (Domain W)
- Provider credentials in approved secret stores only

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy)
- Consumed by Domain I (authorization builds on identity), Domain J (user-bound notifications), Domain C (user records in database), Domain U (identity portability)
- Bot/abuse entry protection is Domain N (Turnstile), not authentication

## 10. Status

Owner-approved initial provider architecture direction (D60). Firebase Authentication Email/Password (Spark), Cloudflare Workers Free, Cloudflare D1 Free, Cloudflare Turnstile Free and Firebase Auth account-management email delivery are selected for initial CMX Login. Provider accounts, integrations, migrations, secrets, staging and production remain untouched. Security review, account-level verification and end-to-end tests are pending.

---
*End of Domain H deliverable.*
 
## 11. Owner-approved initial CMX Login decision (D60)

The following provider architecture supersedes the candidate comparison in Section 3 for the initial Login scope. This is an architecture selection only, not provider connection or production approval.

- **Credential provider:** Firebase Authentication — Email/Password on standard Spark.
- **CMX API:** Cloudflare Workers Free.
- **Canonical database:** Cloudflare D1 Free.
- **Bot/abuse protection:** Cloudflare Turnstile Free.
- **Verification and recovery email:** Firebase Auth built-in account-management email delivery; no separate Resend/Brevo/SMTP provider is required for initial Login.

Supabase Auth/PostgreSQL remains a migration alternative only, not an active failover or dual-write dependency. Auth0, Clerk and Appwrite are not selected. Google, Chess.com and Lichess sign-in are excluded from the initial release and may be considered as future optional identities.

### Initial provider quotas

- Firebase standard Auth Spark: 100 new accounts/hour/IP; 1,000 verification emails/day; 150 password-reset emails/day; 5 email-link sign-in emails/day (email-link method not selected). The 3,000 DAU / 2 DAU limits apply to Firebase Authentication with Identity Platform on Spark, not standard Firebase Auth.
- Workers Free: 100,000 requests/day; 10 ms CPU/request; 50 subrequests/request.
- D1 Free: 5 million rows read/day; 100,000 rows written/day; 5 GB total account storage; 500 MB maximum per database; up to 10 databases; 7-day Time Travel.
- Turnstile Free: up to 20 widgets; unlimited challenges/verification requests; up to 10 hostnames/widget. Server-side Siteverify is mandatory.

### Identity and security requirements

1. CMX generates and owns an immutable canonical user UUID. Firebase UID is an external provider subject, never the CMX user ID or Player ID.
2. The client sends Firebase ID tokens to the CMX API only over HTTPS. Workers validates the signature and issuer, audience, expiry, issued-at, subject, key ID and authentication-time claims using Google's published signing keys and a maintained Workers-compatible JWT library.
3. Signature-only verification does not establish revocation. Before implementation, prove a Workers-compatible Firebase revocation/password-reset propagation strategy.
4. CMX owns revocable application sessions, stores only protected/hashed session secrets, rotates sessions and checks account status and session revocation on protected requests.
5. CMX controls roles, permissions, account status and verified badge. Client-supplied values are never authoritative.
6. Firebase email verification must be checked server-side before enabling features requiring verified email.
7. Turnstile tokens must be verified server-side; rate limits are independently enforced by Workers.

Official sources and detailed decision record: see D60 in PROVIDER-REGISTRY.md.


## 12. Fixed CMX Login architecture and lifecycle (D61 — owner-approved)

This section is the implementation baseline for the first CMX Account authentication release. It supersedes earlier open-ended proposals where they conflict. The canonical endpoint schemas and security rules are in [CMX Login API Contracts and Session Security](CMX-LOGIN-API-CONTRACTS-AND-SESSION-SECURITY.md).

### Fixed provider and responsibility boundary
- Firebase Authentication standard Spark, Email/Password only: credential storage, password verification, Firebase ID/refresh token issuance, verification and reset action codes.
- Cloudflare Worker Free: public CMX auth API, Turnstile Siteverify, Firebase REST adapter, token verification, account mapping, session issuance/revocation, authorization and rate limits.
- Cloudflare D1 Free: canonical CMX user/account data, Firebase identity mapping, CMX session records and security audit events.
- Cloudflare Turnstile Free: server-verified anti-automation challenge.
- Firebase built-in account-management email: verification and password-reset delivery. No separate email vendor for initial login.

### Fixed account lifecycle
1. Registration creates a Firebase credential and a canonical CMX account/identity mapping.
2. New accounts begin in `pending_email_verification`; they receive a restricted verification-only session, not access to normal protected product APIs.
3. Worker confirms Firebase email action code server-side, performs a fresh account lookup, records `email_verified_at`, and transitions the account to `active` only if no administrative restriction applies.
4. Login accepts email, username or CMX Player ID. Username/Player ID are resolved server-side to the canonical account email; Firebase remains the credential verifier.
5. Logout revokes the current CMX session. Logout-all revokes every CMX session for the canonical user.
6. Password-reset completion is processed through the Worker using the Firebase action code; after Firebase accepts the new password, all CMX sessions for that user are revoked and the user must sign in again.
7. CMX account status, roles, permissions, Player ID, chess title and verified badge are always read from D1 and never trusted from Firebase custom claims or client input.

### Fixed session policy
- Opaque 256-bit random session secret in a Secure, HttpOnly, SameSite=Strict, Path=/ host-only cookie named `__Host-cmx_session`.
- Store only a SHA-256 digest of the random session secret in D1; never store the raw cookie value.
- Store the current Firebase ID token and refresh token encrypted with AES-256-GCM using a Worker secret; persist a key version and ID-token expiry for rotation/refresh. Never store plaintext tokens or passwords.
- Idle expiry: 7 days. Absolute expiry: 30 days. Rotate the session secret at least every 24 hours and on privilege/security-sensitive transitions. Revoke the previous digest atomically.
- Keep the current Firebase ID token encrypted in the session row; refresh server-side when it is within five minutes of expiry. Verify its signature, issuer, audience, subject and time claims. Use Firebase `accounts:lookup` to check `disabled`, `emailVerified` and `validSince` against token `auth_time` before accepting a session. Do not rely on signature validation alone for revocation.
- Every protected request checks the CMX session and current account status. Do not trust stale client profile/role state. Any bounded cache of Firebase account lookup is prohibited in the initial release; measure latency/quota before considering a separately reviewed cache.
- Update last-seen metadata at most once per five minutes per session to avoid unnecessary D1 writes.

### Fixed browser topology
The browser must call the Worker through a same-origin application route (for example, Vercel `/api/*` rewrite to the Worker). The Worker must not rely on third-party cookies from a separate `workers.dev` origin. If the current host cannot provide a verified same-origin reverse proxy, block browser-session implementation until routing is resolved; do not weaken cookie attributes to work around it.

### Fixed login identifier and account policy
- One CMX account per normalized email address; email uniqueness is enforced by D1.
- Login identifier accepts email, username or CMX Player ID. Username normalization is lowercase using a documented Unicode policy; do not apply provider-specific email transformations such as removing dots or plus suffixes.
- Usernames and Player IDs are lookup identifiers only; Firebase password sign-in always uses the account email resolved server-side.
- Unknown, suspended, locked, disabled, unverified and incorrect-credential cases return non-enumerating public errors. Detailed reasons belong only in protected audit telemetry.

### Explicit exclusions
Google, Chess.com and Lichess OAuth; phone/SMS; Firebase Identity Platform; social account linking; magic links; third-party transactional email; and any paid provider feature are outside this first authentication release.

**Status:** Architecture fixed for implementation planning. No provider account, Worker, D1 database, secret, migration, or application integration has been created or changed by this documentation decision.
