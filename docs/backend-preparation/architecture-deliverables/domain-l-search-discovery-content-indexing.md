# Domain L — Search, Discovery and Content Indexing

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain L of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain L defines the search and discovery architecture for CheckmaîtréX: how users, games, articles, and learning content are found, the default search approach, conditions for introducing a separate search engine, and candidate providers. It covers search design without introducing any application code.

This domain is preparation only. Production has no runtime search service.

## 2. Current verified production state

- No search service or search index in production
- Content (daily quotes, Chess Corner) is build-time JSON; discovery is via static navigation, not search
- No full-text search over users, games, or articles

## 3. Proposed search direction

Default direction (from provider registry §7.1):

- **Database-native full-text search first** — search users, games, articles, and learning content using the relational database's native full-text search; introduce a separate search engine only after measured needs justify it
- **Meilisearch Community Edition** — open source (MIT), self-hostable, but self-hosting still requires compute and operations; Meilisearch Cloud is paid after trial and does not satisfy permanent-free-only
- **Decision:** do not select Meilisearch Cloud; revisit self-hosted Community Edition only if an eligible free compute host and operational plan are verified

No search provider is selected.

## 4. Search design (documentation only)

- **Default: database-native full-text search** — the relational database (Domain C) is the first search index; no separate search service until measured need
- **Provider-neutral:** search queries go through an adapter behind a stable application interface (Domain W); no provider-specific search SDK objects in domain logic
- **Relevance and ranking:** simple, deterministic ranking first; sophisticated relevance only if measured need justifies operational cost
- **Index freshness:** search index reflects source-of-truth data; rebuild or reindex strategy defined if a separate engine is introduced
- **Privacy:** do not index message contents, private game chat, passwords, tokens, or unnecessary personal data (registry guidance for analytics applies by analogy to search)
- **Rate limits:** search endpoints rate-limited to protect database read quotas (Domain C)

No search indexes, analyzers, queries, or provider SDK code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D39 — Search and vector retrieval provider research
- Registry §7.1 — Search: database-native full-text search first; self-hosted Meilisearch Community only after hosting and quota review

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Database-native search | Shares D1 read quota (5M rows/day) | Search queries counted against read budget; cached results for hot queries |
| Separate search engine | No permanent-free managed option verified | No separate search service until a free self-hosted option with compute is verified |
| Index operations | Write/read quotas | Reindexing bounded; not performed on every write |

## 7. Fallback and redundancy

- Database-native search degrades gracefully: if search is unavailable or over quota, discovery falls back to static navigation and curated content
- No separate search provider dependency means no search-specific fallback required at this stage
- If a separate engine is later introduced, per D10–D13 at least one independent fallback sought

## 8. Release gate / verification requirements

Before search is offered over application data:

- Database-native full-text search prototype validated against read quotas
- Search rate limits configured to protect database quotas
- Privacy review: no sensitive or personal data indexed
- No provider-specific search objects in application code (Domain W)
- Measured need documented before any separate search engine is considered

## 9. Relation to other domains

- Depends on Domain C (database-native search shares the relational store)
- Consumed by Domain K (chess content discovery), Domain B (search API endpoints)
- Search is not a substitute for the content inventory/navigation (frontend concern)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain L deliverable.*