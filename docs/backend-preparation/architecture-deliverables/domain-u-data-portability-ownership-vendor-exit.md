# Domain U — Data Portability, Ownership and Vendor Exit Strategy

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain U of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain U defines the data portability, ownership, and vendor-exit architecture for CheckmaîtréX: application-owned stable IDs, portable data formats, export/import mappings, avoiding provider lock-in, and the ability to migrate away from any provider without data loss. It covers the portability design without introducing any application code.

This domain is preparation only. Production has no user data to export or migrate.

## 2. Current verified production state

- No user data, no database, no runtime state in production
- Content source files (JSON quotes, Chess Corner) are managed in the GitHub repository and portable by nature
- No provider lock-in (no external providers in runtime)

## 3. Proposed data portability direction

Rules (from provider registry principles 8, 9 and D10.5/D11):

- **Open standards and portable data formats** (principle 8): prefer open standards and portable data formats; avoid making a provider's proprietary user ID or data model the application's only identity
- **Canonical data ownership (D10.5):** explicit export/import mappings between application data and provider data; provider-native formats are an interchange format, not the application's canonical model
- **Provider-neutral boundaries (Domain W):** adapters translate between application model and provider model; migrating providers changes the adapter, not the application data model
- **Account export:** identity and user data must be exportable from the identity provider (Domain H) to support vendor exit

No export/import code, migration scripts, or data-format definitions are included in this deliverable.

## 4. Data portability design (documentation only)

- **Application-owned stable IDs:** every domain entity carries an application-owned stable ID independent of provider IDs (principle 6); provider IDs stored only at the adapter boundary
- **Portable canonical model:** users, games, ratings, content, and preferences modelled in application-owned formats (JSON/SQL schema controlled by the application)
- **Export/import mappings:** explicit, documented mappings from each provider's data model to the application canonical model and back; mappings versioned with the adapter
- **No lock-in by design:** business logic never depends on a provider-specific feature that cannot be replicated or migrated; provider-proprietary IDs and data models are isolated to adapters (Domain W)
- **Vendor exit path:** for every integrated provider, a documented exit path exists: export data, repoint adapter to an alternative or self-hosted equivalent, re-import; exit tested before production reliance
- **Data residency and retention alignment:** export and retention consistent with Domain R; encrypted exports consistent with Domain M

No migration code, export formats, or provider import logic are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D10.5 — Canonical data ownership and provider portability
- Registry principle 6 — application-owned stable ID independent of provider IDs
- Registry principle 8 — open standards and portable data formats; avoid provider-proprietary IDs as sole identity
- Registry principle 9 — verify terms of service, licensing, privacy, retention, attribution, commercial-use permissions before integration

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Export availability | Provider free-tier may restrict export volume/frequency | Export paths designed within free allowances; full export possible on demand within limits |
| Provider-proprietary formats | Not the application canonical model | Adapter translation cost bounded; no application logic on provider formats |
| Account export (identity) | Provider-specific export features | Identity export verified as part of provider selection (Domain H) |

## 7. Fallback and redundancy

- Portability is itself a redundancy control: ability to switch providers reduces reliance on any single provider's continuity
- Exit path tested with realistic data volumes; re-import validated for integrity
- No provider is treated as irreplaceable; critical data remains recoverable outside the provider

## 8. Release gate / verification requirements

Before any provider holds application data:

- Application-owned stable IDs in use; provider IDs isolated to adapters
- Canonical data model documented; export/import mappings defined for each provider
- Export path tested for each provider holding data
- Vendor exit path documented (export → repoint adapter → re-import)
- Provider terms (licensing, commercial use, data ownership) verified

## 9. Relation to other domains

- Depends on Domain A (principles 6, 8, 9), Domain W (provider-neutral boundaries)
- Applies to all provider-consuming domains B–Q (identity H, database C, storage D, communications J, chess data K)
- Vendor exit supported by Domain T (fallback/recovery) and Domain M (backup); compliance context from Domain R

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain U deliverable.*