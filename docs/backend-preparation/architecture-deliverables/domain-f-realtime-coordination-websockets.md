# Domain F — Realtime Coordination and WebSockets

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain F of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain F defines the realtime coordination architecture for CheckmaîtréX: WebSocket or realtime transport, per-game/session state, matchmaking, presence, and live updates. It covers how stateful realtime workloads are hosted and what provider candidates exist, without introducing any application code.

This domain is preparation only. Production has no realtime server; all gameplay is client-side (WebAssembly chess engine).

## 2. Current verified production state

- No realtime server, WebSocket endpoint, or presence service in production
- Chess gameplay is client-side via Stockfish WASM (`crates/chess-core`, `crates/chess-wasm`)
- Multiplayer, friend play, tournaments, and live gameplay are not certified end-to-end (per IMPLEMENTATION-COVERAGE.md)

## 3. Proposed realtime coordination direction

Candidates (from provider registry §3.5 and D16/D41/D42):

- **Cloudflare Durable Objects** — candidate for per-game/session coordination, matchmaking state, WebSocket coordination, and other stateful realtime workloads
  - Confirm exact free allowance and WebSocket architecture before qualification
  - Conditional until Durable Objects free-plan quotas are confirmed
- **Supabase Realtime** — alternative realtime candidate (registry §2)
- **Cloudflare Queues** — for asynchronous realtime-related work (email dispatch, notification fan-out); see Domain G

No realtime provider is selected.

## 4. Realtime design (documentation only)

- **Stateful coordination:** Durable Objects as the stateful coordinator for per-game/session state; a single Durable Object per game/session where the workload fits free quotas
- **WebSocket handling:** WebSocket connections terminate at the coordination layer; message rates and connection counts bounded by free-tier allowances
- **Client-side engine remains authoritative:** the chess engine and game rules run client-side (WASM); the server coordinates state and relays moves, it does not re-derive game outcomes as the sole authority
- **Provider-neutral interface:** realtime send/subscribe operations go through an adapter behind a stable application interface (Domain W); no provider-specific WebSocket SDK objects leak into domain logic
- **Connection limits:** concurrent connections and messages per minute bounded; excess connections queued or rejected safely, never silently billed
- **Fallback transport:** polling or server-sent events considered as a degraded transport if WebSockets are unavailable or over quota

No Durable Object bindings, WebSocket handlers, or realtime client code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D16 — Messaging, push, realtime and job-provider catalog (provider research only)
- D41 — Realtime communication provider research
- D42 — Voice, video and live streaming provider research
- Registry §3.5 — Cloudflare Durable Objects candidate
- Registry §2 — Realtime coordination: Cloudflare Durable Objects / Supabase Realtime

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Durable Objects free allowance | Unverified at account level | Concurrent games/sessions bounded; matchmaking capacity measured before launch |
| WebSocket connections | Provider-specific concurrent-connection limits | Connection ceiling enforced; excess connections rejected or degraded |
| Messages/second | Provider-specific message-rate limits | Message rate throttled; non-critical live updates dropped under load |
| Storage per Durable Object | State-size limits | Game/session state kept small; history offloaded to object storage or database |

## 7. Fallback and redundancy

- At least one independent fallback realtime path sought before production qualification (D10–D13)
- Degraded transport: if realtime is unavailable, the client falls back to periodic polling or stale-cache reads; gameplay remains playable client-side
- Realtime is never the only path to game state; the source of truth (Domain C/D) remains available

## 8. Release gate / verification requirements

Before realtime coordination is used in production:

- Account created and verified on the permanent Free plan (no card where possible)
- Durable Objects/WebSocket quotas confirmed at account level; concurrent-session load tested
- WebSocket auth and authorization enforced at the edge (Domains H/I)
- Degraded-transport behaviour tested
- No provider-specific realtime SDK objects in application code (Domain W)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy, static-first)
- Consumed by Domain K (live chess moves relayed), Domain J (notification fan-out via Queues)
- KV (Domain E) is cache, not realtime coordination; Durable Objects provide the stateful layer

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain F deliverable.*