# CMX Account — Database Schema Baseline

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Scope:** CMX Account identity and authentication foundation  
**Status:** Provider architecture owner-approved; physical schema remains provisional with a documented field-count discrepancy; documentation only  
**Implementation status:** Not implemented. No database, migration, API, provider, or production configuration has been created or changed.

## 1. Scope and decisions recorded

The first backend workstream is **CMX Account**. The initial authentication scope is CMX email/password registration and sign-in with email verification and password recovery, backed by the owner-approved provider architecture in D60.

- Google, Chess.com, and Lichess authentication are future integrations, not part of the initial implementation scope.
- The unified login interface remains one page/interface. Sign-in, account creation, email verification, and password recovery are backend-driven states within that experience; separate signup or recovery pages are not required by this baseline.
- The application owns its permanent user identity. Firebase UID is an external provider subject and must not become the canonical CMX user ID or CMX Player ID.
- Initial selected providers: Firebase Authentication Email/Password on standard Spark; Cloudflare Workers Free; Cloudflare D1 Free; Cloudflare Turnstile Free; Firebase Auth built-in verification/recovery email delivery (D60).
- Provider selection is an architecture decision only. No provider account is connected, no database or migration exists, and no integration has been implemented or verified.

## 2. Core CMX Account table — owner-provided fields and confirmed additions

The prior baseline states that the original 11 owner-provided fields plus two confirmed additions produce 13 fields. However, the table below currently enumerates only 12 rows. This is a verified documentation inconsistency: do not treat the 13-field count as correct or finalize a physical table until the missing/ambiguous field is identified with the product owner.

| Field | Proposed meaning | Proposed constraint / handling |
|---|---|---|
| `user_id` | Internal application identity | Immutable UUID; primary key |
| `cmx_player_id` | Permanent public CMX Player ID | Unique, immutable, never reassigned |
| `username` | CMX username | Unique under a documented case-insensitive normalization policy |
| `cmx_password` | Legacy logical credential field from the original owner-provided list | Not a physical CMX database column in the selected Firebase Auth design; credentials and password verification are owned by Firebase Auth |
| `chess_title` | Chess title associated with the account | Nullable; verified/admin-controlled, not self-asserted as verified |
| `email` | Account email address | Normalized for lookup; uniqueness policy and verification required |
| `auth_provider_uid` | Legacy provider subject reference from the original owner-provided list | Do not duplicate in the core account row; store Firebase UID in `cmx_account_identities.provider_uid` linked to canonical `user_id` |
| `account_status` | Backend-controlled account lifecycle state | Constrained values; never trusted from client input |
| `created_at` | Account creation timestamp | UTC |
| `updated_at` | Last account-record update timestamp | UTC |
| `verified_badge` | Official CheckmaîtréX verified badge, visually similar in concept to Facebook's blue verification badge | Boolean; default false; granted/revoked only by authorized CMX administrators or a controlled verification process |
| `country_code` | Country associated with the account | Store standardized ISO 3166-1 alpha-2 code (for example, `PH`); do not store arbitrary free-form country names |

The original owner-provided `cmx_password` field is preserved in the decision history, but the selected managed-auth architecture means it must not become a physical column in the CMX database. Firebase Authentication owns credential storage, password hashing, password verification and password-reset lifecycle. CMX must never receive or store raw passwords or duplicate Firebase password hashes. The original 13-field count is a historical proposed list; the final physical CMX account table must be recalculated after provider-specific identity and lifecycle fields are finalized.

## 3. Verified badge and country behavior

### Official verified badge

The product owner confirmed that CheckmaîtréX will have one official verified badge, similar in concept to the blue check badge shown by Facebook. This is a visual verification indicator, not a collection of subscription tiers or multiple badge levels.

- Proposed field: `verified_badge` (boolean; default `false`).
- The badge is granted or revoked by authorized CMX administrators or a future controlled verification workflow; users cannot self-assign it.
- The frontend must display the badge only when the backend returns an authoritative verified state.
- The badge must not be inferred from chess title, country, email verification, account age, popularity, or paid status.
- Verification criteria, review process, appeal/revocation policy, and what the badge publicly represents must be documented before launch.
- For auditability, retain verification actions in a dedicated audit/history record or `cmx_auth_events`/administrative audit extension. Recommended metadata includes `verified_at` and `verified_by`; these need not all be stored in the core account row.

### Country

- Proposed field: `country_code`.
- Store a validated ISO 3166-1 alpha-2 country code (for example, `PH`) and map it to a localized display name in the application.
- Country is profile/account metadata, not proof of residence, citizenship, or identity.
- Define whether users may change their country and whether a change requires re-verification before enabling the field in production.
- The backend must validate allowed codes; do not trust arbitrary client-supplied country strings.

## 4. Recommended security/lifecycle fields

These fields are recommended additions to the 13-field baseline:

| Field | Why it is recommended | Status |
|---|---|---|
| `email_verified_at` | Records when the email address was successfully verified; avoids overloading account status | Recommended |
| `last_login_at` | Supports account security visibility and operational auditing | Recommended |

These additions are recommendations, not a claim that the owner has separately approved a final physical schema. Other timestamps (for example, username-change tracking or lock expiry) should be added only if the finalized lifecycle/security design requires them.

## 5. Supporting tables

Authentication lifecycle and security records should not be packed into the core account row.

| Proposed table | Responsibility | Minimum design requirements |
|---|---|---|
| `cmx_account_sessions` | Active and revoked sessions | Store only appropriately protected session secrets/identifiers; expiry, revocation, rotation and device/session metadata |
| `cmx_password_resets` | Password recovery | High-entropy single-use token verifier, expiry, consumed timestamp; never store a reusable raw reset token |
| `cmx_email_verifications` | Email ownership verification | High-entropy single-use token verifier, expiry, consumed timestamp |
| `cmx_account_identities` | Primary Firebase identity mapping now; future external sign-in identities later | Provider name + provider subject/UID unique pair; Firebase UID required for initial sign-in mapping; linked to canonical `user_id`; explicit verified linking flow for later identities |
| `cmx_auth_events` | Security/audit events | Record relevant successes, failures, recovery and administrative security actions without recording passwords or raw tokens |

The selected Firebase-managed authentication flow requires a row in `cmx_account_identities` to map the Firebase UID to the canonical CMX `user_id`. The core account row must not duplicate that provider subject in `auth_provider_uid`. The same table can support future Google/Chess.com/Lichess linking through a verified, explicit linking flow.

## 6. Constraints, indexes and data rules

The final schema must enforce, at minimum:

- Primary key on `user_id`.
- Unique constraint on `cmx_player_id`.
- Unique (`provider`, `provider_uid`) pair in `cmx_account_identities` from the initial Firebase integration onward.
- Unique normalized username (case-insensitive behavior must be consistent across registration, login and updates).
- Unique normalized email if the final account policy remains one account per email.
- Unique (`provider`, `provider_uid`) pair in `cmx_account_identities` when external providers are introduced.
- Foreign keys from supporting account tables to `user_id`, with explicit retention/deletion behavior.
- UTC timestamps and database-enforced or application-enforced update semantics that are tested.
- Transaction-safe CMX Player ID allocation; IDs must not collide or be reused.
- Database constraints for allowed account status values.
- `verified_badge` defaults to false and cannot be changed through ordinary user profile-update endpoints.
- `country_code` must be validated against the supported ISO 3166-1 alpha-2 code set.

Email normalization must not apply provider-specific transformations such as removing dots or plus suffixes. Define a consistent canonicalization policy and verify email ownership before activating verified-email features.

### Proposed account status vocabulary

The following states are a starting proposal, not yet a finalized state machine:

- `pending_email_verification`
- `active`
- `suspended`
- `locked`
- `deactivated`

Temporary lockout duration and counters should be represented by a reviewed security-control design rather than making a temporary failed-login lock indistinguishable from a permanent account suspension. State transitions, administrative authority, and reactivation rules remain to be specified.

## 7. Security requirements

- Never store plaintext passwords or duplicate Firebase password hashes in CMX.
- Firebase Authentication owns password hashing and credential verification for the initial flow; CMX does not implement a second password-hashing system unless a separately approved future migration replaces Firebase Auth.
- Never reveal whether an email, username, or CMX Player ID exists through login, signup, or password-recovery responses.
- Apply rate limits and abuse controls to registration, login, verification, and recovery.
- Validate Cloudflare Turnstile tokens server-side if Turnstile is selected; a client-side checkbox alone is not proof of verification.
- Use single-use, expiring verification and recovery tokens.
- Protect sessions against theft, replay and fixation; define rotation, revocation, expiration, cookie/storage policy and CSRF protections before implementation.
- Do not automatically merge or link accounts because two records share an email address. Require proof of control of both identities and an explicit linking flow.
- Do not trust client-supplied `account_status`, `chess_title`, `verified_badge`, `user_id`, or `cmx_player_id` values. Country input must be validated server-side.
- Keep secrets server-side and exclude credentials, password hashes, tokens and sensitive session data from logs.
- Define account deletion/deactivation, retention, export and recovery behavior consistently with Domains M, N, R and U.

## 8. Open decisions — do not silently assume

The following must be resolved before the schema is declared final:

1. Exact CMX Player ID format, generation algorithm, and whether IDs encode any date/sequence information.
2. Whether usernames can be changed, how often, and whether previous usernames are reserved.
3. Whether one email is strictly limited to one CMX account.
4. Exact email-verification and account-activation state transitions.
5. Password policy, hashing implementation and runtime compatibility.
6. Session model, cookie/storage policy, expiry, rotation and revocation.
7. Final database provider and SQL/data-access compatibility — provider direction is now D1 Free, but physical schema/migrations remain pending.
8. Exact physical data types, indexes, foreign-key actions and migration/rollback strategy.
9. Whether `auth_provider_uid` is retained as a compatibility field after the external identity table is introduced.
10. Final verification criteria, authorized grant/revoke roles, appeal process, and audit retention for the single official blue-check-style badge.
11. Whether country changes are unrestricted or subject to a cooldown/review policy.

## 9. Next architecture deliverable

After this baseline, finalize the CMX Account schema and API contracts before implementation:

- identifier resolution for username / CMX Player ID / email;
- native CMX account creation;
- login and session creation;
- logout and session revocation;
- email verification and resend behavior;
- password recovery and password replacement;
- session introspection;
- Turnstile server verification (if selected);
- rate limiting, abuse response and audit events.

Then compare provider/runtime/database options against the required functionality, permanent free-tier/no-card constraints, portability, security, and account-level verification. No provider should be selected from marketing claims alone.

## 10. Approval and implementation status

| Item | Status |
|---|---|
| Original 11 owner-provided core fields recorded | Recorded |
| `verified_badge` and `country_code` additions recorded | Owner-confirmed additions; proposed handling documented |
| Historical owner-proposed field list | Preserved; source count discrepancy (13 claimed vs 12 enumerated) and Firebase credential ownership require reconciliation before physical schema approval |
| Security additions and supporting tables proposed | Proposed |
| Exact physical schema/types finalized | Pending |
| Initial auth/database provider architecture | Owner-approved: Firebase Auth Spark + Workers Free + D1 Free + Turnstile Free (D60) |
| API contracts finalized | Pending |
| Security review completed | Pending |
| Database migrations created | Not started |
| Authentication implementation | Not started; Firebase UID mapping and CMX revocable session design must pass security review first |
| Production changes | None |

---
*This document records the current CMX Account planning baseline only. It is not authorization to create a database, write staging data, connect providers, modify secrets/settings, or deploy.*

 
## 11. Owner-approved provider and credential ownership decision (D60)

The initial CMX Login provider architecture is selected as follows:
- Firebase Authentication Email/Password on standard Spark owns credential storage, password hashing, password verification, email verification and password recovery.
- Cloudflare Workers Free owns CMX API validation, token verification, canonical account mapping and authorization.
- Cloudflare D1 Free owns canonical CMX account/profile/permission/session metadata.
- Cloudflare Turnstile Free provides server-verified bot/abuse protection.
- Firebase Auth built-in account-management emails deliver verification and password-reset messages.

### Physical schema consequences

1. The historical cmx_password field must not be created as a physical column in the CMX account table. CMX does not store a password hash when Firebase owns credentials.
2. The historical auth_provider_uid core field must not be duplicated in the account row. Store Firebase UID in cmx_account_identities as a provider subject mapped to canonical CMX user_id.
3. cmx_account_identities is required from the initial Firebase integration, not merely reserved for future social providers. Enforce uniqueness on provider plus provider UID.
4. CMX user_id remains an immutable application-owned UUID. Firebase UID is not the CMX Player ID.
5. The original owner-provided 13-field list remains preserved as history, but it is not the final physical table specification. Recalculate the physical field count and types after session, audit, authorization and account lifecycle design is reviewed.
6. CMX owns revocable application sessions. The exact session exchange/refresh model and a Workers-compatible Firebase revocation/password-reset propagation mechanism must pass security review before implementation.

No D1 database, migration, API, Firebase project, Turnstile widget, secret or production setting has been created or changed.


## 11. Final CMX Login physical data model and schema reconciliation (D61)

This section resolves the historical 13-versus-12 field discrepancy and defines the physical CMX Login data model. The historical `cmx_password` and `auth_provider_uid` entries are not physical columns. The final physical core account table therefore has **10 fields**, not 13: the original list is retained as product-history input, while credential and provider-subject data are correctly placed in their owning systems/tables.

### 11.1 Final `cmx_accounts` table (10 columns)

| Column | Type / constraint | Ownership / rule |
|---|---|---|
| `user_id` | TEXT UUID PRIMARY KEY | Immutable CMX canonical identity |
| `cmx_player_id` | TEXT NOT NULL UNIQUE | Server-generated, immutable, never reassigned |
| `username` | TEXT NOT NULL; unique normalized key | User-facing unique handle; normalization enforced consistently |
| `chess_title` | TEXT NULL | CMX-reviewed/admin-controlled profile attribute |
| `email` | TEXT NOT NULL; unique normalized key | Canonical login email; verified via Firebase action flow |
| `account_status` | TEXT NOT NULL CHECK | `pending_email_verification`, `active`, `locked`, `suspended`, `deactivated` |
| `created_at` | INTEGER NOT NULL | UTC Unix milliseconds |
| `updated_at` | INTEGER NOT NULL | UTC Unix milliseconds |
| `verified_badge` | INTEGER NOT NULL DEFAULT 0 CHECK IN (0,1) | CMX admin-controlled single official badge |
| `country_code` | TEXT NULL | ISO 3166-1 alpha-2; validated server-side |

The count is 10 physical columns. `cmx_password` is excluded because Firebase owns credentials. `auth_provider_uid` is excluded because external subjects belong in `cmx_account_identities`. The two excluded historical fields are not deleted from the product history; they are mapped to their correct security boundaries.

### 11.2 Required supporting tables

**`cmx_account_identities`**
- `identity_id` TEXT PRIMARY KEY
- `user_id` TEXT NOT NULL REFERENCES `cmx_accounts(user_id)`
- `provider` TEXT NOT NULL CHECK (`provider` IN ('firebase')) for initial release
- `provider_uid` TEXT NOT NULL
- `created_at` INTEGER NOT NULL
- UNIQUE(`provider`, `provider_uid`)
- UNIQUE(`user_id`, `provider`) for one Firebase identity per CMX account in the initial release

**`cmx_account_sessions`**
- `session_id` TEXT PRIMARY KEY
- `user_id` TEXT NOT NULL REFERENCES `cmx_accounts(user_id)`
- `session_token_hash` TEXT NOT NULL UNIQUE
- `firebase_id_token_ciphertext` TEXT NOT NULL
- `firebase_id_token_expires_at` INTEGER NOT NULL
- `firebase_refresh_token_ciphertext` TEXT NOT NULL
- `encryption_key_version` TEXT NOT NULL
- `csrf_token_hash` TEXT NOT NULL
- `created_at`, `last_seen_at`, `idle_expires_at`, `absolute_expires_at` INTEGER NOT NULL
- `rotated_at` INTEGER NOT NULL
- `revoked_at` INTEGER NULL
- `revocation_reason` TEXT NULL
- `device_label` TEXT NULL (untrusted display metadata only; no fingerprinting requirement)

The Firebase ID token and refresh token are persisted only as AES-256-GCM ciphertext; the ID-token expiry is stored separately for refresh scheduling. The raw CMX session cookie is never stored.

**`cmx_auth_operations`**
- `operation_id` TEXT PRIMARY KEY
- `user_id` TEXT NULL REFERENCES `cmx_accounts(user_id)`
- `operation_type` TEXT NOT NULL (registration, password-reset confirmation)
- `idempotency_key_hash` TEXT NOT NULL UNIQUE
- `request_fingerprint` TEXT NOT NULL
- `operation_status` TEXT NOT NULL CHECK (`in_progress`, `succeeded`, `compensation_required`, `failed`)
- `result_reference` TEXT NULL (opaque internal reference; no tokens or secrets)
- `created_at`, `updated_at`, `expires_at` INTEGER NOT NULL

This table supports durable idempotency and registration compensation/reconciliation. Store a keyed hash of the idempotency key, not the raw key. Expire operation records only after the retry/reconciliation retention window.

**`cmx_auth_events`**
- `event_id` TEXT PRIMARY KEY
- `user_id` TEXT NULL REFERENCES `cmx_accounts(user_id)`
- `event_type` TEXT NOT NULL
- `outcome` TEXT NOT NULL
- `occurred_at` INTEGER NOT NULL
- `request_id` TEXT NOT NULL
- `ip_prefix_hash` TEXT NULL (privacy-reviewed, keyed hash; never raw IP by default)
- `metadata_json` TEXT NULL (strict allowlist; never credentials, tokens, action codes or raw request bodies)

The initial release does not create separate `cmx_password_resets` or `cmx_email_verifications` tables: Firebase owns one-time action codes and email delivery. CMX stores only resulting verification timestamps and security audit events. Add CMX-owned token tables only if a future workflow explicitly requires CMX-issued tokens.

### 11.3 Final constraints and account state
- Unique normalized email, normalized username and Player ID constraints are database-enforced; pre-checks are UX only and cannot replace constraints.
- `cmx_account_identities(provider, provider_uid)` is unique; Firebase UID is never copied into `cmx_accounts`.
- Every session references one CMX user and has a unique token digest. Expired/revoked rows cannot authenticate.
- Account activation requires Firebase `emailVerified=true` and CMX status not suspended/locked/deactivated.
- `verified_badge` cannot be set by user profile APIs. Its grant/revoke requires privileged server-side authorization and audit event.
- Player ID allocation must be collision-safe under concurrent registration; generate candidate and rely on unique constraint with bounded retry.
- All queries use bound parameters. Foreign-key enforcement is enabled for every D1 connection/migration.
- D1 migration creates tables/indexes only after schema review and explicit staging-write approval.

### 11.4 Schema decision status

| Item | Final decision |
|---|---|
| Historical field count discrepancy | Resolved: 13 was a historical proposal, not a physical schema count |
| Final core account table | 10 physical columns |
| Credential storage | Firebase only; no CMX password column |
| Firebase UID | `cmx_account_identities.provider_uid` only |
| Session, idempotency/operations and audit tables | Required from initial implementation |
| Password-reset/email-verification token tables | Not required; Firebase owns action codes |
| Physical migration | Not created; requires later owner approval for staging writes |

