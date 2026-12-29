# Domain O — Observability, Monitoring, Alerting and Error Tracking

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain O of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain O defines the observability architecture for CheckmaîtréX: infrastructure visibility, API errors, database failures, queue backlog, realtime disconnects, provider rate limits, quota exhaustion, error tracking, and uptime checks. It covers monitoring design and candidate providers without introducing any application code or sending private data.

This domain is preparation only. Production observability is limited to the hosting platform's built-in logs and analytics.

## 2. Current verified production state

- Observability limited to Vercel built-in logs and analytics for the static deployment
- No application error tracking, no uptime checks, no alerting
- No backend/API errors to observe (no runtime backend)

## 3. Proposed observability direction

Candidates (from provider registry §5.2, D15, A5, D39):

- **Cloudflare built-in logs and analytics** — evaluated first for infrastructure visibility (requests, errors, edge events)
- **Sentry Free or Firebase Crashlytics** — error tracking candidates, not yet verified for the no-card/permanent-free requirement; confirm free quota and card/billing requirements
- **PostHog Free** — product analytics candidate (1M events/month, 5,000 session recordings); privacy-conscious after event minimization, consent, retention, and data-region review; do not send message contents, private game chat, passwords, tokens, or unnecessary personal data
- **Cloudflare Web Analytics** — basic web metrics candidate

No observability provider is selected.

## 4. Observability design (documentation only)

- **First-party first:** Cloudflare's built-in logs and analytics evaluated before third-party observability; hosting-platform metrics cover request and edge behaviour
- **What to monitor:** API errors, database failures, queue backlog, realtime disconnects, provider rate limits, quota exhaustion
- **Error tracking:** errors captured server-side; no message contents, private game chat, passwords, tokens, or unnecessary personal data sent to any observability provider
- **Provider-neutral:** telemetry emission goes through an adapter behind a stable application interface (Domain W); no provider-specific SDK objects in domain logic
- **Alerting:** quota-exhaustion and error-rate alerts configured within free-tier limits; alerts do not trigger paid actions
- **Uptime checks:** uptime/incident-status monitoring candidate (D15 B5 context)

No error-tracking DSNs, instrumentation code, or alert rules are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D15 — One-million-user capacity, free-tier ceilings and scale economics (includes uptime/incident status context B5)
- A5 — Uptime, observability, and error monitoring
- D39 — Search and vector retrieval provider research (not observability; D-number reused across sections — see registry)
- Registry §5.1 — PostHog
- Registry §5.2 — Sentry and Cloudflare observability

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| PostHog Free | 1M events/month, 5,000 session recordings | Event minimization; no pay-as-you-go; no sensitive data |
| Sentry Free / Crashlytics | Not yet verified for no-card/permanent-free | Error tracking deferred until quota and card requirements confirmed |
| Cloudflare logs | Included with hosting | First-party observability at no separate cost |

## 7. Fallback and redundancy

- First-party Cloudflare logs are the fallback if third-party observability is unavailable
- Observability loss must not affect application behaviour; monitoring is additive, not in the critical path
- Per D10–D13, an independent fallback sought where observability is a production dependency

## 8. Release gate / verification requirements

Before observability covers production backend behaviour:

- Cloudflare built-in logs and analytics reviewed for infrastructure visibility
- Error tracking provider verified for no-card/permanent-free requirement (Sentry/Crashlytics)
- Privacy review: no sensitive or personal data sent to observability providers
- Quota-exhaustion and error-rate alerts configured and tested
- No provider-specific telemetry SDK objects in application code (Domain W)

## 9. Relation to other domains

- Depends on Domain A (principles: free-only, no sensitive data)
- Consumed by Domain B (API errors), Domain C (database failures), Domain G (queue backlog), Domain F (realtime disconnects), Domain N (security events)
- Analytics privacy rules align with Domain J (no private content exposure)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain O deliverable.*