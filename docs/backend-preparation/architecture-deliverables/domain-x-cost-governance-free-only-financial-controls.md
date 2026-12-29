# Domain X — Cost Governance and Free-Only Financial Controls

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain X of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain X defines the cost-governance and financial-control architecture for CheckmaîtréX: the permanent-free-only policy, hard limits, quota alerts, avoidance of paid standby, handling of paid domain obligations, and controls to prevent accidental charges. It covers financial governance without introducing any application code or billing data.

This domain is preparation only. Production has no runtime billing (static hosting on Vercel free tier).

## 2. Current verified production state

- Production hosted on Vercel free tier (https://checkmaitrex.vercel.app)
- No runtime providers, no paid add-ons, no automatic overage
- No cost dashboard or FinOps tooling in place (registry gap noted in Phase 1 audit)

## 3. Proposed cost-governance direction

Non-negotiable provider policy (from provider registry §1):

1. Prefer permanent free plans over time-limited trials, promotional credits, or temporary startup grants
2. Prefer providers that do not require a payment card; unclear card requirements → mark unverified, do not connect
3. Never enable a paid plan, paid add-on, pay-as-you-go billing, or automatic overage
4. Configure hard limits, quota alerts, request throttling, and graceful degradation wherever the provider supports them
5. If a free quota is exhausted, the affected non-critical feature must stop, queue, or degrade safely; it must not silently incur charges
6. No provider secrets in frontend code, Git history, documentation examples, or public build artifacts
7. Server-side adapters with timeouts, caching, rate limits, schema validation, provider-independent interfaces
8. Open standards and portable data formats; avoid provider-proprietary IDs as sole identity
9. Verify terms of service, licensing, privacy, retention, attribution, commercial-use permissions before integration
10. A fallback is separately tested and must also satisfy the free-only policy

No paid plan is ever enabled by these deliverables.

## 4. Cost-governance design (documentation only)

- **Permanent free only:** every provider selected must offer a permanent free plan satisfying the capability; trials, credits, and startup grants are not accepted as the basis for selection
- **No card where possible:** card-required providers are marked unverified and not connected until card requirements are clarified and acceptable
- **Hard limits and alerts:** every provider integration configures hard usage limits, quota alerts, and throttling so free ceilings cannot be silently exceeded
- **Graceful degradation on quota exhaustion:** non-critical features stop, queue, or degrade safely; no silent charges
- **No paid standby:** fallback providers that require a paid always-on host are not accepted as zero-cost hosted fallbacks (D10.6)
- **Paid obligations acknowledged:** a custom domain registration (e.g., .PH via dotPH at ~US$48/year) is a paid, renewable obligation separate from hosting; acknowledged and budgeted if used
- **No FinOps dashboard yet:** cost dashboards are a registry gap (Phase 1 audit); cost is governed by policy and quota alerts rather than a tool
- **No secrets/billing in repo:** no provider credentials, API keys, or billing tokens committed; none in documentation examples

No cost-dashboard code, billing scripts, or payment integration are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- Registry §1 — Non-negotiable provider policy (items 1–10)
- Registry §10 — Provider selection checklist
- D10.6 — Free-tier redundancy strategy — avoid paying for idle standby
- D12.6 — Free-tier verification status update
- D31 — Philippine provider research (domain registration is paid)
- D52 — Payments provider research (addenda D51–D53)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Control | Requirement | Enforcement point |
|---|---|---|
| Permanent free plan | Provider capability on $0 plan | Provider selection (D01–D59) |
| No card preferred | Card-required = unverified | Signup verification (Domain V) |
| Hard limits/quota alerts | Configured per provider | Adapter/config (Domain B/Q) |
| Graceful degradation | Feature stops/queues/degrades at quota | Application logic (Domain B/J/K) |
| No automatic overage | Never enabled | Provider account settings (Domain V) |
| No paid standby | Fallback must be free | Fallback qualification (Domain T) |

## 7. Cost governance as a release gate

Before any provider is enabled in production:

- Permanent-free eligibility confirmed at account level
- Card requirement clarified; card-required providers not connected
- Hard limits, quota alerts, and throttling configured
- Graceful degradation at quota exhaustion tested
- No paid plan, add-on, or automatic overage enabled
- Paid obligations (e.g., domain registration) acknowledged and budgeted if applicable

## 8. Relation to other domains

- Depends on Domain A (non-negotiable provider policy)
- Applies to all provider-consuming domains B–Q
- Interacts with Domain T (no paid standby fallback), Domain M (backup storage quotas), Domain R (paid domain registration), Domain S (free-tier ceilings)

## 9. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain X deliverable.*