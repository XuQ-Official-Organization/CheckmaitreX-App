# Domain T — Fallback, Redundancy and Independent Recovery Architecture

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain T of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain T defines the fallback, redundancy, and independent-recovery architecture for CheckmaîtréX: the redundancy rule, fallback qualification standards, per-service primary/fallback/recovery matrices, free-tier redundancy strategy, and release gates requiring fallback evidence before production approval.

This domain is preparation only. Production has no fallback dependencies (no runtime providers).

## 2. Current verified production state

- No external provider dependencies in production
- No fallback or recovery architecture
- Vercel provides deployment preview and rollback for the static site

## 3. Proposed redundancy direction

Rules (from provider registry D10–D13):

- **Non-negotiable redundancy rule (D10.1):** a fallback is required for every provider dependency; a named alternative is not automatically a qualified fallback
- **Redundancy levels (D10.2):** primary, fallback, independent recovery; fallbacks must satisfy the same free-only policy as the primary
- **Service-by-service matrix (D10.3):** primary, fallback and recovery documented per provider dependency (hosting, database, identity, object storage, email, etc.)
- **Free-tier redundancy strategy (D10.7):** avoid paying for idle standby; fallbacks verified on permanent-free plans where possible
- **Qualification (D13):** a named alternative is not automatically a qualified fallback; requires permanent-free eligibility, terms compatibility, sufficient quota, independent failure domain, compatible interfaces, no accidental paid overage, and a successful failover/failback test

No fallback provider is qualified yet.

## 4. Fallback and recovery design (documentation only)

- **Two fallbacks per provider dependency (D11):** minimum two fallbacks where feasible; each separately tested; each satisfying the free-only policy
- **Independent failure domain:** at least one fallback outside the primary vendor's corporate/control-plane failure domain where feasible (D10.8); do not count a second product in the same provider account as independent
- **Canonical data ownership (D10.5):** application-owned stable IDs and portable data formats so recovery can migrate providers; avoid provider-proprietary IDs as the sole application identity
- **Free-tier redundancy:** avoid paying for idle standby; fallbacks that require a paid always-on host are not zero-cost hosted fallbacks
- **Per-provider readiness record (D10.7):** every provider dependency has a readiness record covering free eligibility, quotas, card requirements, terms, fallback, and test evidence
- **Special rule for single-source datasets (D11.7):** datasets with one authoritative source have no fallback; integration only after access, permission, update schedule, attribution, and reuse terms verified (e.g., FIDE ratings)

No failover scripts, replication configs, or recovery runbooks are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D10 — Mandatory provider redundancy, fallback and independent recovery framework
- D11 — Minimum two fallbacks for every provider dependency
- D12 — Audit of fallback quality, free-tier eligibility and provider lifecycle
- D13 — Critical backbone fallback qualification (hosting, database, identity and object storage)
- D14 — Security controls, secrets, observability and CI/CD fallback audit
- Registry principle 10 — a fallback is separately tested and must satisfy the free-only policy

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Two free fallbacks | Each fallback must be permanent-free | No paid standby; fallback quotas verified independently |
| Independent failure domain | Fallback outside primary vendor's control plane | Same-account second product not counted as independent |
| Failover/failback test | Must succeed before qualification | Untested fallback is not counted |

## 7. Fallback and redundancy (per-domain summary)

| Domain | Primary candidate | Fallback approach | Independent recovery |
|---|---|---|---|
| Compute (B) | Cloudflare Workers Free | None selected yet | Static frontend degrades |
| Database (C) | Cloudflare D1 Free | Supabase/other comparison | Encrypted export to independent target (M) |
| Storage (D) | Cloudflare R2 | Cloudinary Free (conditional) | Independent backup destination (M) |
| Identity (H) | Firebase Auth / Supabase Auth | Second identity provider | Application-owned identity (U) |
| Email (J) | Resend Free | Brevo / SMTP2GO | In-app notification fallback |
| Realtime (F) | Durable Objects | Polling/SSE degraded transport | Client-side gameplay |

## 8. Release gate / verification requirements

Before any provider dependency reaches production:

- Primary provider free eligibility and quotas confirmed at account level
- At least one fallback separately tested and verified (free-only, independent failure domain where feasible)
- Failover and failback test completed and documented
- No accidental paid overage possible (hard limits configured)
- Per-provider readiness record complete (D10.7)

## 9. Relation to other domains

- Depends on Domain A (principles: free-only, independent recovery)
- Applies to all provider-consuming domains B–Q
- Backup/independent recovery target is Domain M; data portability is Domain U; cost of idle standby avoided by Domain X

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain T deliverable.*