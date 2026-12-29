# Domain A — Architecture Overview, Principles and Constraints

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain A of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain A establishes the top-level backend architecture for CheckmaîtréX: the organising principles, non-negotiable constraints, stack direction, and the relationship between the static production frontend and the proposed backend preparation. It is the entry point for all other architecture domains (B–Y) and provides the traceability anchor used by Domain Y.

This domain is intentionally technology-agnostic where possible, and provider-specific only where the provider registry (D01–D59) has already established a research-backed candidate. No provider is approved for production integration; all candidates remain "research-backed" or "conditional" pending account-level verification.

## 2. Current verified production state

The production application is a pure static frontend:

- Branch: `main`, verified commit `2dab00b404bd1816fc804b38529ca1840ba7ca70`
- Platform: Vercel free tier (https://checkmaitrex.vercel.app)
- Stack: Vite 6.4.6, React 19, React Router DOM 7.1.1, Tailwind CSS 4.1.0, TypeScript ~5.7.2
- Build output: `dist/`; SPA fallback and asset rewrites in `vercel.json`
- No runtime backend/API; no database; no external API integrations in production
- Client-side chess engine via WebAssembly (`crates/chess-core`, `crates/chess-wasm`)
- Build-time data only (JSON daily quotes, Chess Corner libraries)
- Theme persisted in LocalStorage (`cx-theme`); dark-only design

## 3. Proposed backend direction (preparation only)

The backend preparation branch investigates adding a lightweight backend behind the static frontend, under these constraints:

- Preferred backend compute: Cloudflare Workers Free (edge-oriented, 100k requests/day, 10 ms CPU, 128 MB memory)
- Preferred relational database: Cloudflare D1 Free (5M rows read/day, 100k rows written/day, 5 GB storage)
- Object storage candidate: Cloudflare R2
- Policy: permanent free plans only; no payment card; no paid add-ons or automatic overage; hard limits and graceful degradation

These candidates come from the provider registry D01–D59 (see section 5) and remain unverified at account level.

## 4. Architecture principles

1. **Documentation first:** This mission produces architecture documentation only. No application code, backend runtime, provider integration, or secrets are introduced by these deliverables.
2. **Provider-neutral boundaries:** Application logic must not depend on provider-specific SDKs or IDs; adapters sit behind stable interfaces (see Domain W).
3. **Free-only:** Every provider candidate must satisfy the permanent-free, no-card policy before selection (provider registry section 1).
4. **Graceful degradation:** When a free quota is exhausted, non-critical features stop, queue, or degrade safely; they never silently incur charges.
5. **Independent recovery:** At least one fallback per provider dependency must reside outside the primary vendor's corporate/control-plane failure domain where feasible (D10–D13).
6. **Static-first where possible:** Build-time JSON content remains the default; runtime backend is added only for capabilities that genuinely require it (auth, persistence, realtime).
7. **No production changes:** Branch `main` and commit `2dab00b4` remain unchanged; all work is on `docs/backend-provider-preparation`.

## 5. Provider registry references (reuse D01–D59, no duplicated research)

Provider candidates for the backbone domains are catalogued in `docs/backend-preparation/PROVIDER-REGISTRY.md` and its addenda (A1–A9, B1–B7, D1–D16). This domain references them by identifier only:

- Compute/API runtime: D33 (API gateway and traffic routing), Cloudflare Workers (registry §3.1)
- Relational database: D25, D34, D49, D50; Cloudflare D1 (§3.2), Supabase (§3.3)
- Object storage: D10, D13.5, D27, D35, D50; Cloudflare R2 (§3.4)
- Edge/KV: D15 (capacity), D40 (CDN and edge delivery); Cloudflare KV (§3.5)
- Realtime: D16, D41, D42; Cloudflare Durable Objects (§3.5)
- Jobs: D48 (scheduled jobs and workflow); Cloudflare Queues (§3.5)
- Identity: D37 (authentication and identity); Firebase Auth (§4.1)
- Communications: D44 (transactional email), D46 (push), D47 (in-app notification)
- Security/CI: D14 (security controls and CI/CD fallback audit); Turnstile (§4.2)
- Observability: D15, D39; PostHog (§5.1), Sentry/Cloudflare logs (§5.2)

No provider research is repeated in this document. See the registry for provider names, free allowances, assessments, and sources.

## 6. Non-negotiable constraints (from provider registry §1)

| Constraint | Implication for Domain A |
|---|---|
| Permanent free plans only | No paid plan, add-on, or pay-as-you-go may be enabled |
| No payment card preferred | Card-required providers are marked unverified, not connected |
| Hard limits and quota alerts | Every provider integration must configure limits, throttling, alerts |
| Quota exhaustion = safe stop/queue/degrade | No silent overage charges |
| No secrets in docs/frontend/Git | Provider credentials live only in approved secret stores |
| Server-side adapters with timeouts/caching/rate limits | Backend adapters are provider-independent interfaces |
| Open standards and portable data | Avoid provider-proprietary IDs as the sole application identity |

## 7. Relation to other domains

Domain A is the parent of B–Y:

- Domains B–G: infrastructure and data plane (compute, database, storage, cache, realtime, jobs)
- Domains H–J: identity, access, and communications plane
- Domain K: chess-specific game/data services
- Domains L–R: operational concerns (search, backup, security, observability, CI/CD, integration, residency, capacity)
- Domains S–Y: governance, redundancy, portability, release gates, boundaries, cost, and traceability

## 8. Release gate / verification

- No provider may be connected, tested, or treated as production-ready until account access, API quotas, security settings, and application behaviour are verified.
- These architecture deliverables are reviewed for internal consistency and traceability to D01–D59; they are not evidence of integration.

## 9. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain A deliverable.*