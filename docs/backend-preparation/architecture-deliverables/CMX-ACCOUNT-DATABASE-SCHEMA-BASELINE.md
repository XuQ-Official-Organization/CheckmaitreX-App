# CMX Account — Database Schema Baseline

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Scope:** CMX Account identity and authentication foundation  
**Status:** Proposed baseline — owner-confirmed field list, technical details pending review; documentation only  
**Implementation status:** Not implemented. No database, migration, API, provider, or production configuration has been created or changed.

## 1. Scope and decisions recorded

The first backend workstream is **CMX Account**. The initial authentication scope is native CMX Account sign-in and account lifecycle only.

- Google, Chess.com, and Lichess authentication are future integrations, not part of the initial implementation scope.
- The unified login interface remains one page/interface. Sign-in, account creation, email verification, and password recovery are backend-driven states within that experience; separate signup or recovery pages are not required by this baseline.
- The application owns its permanent user identity. An authentication provider UID must not become the canonical CMX user ID.
- No authentication/database provider has been selected or approved.
- Cloudflare D1 remains a candidate from Domain C, not an approved production choice.

## 2. Core CMX Account table — owner-provided fields and confirmed additions

The original 11 fields supplied by the product owner are preserved. Two additional fields have now been requested and confirmed for inclusion in the proposed core account model, bringing the proposed core table to 13 fields:

| Field | Proposed meaning | Proposed constraint / handling |
|---|---|---|
| `user_id` | Internal application identity | Immutable UUID; primary key |
| `cmx_player_id` | Permanent public CMX Player ID | Unique, immutable, never reassigned |
| `username` | CMX username | Unique under a documented case-insensitive normalization policy |
| `cmx_password` | CMX password credential | Stores a password hash only; never plaintext |
| `chess_title` | Chess title associated with the account | Nullable; verified/admin-controlled, not self-asserted as verified |
| `email` | Account email address | Normalized for lookup; uniqueness policy and verification required |
| `auth_provider_uid` | External authentication provider's user identifier | Nullable for native CMX credentials; not the canonical user identity |
| `account_status` | Backend-controlled account lifecycle state | Constrained values; never trusted from client input |
| `created_at` | Account creation timestamp | UTC |
| `updated_at` | Last account-record update timestamp | UTC |
| `verified_badge` | Official CheckmaîtréX verified badge, visually similar in concept to Facebook's blue verification badge | Boolean; default false; granted/revoked only by authorized CMX administrators or a controlled verification process |
| `country_code` | Country associated with the account | Store standardized ISO 3166-1 alpha-2 code (for example, `PH`); do not store arbitrary free-form country names |

The `cmx_password` field name is retained from the owner-provided list. Its value must be a modern password hash produced by a vetted implementation; raw passwords must never be stored, logged, or returned. The hashing algorithm and parameters remain subject to runtime/provider compatibility and security review before implementation.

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
| `cmx_account_identities` | External sign-in identities, when added | Provider name + provider subject/UID unique pair; linked to canonical `user_id`; explicit verified linking flow |
| `cmx_auth_events` | Security/audit events | Record relevant successes, failures, recovery and administrative security actions without recording passwords or raw tokens |

The initial native CMX authentication flow may not need rows in `cmx_account_identities`. The table is reserved in the architecture for safe future multi-provider linking. The legacy/core `auth_provider_uid` field remains nullable and must not be treated as a substitute for a multi-identity relationship.

## 6. Constraints, indexes and data rules

The final schema must enforce, at minimum:

- Primary key on `user_id`.
- Unique constraint on `cmx_player_id`.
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

- Never store plaintext passwords.
- Use a vetted password-hashing implementation and parameters supported by the selected runtime; do not assume a particular algorithm is available until tested.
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
7. Final database provider and SQL/data-access compatibility.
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
| Core account table now contains 13 proposed fields | Recorded |
| Security additions and supporting tables proposed | Proposed |
| Exact physical schema/types finalized | Pending |
| Database/provider selected | Not selected |
| API contracts finalized | Pending |
| Security review completed | Pending |
| Database migrations created | Not started |
| Authentication implementation | Not started |
| Production changes | None |

---
*This document records the current CMX Account planning baseline only. It is not authorization to create a database, write staging data, connect providers, modify secrets/settings, or deploy.*
