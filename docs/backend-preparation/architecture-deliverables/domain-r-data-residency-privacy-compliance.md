# Domain R — Data Residency, Privacy and Regulatory Compliance

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain R of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain R defines the data residency, privacy, and compliance architecture for CheckmaîtréX: where data is stored and processed, data-region review, consent and retention, Philippine provider/domain considerations, and compliance gaps. It covers the compliance design without introducing any application code or legal advice.

This domain is preparation only. Production stores no user data and has no privacy or consent system.

## 2. Current verified production state

- No user data, no database, no runtime state in production
- No consent, privacy, or retention system
- Content source files (JSON) managed in the GitHub repository
- Theme preference in LocalStorage (`cx-theme`) is client-only, not server-stored

## 3. Proposed data residency and privacy direction

Candidates and guidance (from provider registry §7.4, §8, D31, D51–D53, D54–D56):

- **Localization/translation:** static locale dictionaries in the app; LibreTranslate only after hosting and quota review (no runtime translation provider selected)
- **Philippine providers/domain:** D31 — Philippine provider research; D51/D52 — DNS, TLS, payments; Philippine domain registration (.PH) is paid (dotPH ~US$48/year); no permanent-free .PH domain
- **DNS/TLS:** D21 — Domain/DNS, TLS certificates, email authentication, API protection and bot mitigation providers; Let's Encrypt free TLS; Cloudflare DNS free authoritative DNS
- **Consent/privacy:** first-party consent and retention records; no third-party consent provider selected; legal review still required (registry §8)

No data-residency or compliance provider is selected.

## 4. Data residency and privacy design (documentation only)

- **Data regions:** data-region review performed before storing any user data; provider data-processing locations documented; cross-border transfer considered where relevant
- **Philippine domain considerations:** if a .PH domain is used, registration is a paid renewable asset; free DNS hosting or TLS does not make the domain free; registrar ownership, renewal billing, DNS control, and hosting access kept distinct and recoverable
- **Consent:** first-party consent and retention records stored as application-owned data; no third-party consent management provider selected
- **Retention:** retention rules defined per data type; data pruned or anonymized after retention; backup retention aligned (Domain M)
- **Data minimization:** only data required for the feature is collected and stored; no message contents, private game chat, passwords, or tokens stored unnecessarily
- **Provider terms:** terms of service, licensing, privacy, retention, attribution, and commercial-use permissions verified before any provider integration (registry principle 9)
- **Email authentication:** SPF, DKIM, DMARC records maintained for every sending domain; DMARC monitoring complementary, not a substitute for correct DNS records

No privacy policy, consent UI, data-processing agreement, or legal review is included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D21 — Domain/DNS, TLS certificates, email authentication, API protection and bot mitigation providers
- D31 — Philippine provider research
- D51 — DNS, SSL/TLS provider research (addenda D51–D53)
- D52 — Payments provider research (addenda D51–D53)
- D54 — Identity verification provider research (addenda D54–D56)
- D55 — Feature flags provider research (addenda D54–D56)
- D56 — A/B testing provider research (addenda D54–D56)
- Registry §7.4 — Localization and translation
- Registry §8 — Backup, moderation, privacy, and compliance gaps

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| .PH domain registration | Paid (~US$48/year); no permanent-free .PH | Domain cost is a fixed, non-free obligation if used |
| DNS/TLS | Let's Encrypt free; Cloudflare DNS free | TLS and DNS within free allowance; domain registration separate and paid |
| Translation | No runtime translation provider selected | Locale dictionaries static; no translation API cost |
| Consent provider | None selected | Consent records application-owned; no third-party consent cost |

## 7. Fallback and redundancy

- DNS: secondary DNS provider considered so DNS service is not a single point of failure (D21 deSEC as candidate alternative)
- TLS: automated renewal (Let's Encrypt ARI-supported renewals exempt from rate limits); renewal monitoring required
- Compliance has no technical fallback; gaps are documented and addressed before launch (D8 open qualification items)

## 8. Release gate / verification requirements

Before any user data is stored or processed:

- Data-region review completed for every provider that would touch user data
- Domain registration and renewal obligations understood and budgeted (if a custom domain is used)
- TLS certificates issued and automated renewal configured (Let's Encrypt)
- SPF/DKIM/DMARC records published for sending domains
- Consent and retention approach documented; legal review obtained
- Provider terms (privacy, retention, attribution, commercial use) verified before integration

## 9. Relation to other domains

- Depends on Domain A (principles: open standards, terms verification)
- Consumed by Domain C (data residency of database), Domain D (object storage regions), Domain H (identity data regions), Domain J (email sender domain/DNS), Domain N (secrets/privacy), Domain X (cost — domain registration is a paid obligation)
- Philippine provider research (D31) and DNS/TLS (D21/D51) inform domain and hosting decisions

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain R deliverable.*