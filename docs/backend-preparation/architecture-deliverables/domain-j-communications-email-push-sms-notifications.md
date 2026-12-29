# Domain J — Communications: Email, Push, SMS and Notifications

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain J of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain J defines the communications architecture for CheckmaîtréX: transactional email, push notifications, SMS, in-app notifications, templates, preferences, retries, deduplication, suppression, and delivery audit. It covers the notification service design and candidate providers without introducing any application code.

This domain is preparation only. Production sends no email, push, or SMS.

## 2. Current verified production state

- No email, push, SMS, or notification delivery in production
- No notification preferences, templates, or delivery audit
- No user accounts to address

## 3. Proposed communications direction

Candidates (from provider registry §4.3, D44–D47):

- **Transactional email:** Resend Free (3,000 emails/month, 100/day) is the first candidate to test; Brevo Free (300 emails/day, up to 100,000 contacts) is the strong fallback; SMTP2GO free plan (1,000 emails/month, 200/day) as a secondary candidate
- **Push notifications:** Firebase Cloud Messaging (D46) — no-cost on Firebase Spark; verify phone-auth and other service billing
- **In-app notifications:** D47 — in-app notification infrastructure research (application-owned notification store as the user-facing fallback)
- **SMS/OTP:** D43 — SMS OTP and voice provider research (conditional; phone auth has different billing treatment)

No communications provider is selected.

## 4. Communications design (documentation only)

- **Provider-neutral notification domain service:** separate event generation, user preferences, templates, delivery channels, retries, deduplication, quiet hours, device tokens, unsubscribe/suppression, and delivery audit (registry recommendation)
- **A provider must never decide authorization or expose private content to an unauthorized recipient**
- **Server-side adapters:** all email/push/SMS provider calls go through server-side adapters with timeouts, caching, rate limits, schema validation, and provider-independent interfaces (Domain W)
- **Templates:** template source and versioning managed by the application; no sensitive data or secrets in email URLs
- **Idempotent delivery:** event delivery is idempotent; do not send duplicate password-reset or verification messages during provider switching
- **Suppression and bounce handling:** bounce/complaint handling, suppression list, unsubscribe, and SPF/DKIM/DMARC configured for the verified sending domain
- **Channel fallback:** email is not a substitute for push; in-app notification is the user-facing fallback when email/push is unavailable or over quota
- **Quiet hours and preferences:** user communication preferences respected; quiet hours supported

No email templates, sender-domain DNS records, notification store schema, or provider SDK code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D44 — Transactional email provider research (Resend / Brevo)
- D45 — Email validation and reputation provider research
- D46 — Push notification provider research (Firebase Cloud Messaging)
- D47 — In-app notification infrastructure research
- D43 — SMS OTP and voice provider research
- Registry §4.3 — Transactional email: Resend / Brevo
- Registry §936 — Required controls (SPF, DKIM, DMARC, bounce, suppression, rate limits)

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Channel | Candidate | Free allowance | Architectural consequence |
|---|---|---|---|
| Transactional email | Resend Free | 3,000 emails/month, 100/day | Low-volume only; security alerts and transactional notices first; lifecycle/password-reset volume may exceed |
| Transactional email | Brevo Free | 300 emails/day, up to 100,000 contacts | Fallback; daily cap; sender/domain verification required |
| Transactional email | SMTP2GO Free | 1,000 emails/month, 200/day | Secondary; new messages rejected once monthly quota exhausted |
| Push | Firebase Cloud Messaging | No-cost on Spark | Verify per-service billing; not all Firebase products are free |
| In-app | Application-owned store | No external quota | User-facing fallback; bounded by database/storage quotas (Domain C/D) |

## 7. Fallback and redundancy

- At least one fallback email provider with a verified sender domain (D10–D13)
- Sender domain, SPF/DKIM/DMARC, suppression lists, templates, and webhook event semantics must migrate cleanly between providers (C2)
- Fallback is separately tested and must also satisfy the free-only policy
- In-app notification is the user-facing fallback; never silently drop security-critical messages

## 8. Release gate / verification requirements

Before any communication is sent to users:

- One transactional email provider selected after no-card signup, domain verification, sender policies, deliverability, bounce handling, and suppression-list checks
- Sending domain verified; SPF, DKIM, DMARC records published
- Email validation/reputation checks completed (D45)
- Bounce/complaint and suppression behaviour tested
- Idempotent delivery and no-duplicate-password-reset verified
- No secrets or sensitive data in email URLs
- Provider credentials in approved secret stores only

## 9. Relation to other domains

- Depends on Domain H (user identity and preferences), Domain I (authorization — never expose private content to unauthorized recipients)
- Consumed by Domain B (email dispatch jobs), Domain G (notification fan-out jobs), Domain C (notification/store records), Domain N (abuse controls — rate-limited to prevent abuse)
- DNS/TLS and domain authentication are Domain R/D51

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain J deliverable.*