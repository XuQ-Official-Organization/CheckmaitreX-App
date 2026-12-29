# Domain E — Edge Cache and Key-Value Store

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain E of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain E defines the edge cache and key-value store architecture for CheckmaîtréX: what is cached, where, for how long, eviction behaviour, and how the application treats KV as cache-like, eventually-consistent data rather than a source of truth.

This domain is preparation only. Production has no runtime cache.

## 2. Current verified production state

- No runtime edge cache or key-value store in production
- Static assets served by Vercel's CDN edge (part of the Vercel static-hosting deployment)
- Browser LocalStorage used only for theme preference (`cx-theme`)

## 3. Proposed edge cache / key-value direction

Candidate (from provider registry §3.5 and D15/D40):

- **Cloudflare KV** — candidate for cache-like, eventually-consistent key-value data
  - Not the source of truth for balances, ratings, game results, or transactional records
  - Free-plan quotas and workload behaviour to be confirmed before qualification
  - Do not assume Workers' free quota also describes KV

No edge-cache fallback provider is currently selected.

## 4. Edge cache / KV design (documentation only)

- **Cacheable data:** session-like, eventually-consistent, non-critical data only (e.g., cached public chess data, short-lived feature flags, rate-limit counters)
- **Not a source of truth:** balances, ratings, game results, authorization state, and transactional records must never be held only in KV
- **TTL and eviction:** every cached entry carries an explicit TTL; eviction is accepted as possible; the application must be able to rebuild cache from the source of truth (Domain C/D)
- **Provider-neutral interface:** cache reads/writes go through an adapter behind a stable application interface (Domain W); no provider-specific KV objects leak into domain logic
- **Stale-while-revalidate:** where supported, serve stale cache while refreshing in the background to stay within operation quotas
- **Edge CDN:** static assets continue to be served by the hosting platform's edge CDN; KV is an application-layer cache, not a substitute for the CDN

No cache configuration code, key schemas, or KV client code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D15 — One-million-user capacity, free-tier ceilings and scale economics (illustrative)
- D40 — CDN and edge delivery provider research
- Registry §3.5 — Cloudflare KV, Durable Objects, and Queues guidance

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| KV free-tier quotas | Unverified at account level | Cache usage must be measured; no assumption that Workers free quota covers KV |
| Eventually consistent | Read-after-write not guaranteed | Application must tolerate stale reads; no transactional state in KV |
| Operation limits | Read/write operation quotas | Hot-path caching bounded; cache refills batched |

## 7. Fallback and redundancy

- KV is a cache; its loss is acceptable because the source of truth (Domain C/D) remains available
- Per D10–D13, an independent fallback should be sought for any dependency treated as more than a cache
- Graceful degradation: if KV is unavailable, the application reads directly from the source of truth (slightly higher latency, no correctness impact)

## 8. Release gate / verification requirements

Before KV stores any application data:

- Account created and verified on the permanent Free plan (no card where possible)
- KV read/write quotas and limits confirmed at account level
- Cache-miss path (rebuild from source of truth) tested
- TTL/eviction behaviour verified against free-tier quotas
- No provider-specific KV objects in application code (Domain W)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy)
- Supports Domain B (cache API responses), Domain C (cache read-heavy DB queries), Domain K (cache public chess data)
- Durable Objects and realtime coordination are Domain F; KV is not a substitute for them

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain E deliverable.*