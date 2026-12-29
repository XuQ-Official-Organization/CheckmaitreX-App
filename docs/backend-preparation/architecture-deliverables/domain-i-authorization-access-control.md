# Domain I — Authorization and Access Control

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain I of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain I defines the authorization and access-control architecture for CheckmaîtréX: what authenticated users may do, role and permission model, resource-level access checks, and how authorization is enforced centrally at the backend edge. It covers the authorization design and candidate providers without introducing any application code.

This domain is preparation only. Production has no authorization or user persistence.

## 2. Current verified production state

- No authorization or access control in production
- No users, roles, or permissions
- All routes and features are publicly accessible on the static frontend

## 3. Proposed authorization direction

Candidate (from provider registry D38):

- **D38 — Authorization and policy provider research** — candidate authorization/policy providers evaluated against the free-only policy; no provider selected yet

Decision approach: authorization is enforced by application logic and the backend adapter layer, not delegated to a provider that decides authorization on the application's behalf (registry principle: a provider must never decide authorization). Where a policy provider is used, it is advisory and its decisions are re-validated by the application.

## 4. Authorization design (documentation only)

- **Central enforcement:** authorization checks occur at the backend edge (Workers) before business logic or provider calls; the frontend never enforces authorization for security-sensitive actions
- **Application-owned model:** roles, permissions, and resource ownership are defined and owned by the application; provider identities are mapped to application user IDs through the Domain H adapter
- **Provider-neutral:** authorization logic does not depend on provider-specific permission models or SDK objects (Domain W); any external policy provider is an optional advisory input
- **Resource-level checks:** access to games, profiles, exports, and media is checked against the requesting user's ownership or granted role
- **Least privilege:** API endpoints expose only the operations the caller is authorized to perform; data returned is filtered to what the caller may see
- **Quiet hours / preferences:** user notification and data preferences are stored as application-owned records and respected by authorization-aware delivery (Domain J)

No role definitions, permission code, or access-check middleware are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D38 — Authorization and policy provider research
- Registry §6 (notification architecture recommendation) — provider must never decide authorization or expose private content to an unauthorized recipient
- Registry principle 7 — server-side adapters with schema validation and provider-independent interfaces

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Authorization evaluated per request | Backend CPU/subrequest budget (Domain B) | Complex permission checks must stay within 10 ms CPU and 50 subrequest limits |
| Policy provider free quota | Unverified at account level | If an external policy provider is used, its call volume is bounded and cached |
| Role/permission storage | Database write/read quotas (Domain C) | Authorization state stored as application-owned records within D1 free limits |

## 7. Fallback and redundancy

- Authorization is application-owned; loss of any external policy provider does not break authorization (application falls back to its own role model)
- Per D10–D13, an independent fallback is sought where an external authorization dependency is introduced
- Degraded mode: if authorization cannot be evaluated, requests fail closed (denied) rather than silently granted

## 8. Release gate / verification requirements

Before authorization protects any production resource:

- Role and permission model defined and documented
- Central enforcement at the backend edge tested (deny-by-default)
- Provider-independent interface verified (no provider-specific authz objects in code)
- Fail-closed behaviour tested when authorization cannot be evaluated
- No secrets or authorization logic in frontend code

## 9. Relation to other domains

- Depends on Domain H (authentication establishes identity that authorization acts on)
- Consumed by Domain B (edge enforcement), Domain C (resource records), Domain J (user-bound data), Domain K (game access)
- Bot/abuse entry protection is Domain N, separate from authorization

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain I deliverable.*