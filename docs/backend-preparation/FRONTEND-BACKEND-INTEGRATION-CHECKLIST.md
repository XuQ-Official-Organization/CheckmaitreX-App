# Frontend-Backend Integration Checklist — CheckmaîtréX

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Applies to:** all phases, especially Phase 7 Full Integration  
**Status:** checklist only — no implementation started, no production changes  
**Preserved reference:** provider research D01-D59 and architecture deliverables domain-a … domain-y (read-only)

---

## 1. Purpose

A mandatory checklist that must be satisfied before any frontend module integrates with a backend service or external provider. This is a preparation document; no backend service, API contract, provider adapter, or production integration exists or is activated by this checklist.

## 2. Pre-integration provider checks (from PROVIDER-REGISTRY.md §10 and §B9)

Before any provider is connected, record and verify each item:

- [ ] Official pricing/free-plan documentation reviewed and linked.
- [ ] Permanent free tier confirmed; not a time-limited trial.
- [ ] No-card signup requirement verified at account creation.
- [ ] Paid billing and automatic overage disabled or unavailable.
- [ ] Exact quotas, reset windows, and quota-exhaustion behavior recorded.
- [ ] API availability, rate limits, terms, and commercial use confirmed.
- [ ] Privacy, retention, data location, and deletion requirements reviewed.
- [ ] Security model and server-side secret handling documented.
- [ ] Primary/fallback responsibilities and failure behavior defined.
- [ ] Test account or sandbox proof obtained.
- [ ] Integration tests and operational monitoring pass.
- [ ] Owner approval obtained before production connection or activation.

**No provider account is created, no provider is connected, no secret is added, and no production resource is modified.**

## 3. Per-module integration checklist

For each feature/module (Home, Play, Puzzles, Learn, Watch, More, shared features), confirm the following before marking integration `VERIFIED`:

### 3.1 API contract
- [ ] API contract (endpoints, methods, request/response schemas, status codes) documented.
- [ ] Contract reviewed against architecture deliverables domain-b … domain-q as applicable.
- [ ] Versioning and backwards-compatibility policy defined.
- [ ] Contract stored under `docs/backend-preparation/` (read-only reference, not provider research).

### 3.2 Server-side adapter
- [ ] Provider adapter implemented server-side only (Cloudflare Workers candidate); no provider credentials in frontend.
- [ ] Adapter uses least-privilege keys from approved secret store; environment separation.
- [ ] Explicit timeouts, bounded retries with backoff, idempotency where writes are possible.
- [ ] Circuit breaker for provider outage; fallback behavior does not corrupt authoritative records.
- [ ] Per-user and global rate limits enforced.
- [ ] Response schema validation and safe error mapping.
- [ ] Cache policy and freshness metadata defined.
- [ ] Data minimization, retention, and deletion behavior documented.

### 3.3 Authentication and authorization
- [ ] Authentication scope approved (Firebase Auth no-cost methods candidate or alternative).
- [ ] Canonical user ID owned by CheckmaîtréX; external provider subject IDs are linked identities only.
- [ ] Authorization enforcement documented (domain-h, domain-i).
- [ ] Session lifecycle, revocation, and account deletion defined.
- [ ] No auth secrets in frontend code, Git history, documentation, or build artifacts.

### 3.4 Persistence and data
- [ ] Data store selected (D1 primary candidate; Supabase alternative) with free-tier quotas recorded.
- [ ] Repository/data-access layer keeps application provider-neutral.
- [ ] Migrations and schema versioning defined (D34, D49, D50).
- [ ] Backup and restore path defined; independent disaster-recovery destination (unresolved gap — do not promise zero-cost DR).
- [ ] No authoritative game/rating/tournament/identity records overwritten by third-party chess-data provider without explicit verified import workflow.

### 3.5 Frontend integration
- [ ] Frontend calls backend through typed service layer, not direct provider SDKs.
- [ ] Loading, error, empty, and retry states handled in UI.
- [ ] Optimistic updates only where idempotency and rollback are defined.
- [ ] Dark-only liquid glass UI preserved; no theme regression.
- [ ] Android-first responsive behavior preserved.

### 3.6 Testing and observability
- [ ] Unit tests with mocked provider responses.
- [ ] Integration tests against approved test/sandbox accounts only.
- [ ] No load or stress tests against production without explicit approval.
- [ ] Structured logs, metrics, and error tracking (no credentials, private messages, or sensitive chess/account data).
- [ ] Uptime monitor independent of hosting provider (UptimeRobot candidate).
- [ ] Quota monitoring and hard-stop behavior (no silent overage charges).

### 3.7 CI/CD and release
- [ ] CI runs build, type checks, unit/integration tests, dependency and security scans.
- [ ] Secrets in approved GitHub/Cloudflare secret stores; never committed.
- [ ] Production deployment remains approval-gated; git deployment disabled.
- [ ] Owner approval before production connection or activation.

## 4. Module-specific integration notes

| Module | Backend directory placeholder | Primary integration concerns |
|--------|------------------------------|------------------------------|
| Home | `home` backend (.gitkeep) | Daily content is build-time bundled JSON (no runtime API required); preserve Chess Corner five-cycle rotation and daily quote localStorage no-repeat history |
| Play | `play` backend (.gitkeep) | Game moves and bot play are client-side chess engine WASM; future multiplayer/persistence pending backend contract |
| Puzzles | `puzzles` backend (.gitkeep) | Puzzle data, progression, scoring, persistence not certified; placeholder only |
| Learn | (no dedicated placeholder) | Panel completeness and persistence not certified; backend pending |
| Watch | (no dedicated placeholder) | Media source validity and playback QA pending; official embeds only |
| More | (no dedicated placeholder) | Destination/action completeness audit pending |
| Shared: Profile | `shared/profile` backend (.gitkeep) | Data persistence not certified |
| Shared: Notifications | `shared/assistant` / profile backend (.gitkeep) | Backend integration not present |
| Shared: Search | `shared/search` backend (.gitkeep) | Data source not integrated |
| Shared: Streak | `shared/streak` backend (.gitkeep) | Streak data tracking not certified |
| Shared: Assistant | `shared/assistant` backend (.gitkeep) | AI backend not implemented |

## 5. Integration gates

A module may only be marked integration `VERIFIED` when every applicable item above is complete AND:
- The architecture approval gate for its phase has passed.
- Its checkpoint is preserved.
- Owner approval is recorded.

## 6. Status summary

All integration items across all modules are `NOT STARTED`. No backend implementation exists; all backend directories contain `.gitkeep` placeholders only. This checklist does not implement or activate any integration.

---
*Checklist only — no implementation started, no production changes.*