# Domain W — Domain Boundaries, Adapter Pattern and Provider-Neutral Interfaces

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain W of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain W defines the boundary and integration pattern for CheckmaîtréX backend architecture: how domain logic is separated from provider-specific concerns, how adapters translate between application models and provider models, and how the application remains provider-independent. It covers the boundary design without introducing any application code or adapter implementations.

This domain is preparation only. Production has no backend domain boundaries or adapters.

## 2. Current verified production state

- No backend domain layer, adapters, or provider interfaces in production
- All logic is frontend/client-side or build-time; no provider calls

## 3. Proposed boundary and adapter direction

Rules (from provider registry principles 6, 7, 9 and sections 2, 8, 10):

- **Provider-independent interfaces** (principle 7): server-side adapters for external APIs with timeouts, caching, rate limits, schema validation, and provider-independent interfaces
- **Application-owned stable IDs** (principle 6): every domain entity carries an application-owned stable ID independent of provider IDs
- **Open standards and portable data** (principle 8): prefer open standards and portable data formats; avoid provider-proprietary user IDs or data models as the application's only identity
- **Provider-neutral domain/service boundaries** (registry finding): keep provider-neutral domain/data-access boundaries with explicit export/import mappings
- **A provider must never decide authorization** (registry notification guidance): authorization remains application-owned; providers are advisory at most

No interfaces, adapters, or boundary code are included in this deliverable.

## 4. Domain boundary and adapter design (documentation only)

- **Layering:** application domain layer (business rules, application-owned models) depends only on port/interfaces; adapter layer translates between domain model and provider model; provider SDKs confined to the adapter layer
- **Ports and adapters:** each provider dependency has a port (application-defined interface) and one or more adapters (provider implementations); switching providers changes only the adapter
- **No provider SDK leakage:** provider-specific SDK objects, types, or IDs do not cross domain boundaries; frontend never calls providers directly
- **Explicit export/import mappings:** documented mappings between application canonical model and each provider's model; mappings versioned with the adapter
- **Stable identifiers:** application-generated UUIDs or similar stable IDs used as canonical references; provider IDs stored as attributes at the adapter boundary
- **Schema at the boundary:** input validated and output normalized at the adapter boundary; malformed provider data rejected before reaching the domain layer

No TypeScript interfaces, adapter classes, or provider SDK imports are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- Registry principle 6 — application-owned stable ID independent of provider IDs
- Registry principle 7 — server-side adapters; timeouts, caching, rate limits, schema validation; provider-independent interfaces
- Registry principle 8 — open standards and portable data formats; avoid provider-proprietary IDs as sole identity
- Registry section 3 — provider-neutral domain/data-access boundaries with explicit export/import mappings
- Registry section 6 (notification) — a provider must never decide authorization or expose private content to an unauthorized recipient

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Adapter per provider | Each provider needs its own adapter | Adapter count bounded to integrated providers; no adapter for unused providers |
| Provider model drift | Provider schemas change independently of application | Versioned mappings isolate the domain layer from provider model changes |
| Identity mapping | Provider user IDs are attributes, not canonical IDs | Application identity stable across provider changes |

## 7. Fallback and redundancy

- Provider-neutral boundaries make fallback practical: switching to a fallback provider is an adapter change, not a domain-model change
- Fallback adapters are separately tested (Domain T) and satisfy the free-only policy
- Losing the primary provider does not corrupt application data; canonical model and IDs are application-owned

## 8. Release gate / verification requirements

Before any provider integration reaches production:

- Port/interface defined for the provider dependency; domain code depends only on the port
- Adapter implements timeouts, caching, rate limits, schema validation
- Application-owned stable IDs used; provider IDs isolated to the adapter
- Export/import mappings documented and versioned
- No provider-specific SDK objects in domain or frontend code

## 9. Relation to other domains

- Depends on Domain A (principles 6, 7, 8), Domain Q (integration layer)
- Applies to all provider-consuming domains B–Q (the boundary pattern is how they remain provider-independent)
- Enables Domain T (fallback via adapter swap) and Domain U (portability via canonical model)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain W deliverable.*