# Domain C — Relational Database and Data Access Layer

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain C of 25 (architecture domains A–Y)  
**Status:** Owner-approved D1 provider direction for initial CMX Account data — documentation only; database not created  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain C defines the relational database and data-access architecture for CheckmaîtréX: the preferred database candidate, schema design approach, data-access layer boundaries, transaction and indexing considerations, and how the application remains decoupled from provider-specific SQL behaviour. It covers the source-of-truth store for application data (users, games, ratings, content) if a backend is added.

This domain is preparation only. Production has no database; content is build-time JSON.

## 2. Current verified production state

- No database in production
- Content (daily Chess Quotes, Chess Corner facts/tips/history) is JSON bundled at build time and served statically
- Client-side persistence only (LocalStorage `cx-theme`)
- No user accounts, game persistence, or ratings in production

## 3. Proposed relational database direction

Preferred candidate (from provider registry §3.2 and D25/D34/D49/D50):

- **Cloudflare D1 Free** — preferred relational database candidate
  - 5,000,000 rows read per day
  - 100,000 rows written per day
  - 5 GB total storage across the account
  - Maximum 500 MB per individual database
  - Up to 10 databases
  - 7-day Time Travel retention
  - Daily read/write limits stop queries; no auto-conversion to paid usage

Alternative candidate (registry §3.3):

- **Supabase PostgreSQL Free** — 500 MB database size, 50,000 monthly active users, 1 GB file storage, 5 GB egress, up to two active projects; free projects pause after one week of inactivity (weaker for always-available production core)

Decision: Cloudflare D1 Free is selected for the initial CMX Account backend, paired with Cloudflare Workers Free. Supabase PostgreSQL Free remains a migration alternative only; it is not an active failover or dual-write target. This is an owner-approved architecture direction, not evidence that a database has been created.

## 4. Data access layer design (documentation only)

- **Repository pattern:** application code accesses data through a provider-neutral repository/data-access layer; no provider-specific SQL or SDK objects leak across domain boundaries (Domain W)
- **Migrations:** schema changes managed via migrations so the application is not tightly coupled to provider-specific SQL behaviour
- **Provider-neutral IDs:** every domain entity carries an application-owned stable ID independent of provider IDs (registry principle 6)
- **Indexing and query patterns:** schema design, indexes, and query patterns must fit D1 read/write limits; write-heavy workloads must be evaluated against the 100k writes/day ceiling
- **Transactions:** transactional needs validated against the chosen provider's transaction support and limits
- **Connection handling:** serverless-friendly access model; no long-lived database connections assumed

No schema files, migration scripts, or data-access code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D25 — media database and moderation provider research
- D34 — database pooling and cache provider research
- D49 — database migration and schema provider research
- D50 — database backup and disaster recovery provider research
- Registry §3.2 — Cloudflare D1 preferred relational database candidate
- Registry §3.3 — Supabase alternative PostgreSQL candidate
- Registry §5.3 — GitHub Actions and repository security (migration CI context)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Limit | Value (D1 Free) | Architectural consequence |
|---|---|---|
| Rows read/day | 5,000,000 | Read-heavy features must be cached; hot paths stay within quota |
| Rows written/day | 100,000 | Write-heavy features (game saves, ratings) must be batched or degraded |
| Storage | 5 GB total per account; 500 MB maximum per database | Total account quota and per-database ceiling are distinct; large blobs go to object storage (Domain D) |
| Time Travel | 7 days on Free | Short-window recovery only; independent encrypted exports and restore tests remain mandatory |
| Databases | up to 10 | Multiple logical databases possible but source-of-truth should remain one |

Supabase Free pauses after one week of inactivity; this is a known weakness for an always-available production core.

## 7. Fallback and redundancy

- At least one fallback database candidate outside the primary vendor's failure domain where feasible (D10–D13)
- Do not count Turso as an independent corporate failure domain from Supabase (registry finding: Turso is part of Supabase)
- Backup strategy: automated encrypted database exports to an independent storage target (Domain M; D50)
- Never split transactional source-of-truth data across providers without a documented consistency and recovery design (registry note B6)

## 8. Release gate / verification requirements

Before the database is used as a source of truth:

- Account created and verified on the permanent Free plan (no card where possible)
- Read/write quotas confirmed at account level; load-tested against illustrative workload
- Migration strategy tested (apply, rollback)
- Backup export and independent restore test completed (Domain M)
- Provider-independent repository boundary verified (no provider-specific SQL in application code)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy)
- Consumed by Domain B (backend compute makes D1 subrequests), Domain G (jobs write to DB), Domain H/I (authz data), Domain J (notification preferences)
- Backup covered by Domain M; fallback/redundancy by Domain T; portability by Domain U

## 10. Status

Owner-approved D1 provider direction for the initial CMX Account backend (D60). Documentation only: no D1 database, schema, migration, staging data or production resource has been created or changed.

---
*End of Domain C deliverable.*
 
## 11. Owner-approved initial CMX Account database decision (D60)

Cloudflare D1 Free is selected as the canonical relational database for the initial CMX Account backend, paired with Cloudflare Workers Free.

**Important quota distinction:** the 5 GB allowance is total storage across the Cloudflare account, not the size of one database. The Free per-database maximum is 500 MB.

Published Free limits:
- 5 million rows read/day.
- 100,000 rows written/day.
- 5 GB total storage per account.
- Maximum 500 MB per individual database.
- Up to 10 databases.
- 7-day Time Travel retention.

Daily read/write quotas stop queries after exhaustion; the application must fail safely and must not silently enable paid usage. Time Travel is not a substitute for independent encrypted exports and tested restoration.

Supabase PostgreSQL Free remains a migration alternative only. It is not an active failover or dual-write target for initial CMX Login.

Official sources:
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/d1/reference/faq/
