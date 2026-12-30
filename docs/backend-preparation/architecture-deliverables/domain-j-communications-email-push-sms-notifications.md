# Domain J — Communications: Email, Push, SMS and Notifications

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain J of 25 (architecture domains A–Y)  
**Status:** Initial CMX Login email-delivery decision recorded — Firebase Auth built-in email service; general communications providers remain unselected  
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

- **Initial authentication email:** Firebase Authentication built-in account-management email service is selected for email verification and password reset; no separate Resend/Brevo/SMTP provider is required for initial CMX Login.
- **General transactional email (non-auth):** Resend Free remains the first candidate to test; Brevo Free the alternative; SMTP2GO Free a secondary candidate. None is selected for initial Login and no sender domain has been configured.
- **Push notifications:** Firebase Cloud Messaging (D46) — no-cost on Firebase Spark; verify phone-auth and other service billing
- **In-app notifications:** D47 — in-app notification infrastructure research (application-owned notification store as the user-facing fallback)
- **SMS/OTP:** D43 — SMS OTP and voice provider research (conditional; phone auth has different billing treatment)

Firebase Auth built-in email delivery is selected only for initial authentication verification and password-reset messages (D60). A general transactional email provider for non-auth product communications remains unselected.

## 4. Communications design (documentation only)

- **Provider-neutral notification domain service:** separate event generation, user preferences, templates, delivery channels, retries, deduplication, quiet hours, device tokens, unsubscribe/suppression, and delivery audit (registry recommendation).
- **Firebase Auth account emails:** use Firebase-managed verification and password-reset actions/templates for initial CMX Login. Do not route these security-critical messages through Resend/Brevo or duplicate the password-reset token workflow in CMX.
- **Separate product communications:** evaluate Resend/Brevo/SMTP2GO later for non-auth transactional messages; their general email quotas do not apply to Firebase-managed authentication emails.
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
| Initial auth email | Firebase Auth built-in delivery | Spark: 1,000 verification emails/day; 150 password-reset emails/day | Selected for initial CMX Login; templates and delivery must be tested |
| General transactional email | Resend Free | 3,000 emails/month, 100/day (published candidate quota) | Not required for auth; candidate for future product notices |
| General transactional email | Brevo Free | 300 emails/day (published candidate quota) | Not required for auth; alternative for future product notices |
| General transactional email | SMTP2GO Free | 1,000 emails/month, 200/day (published candidate quota) | Not required for auth; secondary future candidate |
| Push | Firebase Cloud Messaging | No-cost on Spark | Verify per-service billing; not all Firebase products are free |
| In-app | Application-owned store | No external quota | User-facing fallback; bounded by database/storage quotas (Domain C/D) |

## 7. Fallback and redundancy

- At least one fallback email provider with a verified sender domain (D10–D13)
- Sender domain, SPF/DKIM/DMARC, suppression lists, templates, and webhook event semantics must migrate cleanly between providers (C2)
- Fallback is separately tested and must also satisfy the free-only policy
- In-app notification is the user-facing fallback; never silently drop security-critical messages

## 8. Release gate / verification requirements

Before any communication is sent to users:

- Firebase Auth verification/password-reset templates tested for correct CMX branding, action URLs, abuse handling and successful delivery; published Spark quotas monitored.
- For non-auth product email only, one separate transactional email provider selected after no-card signup, domain verification, sender policies, deliverability, bounce handling and suppression-list checks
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

Initial authentication email delivery is assigned to Firebase Auth built-in account-management email service (D60). Resend/Brevo/SMTP2GO remain unselected for non-auth product communications. No email templates, sender DNS records, provider account or delivery integration has been configured.

---
*End of Domain J deliverable.*
 
## 11. Initial CMX Login authentication email decision (D60)

Firebase Authentication's built-in account-management email service is selected for initial CMX email verification and password-reset delivery. Firebase documents these account-management email actions and configurable templates. This means a separate Resend, Brevo or SMTP2GO provider is **not required** for the initial Login flow.

Published Firebase Spark limits:
- Address verification emails: 1,000/day.
- Password reset emails: 150/day.
- Email-link sign-in emails: 5/day; email-link sign-in is not selected.

Resend, Brevo and SMTP2GO remain candidates for future non-auth product communications only. They are not selected for initial Login and must undergo a separate no-card, domain, deliverability and quota review before use.

Official sources:
- https://firebase.google.com/docs/auth/limits
- https://firebase.google.com/docs/auth/customize-auth-emails
- https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
