# Domain M — Backup, Disaster Recovery and Data Durability

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain M of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain M defines the backup and disaster-recovery architecture for CheckmaîtréX: automated encrypted database exports, independent backup storage destinations, restore testing, retention, and recovery objectives. It covers the backup design without introducing any application code.

This domain is preparation only. Production has no database or user data to back up.

## 2. Current verified production state

- No database, user data, or runtime state in production
- No backups or disaster-recovery process
- Content source files (JSON quotes, Chess Corner) are managed in the GitHub repository; Vercel provides deployment preview and rollback

## 3. Proposed backup direction

Candidates (from provider registry D50, D6, D11.5, D13.3):

- **D50 — Database backup and disaster recovery provider research** — independent permanent-free backup provider not yet verified
- **D6 — Database backup and disaster-recovery tooling** — tooling research
- Primary approach: automated encrypted database exports plus an independent storage target (not the same account/credentials/failure domain as primary storage)

No backup provider is verified for production use.

## 4. Backup and disaster-recovery design (documentation only)

- **Automated encrypted exports:** database (Domain C) exported on a schedule; exports encrypted before leaving the primary environment
- **Independent storage target:** backups stored in an account, credentials, and failure domain independent of the primary storage (never the same account as primary R2/database)
- **Not the same Cloudflare account:** R2 in the same Cloudflare account is not an independent disaster-recovery copy; backups need an independently controlled destination
- **Retention:** retention rules defined; old exports pruned within free-tier storage quotas
- **Restore testing:** a backup is not proven until independent restore tests, retention checks, object-integrity verification, and access-control tests succeed
- **Recovery objectives:** RPO/RTO defined and tested before production qualification; failover/failback tested
- **Provider-neutral:** backup/restore operations go through an adapter behind a stable application interface (Domain W); no provider-specific backup SDK objects in domain logic
- **Secrets:** backup encryption keys and destination credentials stored only in approved secret stores

No backup scripts, export schedules, or restore code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D6 — Database backup and disaster-recovery tooling
- D50 — Database backup and disaster recovery provider research
- D11.5 — Minimum fallback matrix — search, AI, chess and data
- D13.3 — Database provider-specific chains
- Registry §2 — Backups: automated encrypted database exports plus independent storage target (to be researched)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Independent backup provider | No permanent-free backup provider verified yet | Backup destination is a gap; research required before production qualification |
| Storage quota | Backup storage shares free-tier storage ceiling | Export volume and retention bounded; pruning required |
| Encryption | Encryption key management | Keys stored in approved secret stores; key loss = backup loss |

## 7. Fallback and redundancy

- At least one backup destination outside the primary vendor's failure domain where feasible (D10–D13)
- Two destinations must not share the same credentials, account suspension risk, or only copy of the decryption key
- Turso is not counted as an independent corporate failure domain from Supabase (registry finding)
- Failover/failback tested before production qualification

## 8. Release gate / verification requirements

Before the database or user data is treated as durable:

- Independent backup destination identified and verified (permanent-free preferred; no card where possible)
- Automated encrypted export scheduled and tested
- Independent restore test completed (restore to a separate environment, verify integrity)
- Retention and pruning verified against free-tier storage quota
- Failover/failback test completed
- Backup encryption keys and destination credentials in approved secret stores only

## 9. Relation to other domains

- Depends on Domain C (database is the primary data to back up), Domain D (object storage context; R2 not an independent DR copy), Domain U (portability/exit)
- Feeds Domain T (fallback/redundancy), Domain S (capacity — backup storage counts toward quotas), Domain N (secrets — encryption keys)
- Content source files in GitHub and Vercel rollback cover static content (out of scope for runtime backups)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain M deliverable.*