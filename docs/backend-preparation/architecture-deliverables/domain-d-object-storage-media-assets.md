# Domain D — Object Storage and Media Assets

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain D of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain D defines the object/file storage architecture for CheckmaîtréX: where user-uploaded and application-owned files live, acceptable content types, size and operation limits, access control, and how media is served to clients. It covers object storage as a durable, provider-referenced file tier, not a relational store.

This domain is preparation only. Production stores no user-generated media.

## 2. Current verified production state

- No object storage or user media in production
- Static assets (logos, images) bundled in the Vercel deployment
- Favicon and logo assets preserved exactly as in commit `2dab00b4`

## 3. Proposed object storage direction

Candidate (from provider registry §3.4 and D10/D13.5/D27/D35/D50):

- **Cloudflare R2** — object storage candidate
  - Use: user-uploaded profile images, approved media assets, exports, and application files
  - Do not store relational records or authorization state in object storage
  - Subject to separate quota review of storage, Class A/B operations, lifecycle rules, egress, and upload constraints
  - R2 in the same Cloudflare account is not an independent disaster-recovery copy; backups need an independently controlled destination (Domain M)

Alternative (registry §2):

- **Cloudinary Free** — for limited image transformations; free credits shared across usage types (conditional)

## 4. Object storage design (documentation only)

- **Allowed content:** profile images, approved media assets, exports, application files only; no executable or unvalidated user uploads served without scanning
- **Access model:** files are never served directly from object storage to browsers without an application-mediated, time-limited access path where access control is required; public assets may be served directly
- **Naming and IDs:** object keys are application-owned, independent of provider object IDs; provider-proprietary identifiers are not the sole application reference (Domain W)
- **Size limits:** per-object and per-batch upload limits set below provider free-tier ceilings; large files rejected or chunked client-side
- **Lifecycle:** retention and lifecycle rules configured so old/export files do not accumulate beyond free-tier storage quotas
- **Image/video:** image transformation only where a free transformation allowance exists; video publishing via YouTube embeds for external publisher content, app-owned media in R2 only if needed (§7.3)

No bucket configuration code, upload handlers, or SDK usage are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D10 — (object storage referenced in fallback matrix)
- D13.5 — object storage and media provider-specific chains
- D27 — communications and storage provider research (refreshed)
- D35 — object storage and media provider research
- D50 — database backup and disaster recovery provider research (backup destination context)
- Registry §3.4 — Cloudflare R2 object storage candidate
- Registry §7.3 — Image and video media guidance

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Storage volume | R2 free-tier storage quota | User uploads subject to quota; exports pruned by lifecycle rules |
| Class A/B operations | Operation quotas | High-frequency object access must be cached; not a cache substitute |
| Egress | Egress quota | Direct public serving monitored; hot assets cached at edge (Domain E) |
| Upload constraints | Per-upload size/rate limits | Client-side validation and chunking before upload |

R2 is not an independent disaster-recovery copy when in the same Cloudflare account as the primary services.

## 7. Fallback and redundancy

- Never use the same storage account, credentials, or failure domain as both primary storage and its only backup (registry rule)
- Backup destination must be independently controlled (Domain M; D50)
- A backup is not proven until independent restore tests, retention checks, object-integrity verification, and access-control tests succeed

## 8. Release gate / verification requirements

Before object storage holds any application or user file:

- Account created and verified on the permanent Free plan (no card where possible)
- Storage, operation, and egress quotas confirmed at account level
- Access-control path tested (private files not directly accessible)
- Lifecycle/retention rules verified against free-tier storage quota
- Independent restore test from backup destination completed (Domain M)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy)
- Served by Domain B (backend computes signed/mediated access), Domain E (edge caching of hot assets)
- Backup target context for Domain M; portability context for Domain U; cost context for Domain X

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain D deliverable.*