# Domain H — Authentication and Identity Management

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain H of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain H defines the authentication and identity architecture for CheckmaîtréX: how users sign in, how identity is represented, session handling, MFA, account export, and how the application remains decoupled from any single identity provider. It covers candidate identity providers and selection criteria without introducing any application code.

This domain is preparation only. Production has no authentication, authorization, or user persistence.

## 2. Current verified production state

- No authentication, authorization, or user persistence in production
- No user accounts, sign-in, or sessions
- Theme preference stored in LocalStorage (`cx-theme`) is not identity

## 3. Proposed authentication direction

Candidates (from provider registry §4.1, D37, A3):

- **Firebase Authentication** — candidate for social sign-in; Spark plan is no-cost and does not require payment information for no-cost Firebase products; most Auth methods and Firebase Cloud Messaging are no-cost; phone authentication and certain other services have different billing treatment
- **Supabase Auth** — alternative identity candidate (registry §2)
- **Auth0 Free** — up to 25,000 monthly active users; no card required to sign up; custom domain requires card verification; some enterprise/production features require paid plans (strong secondary candidate)
- **Clerk Hobby** — candidate in the identity comparison (registry §846)

Decision approach: compare Auth0 Free, Clerk Hobby, Firebase Auth and Appwrite against actual required login methods, custom domain needs, MFA, account export, and no-card constraints. Select one identity provider only after feature-by-feature verification. Do not assume every Firebase product is free.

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

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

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

- One identity provider selected after feature-by-feature verification (login methods, custom domain, MFA, account export, no-card)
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

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain H deliverable.*