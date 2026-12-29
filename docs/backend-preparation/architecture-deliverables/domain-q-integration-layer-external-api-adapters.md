# Domain Q — Integration Layer and External API Adapters

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain Q of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain Q defines the integration architecture for CheckmaîtréX: how the application talks to external providers (database, storage, email, push, chess data, auth, etc.) through server-side adapters. It covers adapter design, timeouts, caching, rate limits, schema validation, and provider-independent interfaces without introducing any application code or adapter implementations.

This domain is preparation only. Production has no external API integrations.

## 2. Current verified production state

- No external API integrations in production
- No server-side adapters; all logic is client-side or build-time
- Chess engine (Stockfish WASM) runs client-side; no external chess API called

## 3. Proposed integration direction

Guiding rule (provider registry principle 7): use server-side adapters for external APIs, with timeouts, caching, rate limits, schema validation, and provider-independent interfaces.

Candidates integrated through adapters (from D01–D59): Cloudflare D1, R2, KV, Durable Objects, Queues, Workers; Firebase Auth/Supabase Auth; Resend/Brevo/SMTP2GO; Firebase Cloud Messaging; Turnstile; Lichess API; Chess.com PubAPI; PostHog/Sentry.

No adapter code, client SDKs, or provider implementations are included in this deliverable.

## 4. Integration layer design (documentation only)

- **Server-side adapters only:** external API calls originate from the backend (Workers), never directly from the frontend; frontend calls the application's own API, which calls providers server-side
- **Provider-independent interfaces:** each provider has an adapter implementing a stable, provider-independent application interface; domain code depends on the interface, not on provider-specific SDKs or data models
- **Timeouts:** every outbound provider call carries an explicit timeout; adapters must not block indefinitely
- **Caching:** provider responses cached where appropriate to stay within free quotas and reduce latency; cache TTL and invalidation defined per provider
- **Rate limits:** adapters enforce per-provider rate limits and backoff (e.g., Lichess one request at a time, 1-minute wait after HTTP 429; Chess.com serial access and caching)
- **Schema validation:** provider responses validated against expected schemas before use; malformed responses rejected safely
- **Circuit breaker / graceful degradation:** when a provider is unavailable or over quota, the adapter fails safely; dependent features degrade rather than fail the whole request
- **No provider-proprietary IDs as sole identity:** application-owned stable IDs used internally; provider IDs mapped at the adapter boundary (Domain W/H)
- **Secrets:** provider credentials accessed only from approved secret stores at runtime; never in code, docs, or frontend

No adapter implementations, provider SDK imports, or API client code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

All provider candidates from D01–D59 are accessed through this integration layer:

- Compute/storage: D33, D25/D34/D49/D50, D10/D13.5/D27/D35/D50, D15, D40, D16/D41/D42
- Identity/communications: D37/A3, D44/D45/D46/D47/D43
- Chess data: D9.1/D9.2/D9.3
- Observability/security: D15/A5/D39, D14/D29/D33
- Registry §7 — integration guardrails (provider-neutral interfaces, application-owned stable IDs)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Per-provider quotas | Each provider has separate free allowances | Adapters track usage per provider; no assumption that one provider's free quota covers another |
| 50 subrequests/Worker invocation | Domain B limit | Adapter call counts bounded per request; batching and caching essential |
| Timeouts | Explicit per-call timeout | Slow providers fail fast; dependent features degrade |

## 7. Fallback and redundancy

- Every provider dependency has an independently tested fallback or a graceful degradation path (D10–D13)
- A fallback is not automatically a second production dependency; it is separately tested and must satisfy the free-only policy
- Adapter-level fallback: primary provider fails over to fallback adapter or degraded mode without exposing provider errors to the client

## 8. Release gate / verification requirements

Before any provider integration is used in production:

- Adapter implemented against a provider-independent interface (Domain W)
- Timeouts, caching, rate limits, and schema validation verified
- Circuit breaker / graceful degradation tested
- Provider credentials in approved secret stores only
- No provider-specific SDK objects in domain/frontend code
- Fallback separately tested

## 9. Relation to other domains

- Depends on Domain A (principles: server-side adapters, provider-independent interfaces), Domain W (domain boundaries)
- Enables Domain B (backend compute calls providers), Domain C (database adapter), Domain D (storage adapter), Domain F (realtime adapter), Domain G (jobs adapter), Domain H (auth adapter), Domain J (communications adapter), Domain K (chess data adapter)
- Provider registry D01–D59 is the source of provider candidates accessed through this layer

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain Q deliverable.*