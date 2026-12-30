# Domain Y — Architecture Decision Records, Traceability and Domain-to-Provider Matrix

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain Y of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain Y closes the architecture mission: it records the architecture decision records (ADRs) for all 25 domains (A–Y), provides the traceability matrix mapping each domain to its provider-registry references (D01–D59) and its status, and consolidates the evidence records for the committed deliverables. It is the index and closure document for the architecture deliverables.

This domain is preparation only. No provider is approved for production integration.

## 2. Architecture domains A–Y and deliverables

| Domain | Title | File | Status |
|---|---|---|---|
| A | Architecture Overview, Principles and Constraints | `domain-a-architecture-overview-principles-constraints.md` | Proposed |
| B | Backend Compute and API Entry Points | `domain-b-backend-compute-api-entry-points.md` | Proposed |
| C | Relational Database and Data Access Layer | `domain-c-relational-database-data-access-layer.md` | Proposed |
| D | Object Storage and Media Assets | `domain-d-object-storage-media-assets.md` | Proposed |
| E | Edge Cache and Key-Value Store | `domain-e-edge-cache-key-value-store.md` | Proposed |
| F | Realtime Coordination and WebSockets | `domain-f-realtime-coordination-websockets.md` | Proposed |
| G | Background Jobs and Scheduled Tasks | `domain-g-background-jobs-scheduled-tasks.md` | Proposed |
| H | Authentication and Identity Management | `domain-h-authentication-identity-management.md` | Proposed |
| I | Authorization and Access Control | `domain-i-authorization-access-control.md` | Proposed |
| J | Communications: Email, Push, SMS and Notifications | `domain-j-communications-email-push-sms-notifications.md` | Proposed |
| K | Chess Data, Game Services and Engine Integration | `domain-k-chess-data-game-services-engine-integration.md` | Proposed |
| L | Search, Discovery and Content Indexing | `domain-l-search-discovery-content-indexing.md` | Proposed |
| M | Backup, Disaster Recovery and Data Durability | `domain-m-backup-disaster-recovery-data-durability.md` | Proposed |
| N | Security, Secrets Management and Abuse Protection | `domain-n-security-secrets-abuse-protection.md` | Proposed |
| O | Observability, Monitoring, Alerting and Error Tracking | `domain-o-observability-monitoring-alerting-error-tracking.md` | Proposed |
| P | CI/CD, Build and Deployment Pipeline | `domain-p-cicd-build-deployment-pipeline.md` | Proposed |
| Q | Integration Layer and External API Adapters | `domain-q-integration-layer-external-api-adapters.md` | Proposed |
| R | Data Residency, Privacy and Regulatory Compliance | `domain-r-data-residency-privacy-compliance.md` | Proposed |
| S | Scalability, Capacity Planning and Free-Tier Ceilings | `domain-s-scalability-capacity-free-tier-ceilings.md` | Proposed |
| T | Fallback, Redundancy and Independent Recovery Architecture | `domain-t-fallback-redundancy-independent-recovery.md` | Proposed |
| U | Data Portability, Ownership and Vendor Exit Strategy | `domain-u-data-portability-ownership-vendor-exit.md` | Proposed |
| V | Release Gates, Verification Protocol and Evidence Standards | `domain-v-release-gates-verification-evidence-standards.md` | Proposed |
| W | Domain Boundaries, Adapter Pattern and Provider-Neutral Interfaces | `domain-w-domain-boundaries-adapter-provider-neutral-interfaces.md` | Proposed |
| X | Cost Governance and Free-Only Financial Controls | `domain-x-cost-governance-free-only-financial-controls.md` | Proposed |
| Y | Architecture Decision Records, Traceability and Domain-to-Provider Matrix | `domain-y-architecture-decision-records-traceability-matrix.md` | Proposed |

## 3. Domain-to-provider-registry traceability (reuse D01–D59)

Each architecture domain references provider-registry entries by identifier; no provider research is duplicated in these deliverables.

| Domain | Primary provider-registry references |
|---|---|
| A | Registry §1–§10; D33, D25/D34/D49/D50, D10/D13.5/D27/D35/D50, D15, D40, D16/D41/D42, D37, D44/D46/D47, D14, D39 |
| B | D33, D15, D40, Registry §3.1 |
| C | D25, D34, D49, D50, Registry §3.2, §3.3, §5.3 |
| D | D10, D13.5, D27, D35, D50, Registry §3.4, §7.3 |
| E | D15, D40, Registry §3.5 |
| F | D16, D41, D42, Registry §3.5, §2 |
| G | D36, D48, D44, D46, D47, Registry §3.5 |
| H | D37, A3, Registry §4.1, §2, §846 |
| I | D38, Registry §6 (notification guidance), principle 7 |
| J | D44, D45, D46, D47, D43, Registry §4.3, §936 |
| K | D9.1, D9.2, D9.3, Registry §6.1–§6.4 |
| L | D39, Registry §7.1 |
| M | D6, D50, D11.5, D13.3, Registry §2 |
| N | D14, D15, D18, D20, D29, D33, Registry §4.2, §5.3 |
| O | D15, A5, Registry §5.1, §5.2 |
| P | D4, B4, D14.6, D36, Registry §5.3 |
| Q | D33, D25/D34/D49/D50, D10/D13.5/D27/D35/D50, D15, D40, D16/D41/D42, D37/A3, D44/D45/D46/D47/D43, D9.1/D9.2/D9.3, Registry §7 |
| R | D21, D31, D51, D52, D54, D55, D56, Registry §7.4, §8 |
| S | D15, D39, Registry §5.1, §3.1, §3.2, §3.4 |
| T | D10, D11, D12, D13, D14, Registry principle 10 |
| U | D10.5, Registry principles 6, 8, 9 |
| V | D10.8, D10.7, D12, Registry status vocabulary, principle 10 |
| W | Registry principles 6, 7, 8; sections 2, 3, 6, 10 |
| X | Registry §1, §10; D10.6, D12.6, D31, D52 |
| Y | All D01–D59 (consolidated) |

## 4. Architecture decision records (ADR summary)

| ID | Decision | Status |
|---|---|---|
| ADR-A | Architecture is documentation-only on `docs/backend-provider-preparation`; `main`/`2dab00b4` unchanged | Decided |
| ADR-B | Cloudflare Workers Free preferred backend compute; no fallback selected | Proposed |
| ADR-C | Cloudflare D1 Free preferred database; Supabase alternative | Proposed |
| ADR-D | Cloudflare R2 object storage candidate; not an independent DR copy | Proposed |
| ADR-E | Cloudflare KV cache candidate; not a source of truth | Proposed |
| ADR-F | Cloudflare Durable Objects realtime candidate; no provider selected | Proposed |
| ADR-G | Cloudflare Queues / cron-triggered Workers for jobs; no provider selected | Proposed |
| ADR-H | One identity provider selected after feature-by-feature verification (Firebase/Auth0/Clerk/Supabase compared) | Proposed |
| ADR-I | Authorization application-owned; provider never decides authorization | Decided |
| ADR-J | Resend first transactional-email candidate; Brevo/SMTP2GO fallbacks; in-app notification fallback | Proposed |
| ADR-K | Lichess preferred chess data; Chess.com secondary; Stockfish client-side WASM; no FIDE API | Proposed |
| ADR-L | Database-native full-text search first; no separate search engine until measured need | Decided |
| ADR-M | Automated encrypted exports to independent storage target; backup provider not yet verified | Proposed |
| ADR-N | Turnstile bot protection candidate; secrets in approved stores only | Proposed |
| ADR-O | Cloudflare built-in logs first; PostHog/Sentry candidates not yet verified | Proposed |
| ADR-P | GitHub Actions CI; Vercel production; Git deployment disabled | Decided (existing) |
| ADR-Q | Server-side adapters with provider-independent interfaces | Decided |
| ADR-R | Data-region review before storing user data; .PH domain paid; consent first-party | Proposed |
| ADR-S | "One million users" is not a workload spec; design within free ceilings; degrade gracefully | Decided |
| ADR-T | Minimum two fallbacks per provider dependency; independent failure domain where feasible | Decided |
| ADR-U | Application-owned stable IDs; portable canonical model; vendor exit path | Decided |
| ADR-V | Per-commit GitHub fetch verification; SHA recorded; no provider connected without account-level proof | Decided |
| ADR-W | Ports and adapters; no provider SDK leakage across boundaries | Decided |
| ADR-X | Permanent-free-only; no paid plan/add-on/overage; hard limits and alerts | Decided |

## 5. Verification and evidence (per Domain V)

Every architecture deliverable commit on `docs/backend-provider-preparation` has been:

1. Committed on `docs/backend-provider-preparation` only
2. Pushed to `origin`
3. Verified via `git fetch` from GitHub
4. Recorded with its commit SHA (see mission completion report)

No application code was changed. No provider research was duplicated (D01–D59 reused by reference). No secrets, API keys, or credentials appear in any deliverable.

## 6. Status

All 25 architecture deliverables (domains A–Y) are committed and verified on `docs/backend-provider-preparation`. Architecture documentation only; no application code changes.

---
*End of Domain Y deliverable (closure).*

## 8. CMX Login architecture decisions — D61 fixed baseline

The following decisions resolve the initial CMX Login architecture for implementation planning. They supersede conflicting provisional language in earlier ADR entries; historical decisions remain traceable rather than silently deleted.

| ADR | Decision | Status | Consequence |
|---|---|---|---|
| ADR-H-01 | Firebase Authentication standard Spark, Email/Password only | Owner-approved | Firebase owns passwords and credential verification; no phone/SMS or Identity Platform |
| ADR-C-01 | Cloudflare D1 Free is canonical CMX account/session store | Owner-approved direction | CMX UUID remains canonical; Firebase UID is an external identity subject |
| ADR-B-01 | Cloudflare Worker Free is the CMX auth API boundary | Owner-approved direction | Frontend never calls Firebase directly in initial flow |
| ADR-N-01 | Cloudflare Turnstile Free with mandatory server-side Siteverify | Owner-approved | Challenge is abuse mitigation, not authentication or authorization |
| ADR-H-02 | CMX-owned opaque revocable session cookie | Fixed | 256-bit random secret, digest-only D1 storage, 7-day idle / 30-day absolute expiry, daily rotation |
| ADR-H-03 | Firebase revocation checks through account lookup | Fixed | Check disabled/emailVerified/validSince; signature-only verification is insufficient |
| ADR-B-02 | Same-origin app route proxies to Worker | Fixed release requirement | No third-party cookie dependency; missing route blocks implementation |
| ADR-H-04 | Email verification required before full account activation | Fixed | Pending accounts receive restricted verification-only access |
| ADR-H-05 | Password-reset completion revokes all CMX sessions | Fixed | User must authenticate again after reset |

### D61 decision notes
- Login identifiers: email, username or CMX Player ID; server resolves non-email identifiers to the account email before Firebase password sign-in.
- Account uniqueness: one normalized email per CMX account; unique username and immutable unique Player ID.
- Session: `__Host-cmx_session`, Secure/HttpOnly/SameSite=Strict/Path=/, host-only; CSRF and exact Origin checks on unsafe requests.
- Registration: Firebase credential creation and D1 account/identity creation use idempotency and compensating deletion on partial failure.
- Provider scope excludes social OAuth, SMS, magic links, separate email vendor, and paid services.
- Fixed API contracts, request/response shapes, status codes, D1 tables, and release gates are in [CMX Login API Contracts and Session Security](CMX-LOGIN-API-CONTRACTS-AND-SESSION-SECURITY.md).

**Traceability:** D60 records the owner-approved provider stack. D61 converts that direction into a fixed implementation contract. This is not evidence of provider connection, implementation, test completion, staging approval, production approval or deployment.
