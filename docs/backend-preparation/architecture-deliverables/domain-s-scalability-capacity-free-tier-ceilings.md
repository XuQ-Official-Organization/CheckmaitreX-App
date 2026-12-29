# Domain S — Scalability, Capacity Planning and Free-Tier Ceilings

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain S of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain S defines the scalability and capacity architecture for CheckmaîtréX: free-tier ceilings that matter at scale, illustrative workload scenarios (not forecasts), capacity modelling, and load-test gates. It covers how the architecture stays within permanent-free limits as it grows, without introducing any application code or capacity forecasts.

This domain is preparation only. Production is a static site with trivial CDN scaling and no runtime capacity concerns.

## 2. Current verified production state

- Pure static application scales trivially with CDN (Vercel)
- No backend capacity concerns (no runtime APIs)
- Content expansion via JSON build-time bundles (Chess Corner, Daily Quotes)
- Build-time data only; requires rebuild to update content

## 3. Proposed scalability and capacity direction

Guidance (from provider registry D15):

- **"One million users" is not a workload specification** — capacity planning must start from a concrete workload specification (requests/sec, concurrent users, write volume), not a user count
- **Free-tier ceilings that matter at one-million scale:** D1 requests/day (100k), D1 rows read/write (5M/100k), R2 storage/operations/egress, KV operations, Durable Objects concurrent sessions, Firebase MAU, email monthly/daily caps
- **Firebase distinction:** account count, active users, and rate limits are distinct; Spark plan has per-service limits
- **Illustrative workload scenarios** are not forecasts; used only to size free-tier headroom
- **Architecture direction for one-million-user target:** keep workloads client-side where possible; cache aggressively; degrade non-critical features when quotas near exhaustion

No capacity forecast or scaling target is committed in this deliverable.

## 4. Scalability and capacity design (documentation only)

- **Static-first:** build-time JSON content and CDN delivery scale without backend capacity; runtime backend added only for capabilities that genuinely require it
- **Client-side compute:** chess analysis and game logic remain client-side (WASM Stockfish); server-side CPU-heavy work avoided within the 10 ms Worker CPU budget
- **Caching:** aggressive caching at edge (Domain E/CDN) and application layer to protect origin and provider quotas
- **Quota headroom:** every provider's free-tier ceiling measured at account level; features designed to operate well below ceiling with headroom for growth
- **Graceful degradation:** when a free quota is nearing exhaustion, non-critical features stop, queue, or degrade safely; never silently incur charges
- **Capacity model and load-test gates:** a documented capacity model and load-test gates required before scaling claims (D15.6)
- **No pay-as-you-go:** automatic overage never enabled; hard limits and quota alerts configured

No load-test scripts, capacity models, or scaling targets are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D15 — One-million-user capacity, free-tier ceilings and scale economics
- D39 — Search and vector retrieval provider research (search capacity context)
- Registry §5.1 — PostHog (1M events/month free allowance)
- Registry §3.1 — Cloudflare Workers (100k requests/day, 10 ms CPU)
- Registry §3.2 — Cloudflare D1 (5M rows read/day, 100k rows written/day)
- Registry §3.4 — Cloudflare R2 (storage, operations, egress quotas)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits (illustrative ceilings)

| Provider/resource | Free ceiling | Scalability implication |
|---|---|---|
| Cloudflare Workers requests/day | 100,000 | API traffic measured; degrade non-critical features near quota |
| Workers CPU/invocation | 10 ms | CPU-heavy work stays client-side |
| D1 rows read/write/day | 5M reads / 100k writes | Read-heavy cached; writes batched |
| D1 storage | 5 GB | Large blobs to object storage |
| Firebase MAU | 50,000 (Supabase comparison) / Spark no-cost Auth | MAU ceiling measured before identity launch |
| Resend email/month | 3,000 | Transactional email low-volume only |

These are published free-plan figures, not commitments; verify at account level before relying on them.

## 7. Fallback and redundancy

- Capacity is not a provider dependency with a technical fallback; instead, design within ceilings and degrade gracefully
- If a provider's free ceiling is a hard blocker, re-evaluate the provider or the feature scope (do not switch to paid)
- Degraded mode keeps static content and client-side gameplay available

## 8. Release gate / verification requirements

Before claiming scalability or launching backend-dependent features:

- Concrete workload specification defined (not a user-count target)
- Every provider's free-tier ceiling confirmed at account level
- Capacity model documented; load-test gates established (D15.6)
- Graceful degradation tested at quota-exhaustion boundaries
- No paid plan or automatic overage enabled

## 9. Relation to other domains

- Depends on Domain A (principles: free-only, graceful degradation)
- Consumed by Domain B (Worker request/CPU budget), Domain C (D1 read/write quotas), Domain D (R2 quotas), Domain H (Firebase MAU), Domain J (email daily caps)
- Backup storage counts toward quotas (Domain M); cost governed by Domain X

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain S deliverable.*