# Domain G — Background Jobs and Scheduled Tasks

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain G of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain G defines the background job and scheduled-task architecture for CheckmaîtréX: asynchronous work (email dispatch, notification fan-out, media processing requests), scheduled jobs (cron), retry and dead-letter handling, and idempotency. It covers how work is queued and processed without blocking HTTP requests.

This domain is preparation only. Production has no background job system.

## 2. Current verified production state

- No background jobs, queues, or scheduled tasks in production
- No server-side scheduler; all content is build-time JSON deployed via Vercel

## 3. Proposed background jobs direction

Candidates (from provider registry §3.5 and D36/D48):

- **Cloudflare Queues** — candidate for email dispatch, notification fan-out, media processing requests, and other asynchronous work
  - Define retry limits, idempotency keys, dead-letter handling, and operator visibility
  - Conditional until Queue free-plan quotas and workload behaviour are confirmed
- **Cron-triggered Workers** — candidate for light schedules (registry §2: "Cron-triggered Workers for light schedules")

No job provider is selected.

## 4. Background job design (documentation only)

- **Asynchronous work:** email dispatch, notification fan-out, and media-processing requests are enqueued rather than performed inline in an HTTP request (keeps Worker invocations within the 10 ms CPU budget)
- **Idempotency keys:** every enqueued job carries an idempotency key so retries do not produce duplicate effects (e.g., no duplicate password-reset or verification emails during provider switching)
- **Retry limits and dead-letter:** each job type defines a maximum retry count; exhausted jobs go to a dead-letter queue with operator visibility
- **Scheduled jobs:** cron-triggered Workers handle light, predictable schedules (daily content rotation, digest emails); heavy or unpredictable work uses Queues
- **Provider-neutral interface:** enqueue/dequeue operations go through an adapter behind a stable application interface (Domain W); no provider-specific queue objects leak into domain logic
- **Ordering:** no strict ordering assumed across independent jobs; ordering only where explicitly required (e.g., password-reset sequence)

No queue bindings, consumer code, or cron definitions are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D36 — Queues and workflow provider research
- D48 — Scheduled jobs and workflow provider research
- D44 — Transactional email provider research (email dispatch jobs)
- D46 — Push notification provider research (notification fan-out jobs)
- D47 — In-app notification infrastructure research
- Registry §3.5 — Cloudflare Queues candidate

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Queue free allowance | Unverified at account level | Job volume (email fan-out, media processing) bounded; excess jobs queued or dropped safely |
| Retry/dead-letter storage | Queue message retention limits | Dead-letter jobs retained only within free retention; older jobs archived or discarded |
| Cron frequency | Worker cron schedule limits | Light schedules only; high-frequency schedules avoided |

## 7. Fallback and redundancy

- At least one independent fallback for job processing sought before production qualification (D10–D13)
- Degraded mode: if the queue is unavailable, time-critical work (security alerts) degrades to in-app notification fallback or is deferred; non-critical work is queued client-side for later submission
- Idempotency keys make safe retry possible after a queue outage

## 8. Release gate / verification requirements

Before background jobs process any production work:

- Account created and verified on the permanent Free plan (no card where possible)
- Queue enqueue/dequeue quotas confirmed at account level; retry/dead-letter behaviour tested
- Idempotency keys verified to prevent duplicate delivery (especially email)
- Cron-triggered Worker schedules tested against free-plan limits
- No provider-specific queue objects in application code (Domain W)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy)
- Consumed by Domain J (email/push/in-app notification delivery), Domain K (media processing), Domain M (backup export jobs)
- Queue is not a substitute for Durable Objects realtime coordination (Domain F) or KV cache (Domain E)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain G deliverable.*