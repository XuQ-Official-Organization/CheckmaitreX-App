# Domain B — Backend Compute and API Entry Points

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain B of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain B defines the backend compute layer and API entry points for CheckmaîtréX: where server-side logic runs, how HTTP requests are received and routed, invocation limits, and how the backend integrates with the static frontend. It covers the API surface shape, request lifecycle, timeouts, payload limits, and the preferred compute provider, without introducing any application code.

This domain is preparation only. The production application remains a static Vercel deployment with no runtime backend.

## 2. Current verified production state

- Production frontend: static site on Vercel free tier (commit `2dab00b4` on `main`)
- No runtime backend or API routes exist in production
- Client-side logic (chess engine WASM, localStorage) runs in the browser
- Build-time JSON content served as static assets

## 3. Proposed backend compute direction

Preferred candidate (from provider registry §3.1 and D33):

- **Cloudflare Workers Free** — preferred backend compute candidate
  - 100,000 Worker requests per day
  - 10 ms CPU time per invocation
  - 128 MB memory per invocation
  - 50 subrequests per invocation
  - Request and CPU limits stop execution; they do not auto-convert to paid usage

Assessment: preferred for an edge-oriented backend, but not a promise that every workload fits the Free plan. Long-running analysis, CPU-heavy chess processing, and large synchronous tasks must remain client-side (WebAssembly chess engine) or be evaluated separately.

No fallback compute provider is currently selected (registry §2: "Backend compute — Cloudflare Workers Free / None selected").

## 4. API entry point design (documentation only)

- **Entry point:** one or more Cloudflare Workers serving as API entry points behind a stable path prefix (e.g., `/api/...`)
- **Request handling:** each HTTP request is a separate Worker invocation; no long-running server processes
- **Subrequest budget:** 50 subrequests per invocation constrains outbound provider calls (database, storage, email, etc.); provider adapters must batch or cache where possible
- **Timeouts:** every outbound provider call must carry an explicit timeout; Workers must not block indefinitely
- **Payload limits:** request/response sizes must respect Workers and downstream provider limits; large payloads (game exports, media) are routed to object storage, not the API
- **Validation:** request validation and authorization enforcement occur at the Worker edge before reaching business logic or providers
- **CORS/origin:** static frontend on `checkmaitrex.vercel.app` calls the Worker API; CORS must be configured for that origin only

No route definitions, handler code, or middleware are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D33 — API gateway and traffic routing research
- D15 — One-million-user capacity, free-tier ceilings and scale economics (illustrative, not a forecast)
- D40 — CDN and edge delivery provider research
- Registry §3.1 — Cloudflare Workers preferred backend compute candidate

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Limit | Value (Workers Free) | Architectural consequence |
|---|---|---|
| Requests/day | 100,000 | API traffic must be measured; non-critical features degrade when near quota |
| CPU/invocation | 10 ms | CPU-heavy chess analysis must stay client-side (WASM Stockfish) |
| Memory/invocation | 128 MB | Limits in-memory caching and payload buffering |
| Subrequests/invocation | 50 | Bounded number of outbound provider calls per request |

CPU-heavy chess processing remains client-side via Stockfish WASM; the backend does not replicate engine analysis server-side.

## 7. Fallback and redundancy

- No fallback compute provider selected in the registry; Workers is a single candidate for this domain
- Per D10–D13, at least one independent fallback should be sought before production qualification
- Graceful degradation: if the Worker API is unavailable, the static frontend continues serving build-time content; features requiring the backend degrade gracefully

## 8. Release gate / verification requirements

Before any Worker is connected as a production API entry point:

- Account created and verified on the permanent Free plan (no card where possible)
- Request/CPU quotas confirmed at account level
- CORS and domain routing tested against `checkmaitrex.vercel.app`
- Failover/degradation behaviour tested when the API is unreachable
- No secrets committed; API credentials stored only in approved secret stores

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy, static-first)
- Feeds Domain C (database access via Workers subrequests), Domain D (object storage), Domain F (realtime/Durable Objects), Domain G (jobs/Queues)
- Provider-neutral adapter boundary defined in Domain W; integration adapters in Domain Q

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain B deliverable.*