# CheckmaîtréX Backend Preparation — Provider Registry

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Baseline frontend branch:** `feat/next-generation-chess-frontend`  
**Policy:** Best-in-class providers, free-tier only  
**Status:** Provider research consolidated; owner-approved initial CMX Login provider direction recorded in D60. No provider account is connected and no production integration is approved or implemented.

> This document is a decision register, not proof of integration. A provider is not considered connected, tested, or production-ready until its account, API access, quotas, security settings, and application behavior have been verified.

## 1. Non-negotiable provider policy

CheckmaîtréX will use the strongest practical provider for each responsibility, but only where the required capability is available on a permanent $0 plan.

1. Prefer permanent free plans over time-limited trials, promotional credits, or temporary startup grants.
2. Prefer providers that do not require a payment card. If card requirements are unclear, mark them **unverified** and do not connect the provider.
3. Never enable a paid plan, paid add-on, pay-as-you-go billing, or automatic overage.
4. Configure hard limits, quota alerts, request throttling, and graceful degradation wherever the provider supports them.
5. If a free quota is exhausted, the affected non-critical feature must stop, queue, or degrade safely. It must not silently incur charges.
6. Do not put provider secrets in frontend code, Git history, documentation examples, or public build artifacts.
7. Use server-side adapters for external APIs, with timeouts, caching, rate limits, schema validation, and provider-independent interfaces.
8. Prefer open standards and portable data formats. Avoid making a provider's proprietary user ID or data model the application's only identity.
9. Verify terms of service, licensing, privacy, retention, attribution, and commercial-use permissions before integration.
10. A fallback is not automatically a second production dependency. It must be separately tested and must also satisfy the free-only policy.

### Status vocabulary

- **Research-backed candidate:** official provider documentation supports the stated feature or free allowance.
- **Conditional candidate:** potentially useful, but a restriction, operational cost, card requirement, or production suitability remains unresolved.
- **Not selected:** fails the permanent-free requirement or has no current product requirement.
- **Not verified:** no account-level or end-to-end proof exists yet.

## 2. Recommended provider direction

| Responsibility | Primary direction | Alternative / fallback | Current status |
|---|---|---|---|
| Source control and review | GitHub | GitLab | Existing repository provider; integration scope to verify |
| Backend compute | Cloudflare Workers Free | None selected | Research-backed candidate; CPU/request limits apply |
| Relational database | Cloudflare D1 | Supabase PostgreSQL Free | D1 preferred for a Cloudflare-centered stack; Supabase has inactivity pausing |
| Object/file storage | Cloudflare R2 | Supabase Storage Free | Conditional; storage/operation quotas and backup separation need review |
| Edge cache / small key-value data | Cloudflare KV | D1 for durable relational data | Candidate; do not use KV as the primary relational store |
| Realtime coordination | Cloudflare Durable Objects | Supabase Realtime | Candidate; confirm exact free allowance and WebSocket architecture |
| Background jobs | Cloudflare Queues | Cron-triggered Workers for light schedules | Candidate; queue limits and retry/dead-letter design to verify |
| Initial CMX Login authentication | Firebase Authentication — Email/Password on Spark | Supabase Auth remains an unselected migration alternative, not an active failover | OWNER-APPROVED ARCHITECTURE DIRECTION (D60); account-level and end-to-end verification pending |
| CMX Login bot / abuse protection | Cloudflare Turnstile Free | Application-level rate limits and emergency lockdown | OWNER-APPROVED SECURITY COMPONENT (D60); server-side verification required |
| General transactional email (non-auth) | Resend Free | Brevo Free | Not required for Firebase verification or password-reset emails in initial CMX Login |
| Product analytics | PostHog Free | Cloudflare Web Analytics for basic web metrics | Research-backed candidate; ensure hard-stop/free-plan configuration |
| Error tracking | Sentry Free or Firebase Crashlytics where supported | Cloudflare logs | Not verified; confirm free quota and card/billing requirements |
| Chess public data | Lichess API | Chess.com PubAPI | Research-backed APIs; obey each API's rate and usage rules |
| Chess engine | Stockfish | None required | Open-source candidate; comply with GPL-3.0 distribution obligations |
| Search | Database-native full-text search first | Self-hosted Meilisearch Community | Avoid paid hosted search; no separate search service required until scale proves it |
| Maps | MapLibre + an approved free tile source | No map integration until a feature requires it | Conditional; tile hosting and geocoding are separate services |
| Image/video asset management | Cloudflare R2 for app-owned files | Cloudinary Free for limited transformations | Conditional; Cloudinary free credits are shared across usage types |
| Video publishing/playback | YouTube embeds for external publisher content | App-owned media in R2 only if needed | Conditional; use official embeds/APIs and respect platform terms |
| Translation/localization | Static locale dictionaries in the app | LibreTranslate only after hosting and quota review | No runtime translation provider selected |
| Backups | Automated encrypted database exports plus independent storage target | To be researched | No independent permanent-free backup provider verified |
| Content moderation | Application moderation workflow + human review | Provider to be evaluated only if needed | No third-party moderation provider selected |
| Consent/privacy | First-party consent and retention records | None selected | Prefer application-owned controls; legal review still required |

## 3. Infrastructure and data providers

### 3.1 Cloudflare Workers — preferred backend compute candidate

**Use:** API entry points, server-side provider adapters, authorization enforcement, request validation, and lightweight business logic.

Official Free-plan documentation currently lists:
- 100,000 Worker requests per day.
- 10 ms CPU time per invocation.
- 128 MB memory.
- 50 subrequests per invocation.
- Free-plan request and CPU limits can constrain workloads; paid-plan capabilities must not be enabled.

**Assessment:** Preferred candidate for an edge-oriented backend, but not a promise that every CheckmaîtréX workload fits the Free plan. Long-running analysis, CPU-heavy chess processing, and large synchronous tasks must be moved to an appropriate client-side engine or evaluated separately.

Source: [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).

### 3.2 Cloudflare D1 — preferred relational database candidate

Official Free-plan documentation currently lists:
- 5 million rows read per day.
- 100,000 rows written per day.
- 5 GB total storage.
- Up to 10 databases.
- Daily read/write limits stop queries after the quota is reached rather than automatically converting the Free plan into paid usage.

**Assessment:** Strong fit for a Cloudflare Workers-centered application if schema design, indexes, query patterns, transaction needs, and write volume fit D1. Use migrations and a repository/data-access layer so the application is not tightly coupled to provider-specific SQL behavior.

Source: [Cloudflare D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

### 3.3 Supabase — alternative PostgreSQL candidate

The current Free plan lists 500 MB database size, 50,000 monthly active users, 1 GB file storage, 5 GB egress, and up to two active projects. Free projects pause after one week of inactivity.

**Assessment:** Excellent PostgreSQL capabilities, but inactivity pausing makes it a weaker choice for an always-available production core. Keep it as an alternative or development/staging candidate unless the pause behavior is acceptable and explicitly tested.

Source: [Supabase pricing](https://supabase.com/pricing/) and [database-only Free-plan notes](https://supabase.com/kb/faqs/platform/database-only-cost).

### 3.4 Cloudflare R2 — object storage candidate

**Use:** User-uploaded profile images, approved media assets, exports, and application files. Do not store relational records or authorization state in object storage.

**Assessment:** Candidate, subject to a separate quota review of storage, Class A/B operations, lifecycle rules, egress, and upload constraints. R2 in the same Cloudflare account is not an independent disaster-recovery copy. A backup plan must include an independently controlled destination.

Sources: [R2 pricing](https://developers.cloudflare.com/r2/pricing/) and [R2 limits](https://developers.cloudflare.com/r2/platform/limits/).

### 3.5 Cloudflare KV, Durable Objects, and Queues

- **KV:** suitable for cache-like, eventually consistent key-value data; not the source of truth for balances, ratings, game results, or transactional records.
- **Durable Objects:** candidate for per-game/session coordination, matchmaking state, WebSocket coordination, and other stateful realtime workloads.
- **Queues:** candidate for email dispatch, notification fan-out, media processing requests, and other asynchronous work. Define retry limits, idempotency keys, dead-letter handling, and operator visibility.

**Assessment:** Conditional until each service's Free-plan quotas and workload behavior are confirmed. Do not assume Workers' free quota also describes Durable Objects or Queues.

Sources: [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [Queues pricing](https://developers.cloudflare.com/queues/platform/pricing/).

## 4. Identity, security, and communications

### 4.1 Firebase Authentication and Firebase Cloud Messaging

Firebase documents a no-cost Spark plan that does not require payment information for no-cost Firebase products. Most Authentication methods and Firebase Cloud Messaging are listed as no-cost products. Phone authentication and certain other services have different billing treatment.

**Assessment:** Owner-approved for initial CMX email/password credential authentication on standard Firebase Auth Spark (D60). Firebase Auth built-in account-management emails handle verification and password reset. Do not enable phone/SMS auth or Identity Platform. Do not assume every Firebase product is free: Firestore, Storage, Realtime Database, Hosting, and other metered products have separate quotas and billing behavior. Spark quota exhaustion can shut off the affected service for the remainder of the billing period.

Source: [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans).

### 4.2 Cloudflare Turnstile

The Free plan currently lists up to 20 widgets and unlimited challenges/verification requests, with hostname and analytics restrictions.

**Assessment:** Preferred bot/challenge protection candidate for registration, login abuse controls, and sensitive public forms. Turnstile is not user authentication, fraud detection, spam-content moderation, or authorization. Server-side token verification is mandatory.

Source: [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/).

### 4.3 Transactional email: Resend / Brevo

Resend's published Free plan currently lists 3,000 emails per month and 100 emails per day.

**Assessment:** Resend is the first candidate to test for account verification, security alerts, and transactional notices. Before selection, verify no-card signup, domain verification, sender policies, deliverability, bounce handling, suppression lists, and whether the account remains strictly on a non-billable plan. Brevo remains an alternative pending the same checks.

Source: [Resend pricing](https://resend.com/pricing/).

## 5. Analytics, monitoring, and CI

### 5.1 PostHog

The published Free allowance currently lists 1 million analytics events per month and 5,000 session recordings, with other products carrying separate allowances. PostHog distinguishes its free tier from pay-as-you-go billing.

**Assessment:** Candidate for privacy-conscious product analytics after event minimization, consent decisions, retention rules, and data-region review. Do not enable pay-as-you-go. Do not send message contents, private game chat, passwords, tokens, or unnecessary personal data.

Source: [PostHog pricing](https://posthog.com/pricing).

### 5.2 Sentry and Cloudflare observability

**Assessment:** Sentry remains a candidate, not yet verified for the no-card/permanent-free requirement. Cloudflare's built-in logs and analytics should be evaluated first for infrastructure visibility. Monitoring must cover API errors, database failures, queue backlog, realtime disconnects, provider rate limits, and quota exhaustion.

### 5.3 GitHub Actions and repository security

GitHub is the existing source-control system. Use CI for build, type checks, unit/integration tests, dependency checks, and security analysis. Confirm the current Actions allowance for this repository's visibility and account plan before adding workflows that consume hosted minutes. Keep secrets in approved GitHub/Cloudflare secret stores; never commit them.

## 6. Chess data and engine providers

### 6.1 Lichess API

Lichess provides documented APIs for player/game data and chess workflows. Its guidance says to make only one request at a time and to wait a full minute after receiving HTTP 429 before resuming.

**Assessment:** Preferred first external chess-data candidate for supported public data and integrations. Use a server-side adapter, cache responses, identify the application appropriately, and do not scrape pages or exceed published usage guidance.

Source: [Lichess API tips](https://lichess.org/page/api-tips) and [Lichess API documentation](https://lichess.org/api).

### 6.2 Chess.com PubAPI

Chess.com's Published-Data API is read-only and exposes public player, game, club, and tournament data. It does not send game moves or commands. Its guidance says endpoints refresh at most every 12 hours; parallel requests may trigger HTTP 429, so serial access and caching are recommended.

**Assessment:** Secondary public-data integration, not a live-game server or a replacement for CheckmaîtréX's own game services. Clearly identify CheckmaîtréX as independent and not affiliated with Chess.com; respect brand and intellectual-property restrictions.

Source: [Chess.com PubAPI help article](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it).

### 6.3 FIDE ratings and federation data

Do not label third-party ratings, scraped pages, or another platform's rating as an official FIDE rating. No FIDE API integration is approved in this register. Verify an official data source, access permission, update schedule, attribution, and reuse terms before building the integration.

### 6.4 Stockfish

Stockfish is the preferred open-source chess-engine candidate for analysis where the target runtime and performance allow it. Review the exact version and its GPL-3.0 obligations before distributing binaries, WASM builds, modified code, or linked components. Keep engine computation separate from authoritative server-side game/rating records.

Source: [Stockfish official site](https://stockfishchess.org/) and [Stockfish source repository](https://github.com/official-stockfish/Stockfish).

## 7. Search, maps, media, and localization

### 7.1 Search

**Default direction:** start with database-native full-text search for users, games, articles, and learning content. Introduce a separate search engine only after measured needs justify it.

Meilisearch Community Edition is open source under MIT and can be self-hosted, but self-hosting still requires compute and operations. Meilisearch Cloud is a paid managed service after its trial; it does not satisfy the permanent-free-only rule.

**Decision:** Do not select Meilisearch Cloud. Revisit self-hosted Community Edition only if an eligible free compute host and operational plan are verified.

Sources: [Meilisearch Community Edition](https://www.meilisearch.com/docs/resources/self_hosting/enterprise_edition) and [Meilisearch pricing](https://www.meilisearch.com/pricing).

### 7.2 Maps and geocoding

MapLibre is a free/open-source map-rendering library; map tiles and geocoding are separate services and must be assessed independently. OpenFreeMap is a candidate tile source, subject to its current terms and availability.

The public OpenStreetMap Nominatim endpoint has strict rules: maximum one request per second across the application, valid identifying User-Agent/Referer, attribution, caching, no client-side autocomplete, and no systematic/bulk querying. Apps must be able to switch geocoding providers without requiring a client update.

**Decision:** Maps are optional until a real CheckmaîtréX feature needs them. Do not use public Nominatim as a generic autocomplete/place-search backend.

Sources: [MapLibre overview](https://maplibre.org/) and [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).

### 7.3 Image and video media

Cloudinary Free is advertised as free forever with no credit card and includes image/video APIs, transformations, and CDN delivery. Its published plan currently lists 25 monthly credits; credits are shared across usage such as transformations, storage, and bandwidth.

**Assessment:** Conditional for small image transformation needs, not a default repository for all user files. R2 remains the storage candidate; Cloudinary should be used only if its free credits and media terms are sufficient. For externally published chess videos, use official YouTube embeds rather than copying or scraping content.

Sources: [Cloudinary pricing](https://cloudinary.com/pricing) and [Cloudinary Free-plan FAQ](https://cloudinary.com/documentation/developer_onboarding_faq_free_plan).

### 7.4 Localization and translation

**Default direction:** maintain reviewed locale dictionaries in the frontend/backend and use a standard i18n library. Do not make runtime machine translation a core dependency.

LibreTranslate is open-source software, but a hosted managed endpoint may charge and self-hosting requires compute. Therefore, it is not a confirmed no-cost hosted provider.

Source: [LibreTranslate documentation](https://docs.libretranslate.com/).

## 8. Backup, moderation, privacy, and compliance gaps

These areas are deliberately **not marked solved**.

### Backups and disaster recovery
- Code backup in GitHub does not back up user accounts, games, messages, uploads, or database state.
- A second bucket in the same provider/account is not independent disaster recovery.
- Define encrypted, scheduled database exports, retention windows, restore tests, and a separately controlled destination.
- No permanent-free, no-card independent production backup provider has been verified yet. Do not promise zero-cost disaster recovery until one is proven.

### Content moderation and abuse response
- Turnstile only helps with automated abuse/challenges; it does not moderate messages, profile notes, user images, tournament reports, or user-generated content.
- Design report/block/mute workflows, rate limits, moderation queues, evidence retention, appeal handling, and admin audit trails.
- Do not add a paid moderation API. Evaluate open-source or human-review workflows only after the exact content types and safety requirements are known.

### Privacy and consent
- Define data inventory, lawful purpose, retention/deletion, export, account closure, consent, and access logging before selecting analytics or media providers.
- Avoid sending private messages, game chat, personal profile fields, or authentication identifiers to analytics by default.
- Review applicable Philippine privacy requirements and any cross-border processing before production integration.

## 9. Integration guardrails

Every provider adapter must include:

- Server-side credentials only; least-privilege keys and environment separation.
- Explicit timeouts, bounded retries with backoff, idempotency where writes are possible, and circuit breakers.
- Per-user and global rate limits.
- Response schema validation and safe error mapping.
- Cache policy and freshness metadata.
- Quota monitoring and hard-stop behavior.
- Data minimization, retention, and deletion behavior.
- Provider outage/fallback behavior that does not corrupt authoritative records.
- Unit tests with mocked provider responses and integration tests against approved test/sandbox accounts.
- An operator runbook and documented steps to rotate/revoke credentials.

Never let a third-party chess-data provider overwrite CheckmaîtréX's authoritative game history, ratings, tournament outcomes, or identity records without an explicit verified import workflow.

## 10. Provider selection checklist

A provider may move from **Candidate** to **Approved for implementation** only when all applicable checks pass:

- [ ] Official pricing/free-plan documentation reviewed and linked.
- [ ] Permanent free tier confirmed; not a time-limited trial.
- [ ] No-card signup requirement verified at account creation.
- [ ] Paid billing and automatic overage disabled or unavailable.
- [ ] Exact quotas, reset windows, and quota-exhaustion behavior recorded.
- [ ] API availability, rate limits, terms, and commercial use confirmed.
- [ ] Privacy, retention, data location, and deletion requirements reviewed.
- [ ] Security model and server-side secret handling documented.
- [ ] Primary/fallback responsibilities and failure behavior defined.
- [ ] Test account or sandbox proof obtained.
- [ ] Integration tests and operational monitoring pass.
- [ ] Owner approval obtained before production connection or activation.

## 11. Next provider research batches

1. Verify exact Cloudflare R2, KV, Durable Objects, and Queues free limits and account-level billing controls.
2. Compare authentication providers and determine the minimum viable identity surface without reducing product scope.
3. Verify no-card requirements and quotas for email, push, and error monitoring.
4. Research independent encrypted backup destinations that meet permanent-free/no-card requirements.
5. Research chess federation/tournament data licensing and official sources.
6. Complete privacy, moderation, and anti-abuse provider review.
7. Map each approved provider to the actual frontend modules and API contracts.

## 12. Current decision summary

- **Preferred infrastructure direction:** Cloudflare Workers + D1, with R2 and other Cloudflare services only where their separate free quotas fit.
- **Database alternative:** Supabase Free, with inactivity pausing explicitly recognized.
- **Identity/push candidate:** Firebase Authentication (no-cost methods) + FCM, pending exact flow and account verification.
- **Chess data:** Lichess first; Chess.com PubAPI as a separate read-only source.
- **Search:** database-native first; no paid managed search.
- **Maps:** optional; MapLibre and approved tile sources only if needed; public Nominatim restrictions must be respected.
- **Media:** R2 candidate for owned files; Cloudinary only for limited free transformations; YouTube embeds for publisher-hosted video.
- **Unresolved critical gap:** independent backup and restore strategy.
- **Production status:** no provider integration or production approval is implied by this document.


---

# Addendum A — Expanded free-tier fallback catalogue

**Research date:** 30 December 2026  
**Owner clarification:** Any genuine free-tier offer may be recorded as a fallback, even when it is not the recommended primary provider. Clearly distinguish permanent free tiers from conditional/experimental offers. A listed fallback is not automatically approved for integration.

## A1. Fallback status labels

- **Primary candidate:** best current fit for the responsibility.
- **Secondary fallback:** credible alternative with a usable free tier.
- **Experimental / limited fallback:** free offer exists, but quotas, sleep, maturity, API access, or operational limitations need further proof.
- **Personal-storage-only:** suitable for manual copies, not yet approved for automated application backups.
- **Unverified:** account-level signup, card requirement, terms, or quota behavior still need confirmation.
- **Free trial only:** not a free-tier fallback and must not be used as a production dependency.

## A2. Additional backend, database, and BaaS providers

| Provider | Published free offer | Potential use | Assessment |
|---|---|---|---|
| Appwrite Cloud | Free: 2 projects, 75K MAU, 500K DB reads, 250K writes, 2 GB storage, 5 GB bandwidth; projects pause after 1 week inactivity | Auth, database, storage, functions, hosted sites | Secondary/experimental fallback; shared quotas and sleep behavior |
| Enzonic Databases | Free forever, no card; 10 databases, 3 GB each / 10 GB total, up to 0.25 vCPU / 512 MB; daily backups retained 1 day; scales to zero after 5 min idle | Hosted SQL, PocketBase or Supabase experimentation | Experimental fallback; low compute, sleep, short backup retention, vendor maturity needs diligence |
| MongoDB Atlas | Free shared cluster: 512 MB storage, shared RAM and vCPU | Document-data experiments and non-authoritative catalog/cache use | Experimental fallback; not a relational replacement; verify current limits and backup/export |
| Supabase Free | 500 MB database; projects pause after 1 week inactivity | PostgreSQL alternative and dev/staging | Secondary fallback; pause and resource limits apply |
| Cloudflare D1 | Free quota published as 5 GB total storage, 5M rows read/day, 100K rows written/day | Relational database | Primary candidate for Cloudflare-centered backend |

Sources: [Appwrite pricing](https://appwrite.io/pricing), [Enzonic](https://databases.enzonic.com/), [MongoDB Atlas pricing](https://www.mongodb.com/pricing), [Supabase pricing](https://supabase.com/pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

These providers are not interchangeable at schema/API level. They are alternatives, not assumed simultaneous replicas. Keep provider-neutral domain/data-access boundaries and explicit export/import mappings.

## A3. Authentication alternatives

| Provider | Published free offer | Potential use | Assessment |
|---|---|---|---|
| Clerk Hobby | Free, no card; up to 50,000 monthly retained users per app; sign-up/sign-in/profile UI and most auth features | Hosted identity alternative | Secondary fallback; MRU differs from MAU; advanced features may be paid |
| Appwrite Auth | Included in Appwrite Free; 75K MAU listed | Identity with Appwrite backend | Experimental fallback; tied to project quotas and inactivity pause |
| Firebase Authentication | Spark no-cost standard Auth methods; FCM is no-cost | Initial CMX Email/Password authentication and future push service | Selected for initial CMX Login by D60; phone auth and Identity Platform excluded |
| Supabase Auth | Included in Supabase Free | PostgreSQL-coupled authentication | Secondary fallback; project pause and quotas apply |

Sources: [Clerk](https://clerk.com/pricing), [Appwrite](https://appwrite.io/pricing), [Firebase plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [Supabase](https://supabase.com/pricing/).

**Identity rule:** CheckmaîtréX owns its canonical user ID. External provider subject IDs are linked identities, not the only durable user key. Account linking, migration, deletion, recovery, and session revocation must be designed before production.

## A4. Email and push notification alternatives

| Provider | Published free offer | Potential use | Assessment |
|---|---|---|---|
| Brevo | Free forever, no card; 300 emails/day, up to 100,000 contacts; transactional email included | Transactional email fallback | Strong fallback; daily cap, sender/domain verification and anti-abuse rules apply |
| Resend | Free: 3,000 emails/month, 100/day | Developer-focused transactional email | Strong candidate; verify account eligibility, domain and no-card signup |
| OneSignal | Free plan; mobile push/in-app up to 1,000 MAU, web push up to 10,000 subscribers/send, email 10,000/month as listed | Push and in-app messaging alternative | Secondary fallback; 2026 free-plan MAU cap matters; recheck terms before onboarding |
| Firebase Cloud Messaging | FCM listed as no-cost | Android/web push delivery | Primary push candidate; does not replace notification preferences, device-token lifecycle, or in-app notification storage |

Sources: [Brevo plans](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [Resend](https://resend.com/pricing/), [OneSignal pricing](https://onesignal.com/pricing), [OneSignal free-plan changes](https://onesignal.com/blog/whats-changing-on-onesignals-free-plan/), [Firebase plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans).

Keep one active transactional email provider and controlled failover to avoid duplicate sends or abuse-triggered suspension. OneSignal is optional, not a mandatory dependency.

## A5. Uptime, observability, and error monitoring

| Provider | Published free offer | Potential use | Assessment |
|---|---|---|---|
| UptimeRobot | Free, no card; 50 monitors, 5-minute checks, email/mobile alerts, one status page, 3-month history | Independent checks for frontend/API/endpoints | Strong fallback; free checks originate in North America, not Asia |
| Better Stack | Free for personal projects; 10 monitors/heartbeats, 1 status page, 100K exceptions/month, 5K session replays, 3 GB logs/traces with 3-day retention | Uptime and basic telemetry | Conditional; verify commercial eligibility and exact plan features |
| Sentry | Free plan exists | Application exception tracking | Unverified in this batch; verify quotas, commercial eligibility, card and billing behavior |
| Cloudflare observability | Product-specific observability included with Cloudflare services | Worker/infrastructure diagnostics | Primary infrastructure visibility; retention and quotas vary |

Sources: [UptimeRobot Free](https://uptimerobot.com/free-uptime-monitoring/), [Better Stack](https://betterstack.com/pricing), [Sentry pricing](https://sentry.io/pricing/), [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

Use at least one external uptime monitor independent of the hosting provider. A Cloudflare-hosted health endpoint cannot be the only monitor of Cloudflare availability.

## A6. Additional storage and backup offers

These are recorded as fallback offers because the owner wants all useful free tiers documented, even if they are not currently recommended for production application backups.

| Provider | Published free offer | Potential use | Assessment |
|---|---|---|---|
| Everabyte EverSpark | 5 GB, 50 GB monthly bandwidth, free forever, no card; provider describes client-side zero-knowledge encryption | Manual encrypted copy of selected exports | Personal-storage/experimental; API, automation, maturity and recovery need verification |
| Tresorit Basic | 3 GB, no card, end-to-end encrypted, 500 MB max file, sync up to 2 devices | Manual encrypted copy of critical small files | Personal-storage-only; personal plan, no team/admin controls |
| Sync.com Free | 5 GB, up to 5 devices, 30-day version/deleted-file recovery | Manual secondary file copy | Personal-storage-only; automation/API and commercial terms need verification |
| Ze Storage Free | 50 GB, 1 user, 30-day backup, up to 10 GB upload, no card advertised | Manual/limited archive | Experimental; encryption, API, region, retention and export need verification |
| Felicloud Free | 10 GB encrypted storage, no card; inactive accounts may be deleted after 12 months with warnings | Manual encrypted archive | Personal-storage/experimental; verify maturity and recovery |
| DBByte Free Object Storage | 5 GB, 100 GB monthly bandwidth, 10K requests/month, one S3-compatible bucket, no card; quota exhaustion returns 429 rather than overage | Small S3-compatible test bucket or secondary copy | Experimental application-storage fallback; vendor, durability, location, security and API need diligence |
| Blomp Free | Advertises 40 GB base free storage, referral-based increases | Manual non-critical archive | Experimental personal-storage fallback; referral capacity not guaranteed; API/encryption/inactivity need verification |

Sources: [Everabyte](https://everabyte.com/en/), [Tresorit Basic](https://tresorit.com/pricing/basic), [Sync Free](https://www.sync.com/free-cloud-storage/), [Ze Storage](https://ze.io/storage/), [Felicloud](https://felicloud.com/en/pricing/), [DBByte](https://dbbyte.com/pricing), [Blomp](https://www.blomp.com/).

**Critical backup warning:** A consumer cloud drive is not automatically suitable for database backup. Before approving automated use, prove backend/API upload and download, encryption before upload with separately held keys, scheduled retention, integrity checks, clean-environment restore, account recovery/export, commercial-use permission, and inactivity/deletion behavior. No provider above is approved as production disaster-recovery destination yet.

## A7. Updated fallback shortlist

| Category | Preferred direction | Additional free-tier fallback pool |
|---|---|---|
| Backend/BaaS | Cloudflare Workers | Appwrite Cloud, Enzonic hosted PocketBase/Supabase |
| Relational DB | Cloudflare D1 | Supabase, Enzonic hosted PostgreSQL |
| Document DB | No current primary requirement | MongoDB Atlas Free |
| Authentication | Firebase Auth selected methods | Clerk Hobby, Appwrite Auth, Supabase Auth |
| Email | Resend candidate | Brevo |
| Push/in-app | Firebase Cloud Messaging | OneSignal |
| Uptime | Cloudflare diagnostics + independent check | UptimeRobot, Better Stack |
| Error tracking | To verify | Sentry, Better Stack |
| Object storage | Cloudflare R2 | DBByte (experimental), Appwrite Storage |
| Manual encrypted backup | To verify | Everabyte, Tresorit, Sync.com, Ze Storage, Felicloud |
| General file archive | Not a production dependency | Blomp (experimental) |

## A8. Fallback qualification checklist

- [ ] Permanent free tier vs limited offer vs free trial clearly classified.
- [ ] Signup card requirement checked.
- [ ] Commercial-use eligibility checked.
- [ ] API/automation support verified, not inferred from consumer apps.
- [ ] Exact quotas and reset windows recorded.
- [ ] Quota exhaustion behavior recorded: hard stop, throttle, overage, or automatic billing.
- [ ] Inactivity suspension/deletion behavior recorded.
- [ ] Data export and account deletion route tested.
- [ ] Security, encryption, retention, and data region reviewed.
- [ ] Vendor maturity and service continuity assessed.
- [ ] Integration and restore tests passed before production use.

## A9. Next research batches

1. Compare Neon, Turso, and other free hosted SQL offers; separate permanent free tiers from Railway-style credits/trials.
2. Verify object-storage fallbacks and distinguish S3/API-compatible storage from consumer sync drives.
3. Research free security scanning, dependency analysis, WAF/bot protection, and secret scanning.
4. Verify free API testing, synthetic monitoring, load testing, and status-page providers.
5. Research tournament, federation, and chess-data sources, including licensing and attribution.
6. Map providers to actual frontend features after the frontend audit.

**Production status:** candidates only. No external account created, no provider connected, no secret added, and no production resource modified.


## Addendum B — Security, CI/CD, API testing, observability, and database alternatives
**Research date:** 30 December 2026  
**Scope:** Free and open-source provider options. This is a qualification catalogue, not approval to connect or deploy any service. Free trial credits are not classified as permanent free tier.

### B1. Application security and supply-chain scanning

| Provider/tool | Free availability | Useful coverage | Limitations / qualification | Registry status |
|---|---|---|---|---|
| GitHub Dependabot alerts and dependency graph | Included across GitHub plans | Dependency inventory and known-vulnerability alerts | Premium Dependabot features and some dependency review capabilities are paid; private-repository code scanning/secret scanning have plan restrictions | Primary baseline; enable only after repo-level review |
| GitHub CodeQL code scanning | Free for public repositories; paid GitHub Code Security for private repositories | Static analysis for code vulnerabilities and coding errors | Private repository usage requires paid product; confirm exact organization entitlement before enabling | Primary for public-repo scans; conditional for private |
| Semgrep Community Edition | Open source; local/CI CLI and community rules | Static application security testing; broad language coverage and customizable rules | Advanced rules, managed platform and enterprise capabilities are separate; CI runner minutes still apply | Primary open-source SAST candidate |
| Gitleaks | Open source secret scanning | Finds credentials in files and Git history; can run in CI | Organization GitHub Action requires a free organization license; validate license and action provenance | Primary secret-scanning candidate |
| OSV-Scanner | Open source | Dependency and SBOM vulnerability scanning against OSV data | Does not replace full SAST, runtime testing, or license review | Primary dependency scanner |
| Trivy | Open source | Container, filesystem, repository, and configuration vulnerability scanning | Configure severity thresholds and exceptions; scanner output needs triage | Primary infrastructure/dependency scanner |
| GitHub Advanced Security / Secret Protection | Paid for private/internal repository coverage | Advanced code scanning, secret scanning and push protection | Not a no-cost baseline for private org repositories; public repository availability differs by feature | Paid-only / public-repo exception |

**Security baseline recommendation:** combine Dependabot alerts, Semgrep CE, Gitleaks, OSV-Scanner, and Trivy in CI. Treat these as complementary scanners, not interchangeable products. Avoid committing scan artifacts containing secret values. Pin third-party GitHub Actions to immutable commit SHAs and review permissions.

Official references:
- GitHub security feature availability: https://docs.github.com/en/code-security/getting-started/github-security-features
- GitHub Advanced Security: https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security
- Semgrep Community Edition: https://semgrep.dev/products/community-edition/
- Gitleaks: https://gitleaks.io/
- OSV-Scanner: https://google.github.io/osv-scanner/
- Trivy: https://trivy.dev/

### B2. WAF, bot mitigation, and abuse controls

| Provider | Free offer | Relevant limits | Registry status |
|---|---|---|---|
| Cloudflare WAF Free | Free-zone WAF controls | Free plan includes custom rules and one rate-limiting rule; managed rules are limited to the Free Managed Ruleset | Primary edge protection candidate; verify current dashboard entitlements |
| Cloudflare Turnstile | Free | Up to 20 widgets, unlimited challenges, 10 hostnames per widget; analytics lookback up to 7 days | Primary CAPTCHA alternative; can be used independently |
| hCaptcha | Free tier exists; commercial use/volume terms need confirmation | Confirm current free-plan terms and privacy requirements before selection | Secondary / unverified for production |
| reCAPTCHA | Free tier/usage allowances may apply, but pricing and terms vary by product version | Confirm current pricing, data processing, accessibility, and vendor dependency before use | Secondary / verify exact SKU |

**Design guardrails:** use server-side verification for challenge tokens; rate-limit authentication, search, messaging, uploads, and public write endpoints; do not rely on CAPTCHA as the only abuse control. Apply privacy review before sending user data to challenge providers.

Official references:
- Cloudflare WAF availability: https://developers.cloudflare.com/waf/
- Turnstile plans: https://developers.cloudflare.com/turnstile/plans/
- hCaptcha pricing: https://www.hcaptcha.com/pricing
- Google reCAPTCHA pricing: https://cloud.google.com/security/products/recaptcha

### B3. API, integration, and load testing

| Tool | Free availability | Use | Limitations / qualification | Registry status |
|---|---|---|---|---|
| Postman Free | $0 individual plan | API client, collections, local runner and core API testing | Cloud monitoring, automation and cloud performance services are usage/plan constrained; local work remains free | Primary manual API testing |
| Bruno | Open source | Git-friendly API collections and local/CI request testing | Team collaboration and hosted features differ from local open-source workflow | Primary lightweight API test runner |
| Hoppscotch | Open-source self-host/community options | API exploration and testing | Hosted and self-hosted feature sets differ; self-hosting adds maintenance | Secondary |
| Grafana k6 | Open source | Scripted HTTP/API load, stress, spike, soak and browser performance tests | Open-source execution is self-managed; hosted Grafana Cloud features have separate limits/pricing | Primary load-test engine |
| Apache JMeter | Open source | Protocol/API load and performance testing | Heavier resource footprint; test plans require careful design | Secondary load-test engine |
| Locust | Open source | Python-based distributed load testing | Requires Python runtime and worker coordination for larger tests | Secondary load-test engine |

**Test policy:** do not run load or stress tests against production without explicit approval. Use staging or local targets, cap virtual users and request rates, and include a kill condition. API contract tests should cover auth/authorization, validation, pagination, rate limits, idempotency, error shapes, and audit logging.

Official references:
- Postman pricing: https://www.postman.com/pricing/
- Bruno: https://www.usebruno.com/
- Hoppscotch: https://hoppscotch.com/
- Grafana k6: https://grafana.com/oss/k6/
- Apache JMeter: https://jmeter.apache.org/
- Locust: https://locust.io/

### B4. CI/CD and build automation

| Provider | Free allowance | Important constraints | Registry status |
|---|---|---|---|
| GitHub Actions | Public-repository standard runners are free; GitHub Free private accounts include 2,000 minutes/month and 500 MB artifact storage | Private usage stops when included quota is exhausted if no payment method is present; avoid larger runners | Primary CI/CD for this GitHub repository |
| GitLab CI/CD Free | No-card Free plan; 400 compute minutes/month for GitLab.com Free namespaces | Bring-your-own runners/storage can be required; quota applies to hosted instance runners | Secondary CI fallback |
| Self-hosted GitHub Actions runners | No GitHub-hosted runner-minute charge | User supplies compute, maintenance, security isolation, and availability | Not preferred; avoid unless necessary |
| CircleCI Free | Free plan exists | Exact monthly credits, concurrency, and project eligibility must be rechecked at onboarding | Unverified candidate; not a dependency |

**Recommended policy:** retain GitHub Actions as the canonical pipeline for this repository. Use GitLab only as a documented portability fallback, not as a second active pipeline. Separate CI validation from deployment workflows; production deployment must remain approval-gated.

Official references:
- GitHub Actions billing: https://docs.github.com/en/billing/concepts/product-billing/github-actions
- GitHub Actions usage: https://docs.github.com/en/actions/concepts/billing-and-usage
- GitLab pricing: https://about.gitlab.com/pricing/
- GitLab compute minutes: https://docs.gitlab.com/ci/pipelines/compute_minutes/
- CircleCI pricing: https://circleci.com/pricing/

### B5. Uptime, incident status, and observability

| Provider | Free availability | Limits / qualification | Registry status |
|---|---|---|---|
| UptimeRobot | No-card free plan | 50 monitors, 5-minute checks, one hosted status page, 3 months of history; REST API 10 requests/minute; checks from North America | Primary external uptime monitor |
| Better Stack | No-card free plan | 10 monitors, 10 heartbeats, one status page, 3-minute checks; verify current commercial eligibility and retention for logs/traces separately | Secondary monitor/status page |
| Upptime | Open source using GitHub Actions and GitHub Pages | GitHub Actions schedules/quotas and GitHub Pages availability apply; public status repository may expose operational metadata | Primary self-managed public status-page fallback |
| Cachet | Open source | Requires hosting, database, patching, backups, and operational ownership | Experimental self-hosted option |

**Observability separation:** uptime checks are not application telemetry. Add structured logs, metrics, traces, error reporting, and audit events separately. Avoid logging credentials, private messages, or sensitive chess/account data.

Official references:
- UptimeRobot free plan: https://uptimerobot.com/free-uptime-monitoring/
- Better Stack monitoring: https://betterstack.com/docs/uptime/monitoring-start/
- Upptime: https://upptime.js.org/
- Cachet: https://cachethq.io/

### B6. Additional managed SQL/database options

| Provider | Free allowance | Constraints | Registry status |
|---|---|---|---|
| Neon Postgres | $0 Free plan; up to 100 projects, 100 CU-hours/project/month, 1 GB storage/project (20 GB aggregate), 5 GB egress/project/month | Intended for prototypes/side projects/small teams; compute and storage quotas apply; AI Gateway prepaid usage requires card/credits | Strong secondary Postgres candidate |
| Turso (now part of Supabase) | Free plan advertises 100 databases, 5 GB storage, 500M rows read and 10M rows written monthly | Recheck migration/ownership and current terms after acquisition; SQLite/libSQL model differs from Postgres | Secondary / verify operational roadmap |
| TiDB Cloud Starter | $0 monthly allowance per organization across up to five eligible instances: 25 GiB row storage, 25 GiB columnar storage, 250M Request Units | Charges apply beyond free allowance; usage caps and spend controls must be configured; MySQL compatibility, not Postgres | Experimental alternative; likely unnecessary complexity |

**Database selection note:** do not add multiple active databases just because free tiers exist. Keep Cloudflare D1 as the current architecture's primary candidate and Supabase/Neon as comparison/fallback candidates until workload, relational needs, backup/restore, connection limits, and data residency are validated. Never split transactional source-of-truth data across providers without a documented consistency and recovery design.

Official references:
- Neon plans: https://neon.com/docs/introduction/plans
- Turso pricing: https://turso.tech/pricing
- TiDB Cloud pricing: https://www.pingcap.com/pricing/

### B7. Object-storage alternatives and free-trial distinction

| Provider | Free availability | Limits / risks | Registry status |
|---|---|---|---|
| Oracle Cloud Object Storage Always Free | 20 GB combined object/archive storage and 50,000 API requests/month after trial expiry in Always Free-only state | Signup/identity verification and account eligibility may be restrictive; region/home-region and service limits apply; verify no card requirement rather than assuming | Secondary candidate, onboarding risk |
| Storj | 30-day free trial; no credit card required | It is explicitly a trial, then paid usage; not a permanent free-tier provider | Free-trial-only; not a permanent fallback |
| Backblaze B2 | Usage-priced; free egress allowance up to 3x average stored data | Storage is paid; do not classify as free storage | Paid low-cost candidate, not free |
| Cloudflare R2 | Existing registry primary candidate | Check current free monthly storage/operation allowances and region/egress details before production sizing | Primary candidate; quota review required |

**Storage guardrails:** personal cloud-drive plans are not substitutes for object-storage APIs or database backup systems. Require automated export, immutable/versioned backup where possible, encryption, restore drills, retention policy, deletion policy, and independent-provider recovery before approving any backup target.

Official references:
- Oracle Always Free resources: https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- Storj pricing: https://www.storj.io/pricing/
- Backblaze B2 pricing: https://www.backblaze.com/cloud-storage/pricing
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/

### B8. Updated qualification and decision register

| Capability | Preferred no-cost baseline | Fallback / alternative | Not approved / caveat |
|---|---|---|---|
| SAST | Semgrep CE + CodeQL for public repo | Trivy configuration scanning | Private CodeQL entitlement needs confirmation |
| Secrets | Gitleaks + repository-level secret hygiene | TruffleHog OSS after license review | GitHub Secret Protection paid for private coverage |
| Dependency vulnerabilities | Dependabot alerts + OSV-Scanner | Trivy | Alerts do not replace patch management |
| WAF / bot | Cloudflare WAF Free + Turnstile | hCaptcha/reCAPTCHA after privacy and quota review | No CAPTCHA-only defense |
| API tests | Postman Free or Bruno | Hoppscotch | Hosted cloud limits differ |
| Load tests | k6 OSS | JMeter / Locust | No production load tests without approval |
| CI/CD | GitHub Actions | GitLab CI Free | Avoid duplicate active pipelines |
| Uptime/status | UptimeRobot | Better Stack / Upptime | North America-only free monitor probes may not represent Philippine user experience |
| Postgres alternative | Neon Free | Turso / TiDB | D1 remains primary candidate pending architecture validation |
| Object storage | Cloudflare R2 | Oracle Always Free | Storj is trial-only; Backblaze B2 is paid usage |

### B9. Mandatory pre-integration checks

Before any provider is connected, record:
1. Exact plan name and date-checked quotas.
2. Card requirement and whether the offer is permanent free, conditional free, or a trial.
3. Commercial-use eligibility and data-processing terms.
4. Hard spend controls, overage behavior, and account suspension behavior.
5. API availability, rate limits, retention, export, deletion, and data residency.
6. Security posture, encryption, access controls, auditability, incident disclosures, and sub-processors.
7. Provider portability and a tested export/restore path.
8. Owner approval before account creation, connection, secrets, staging writes, or production changes.

**No provider in this addendum has been connected, activated, or approved for production.** This update changes documentation only.


## Addendum C — Chess data, media delivery, notifications, analytics, and privacy
**Research date:** 30 December 2026  
**Scope:** Additional application-level providers and public data sources. This is research/documentation only; no account, integration, or production approval is implied.

### C1. Chess platforms, player ratings, and tournament data

| Source | Public data / interface | Cost and access model | Constraints / recommended use | Registry status |
|---|---|---|---|---|
| Lichess API | Player profiles, games, studies, tournaments, broadcasts, puzzles, opening data, and other documented endpoints | Public API is available without a paid API subscription; OAuth is used for authenticated user access | Respect API guidance: one request at a time; on HTTP 429, wait a full minute before resuming. Cache public data and avoid parallel fan-out | Primary public chess-data integration candidate |
| Chess.com PubAPI | Public player profiles, ratings, archives, games, clubs, and tournament-related data | Public read-only API; no paid API plan advertised | Endpoint cache may refresh only every 12 hours; serial requests are supported, parallel requests can trigger 429; include an identifying User-Agent; clearly state CheckmaîtréX is not affiliated with Chess.com and do not copy protected UI/IP | Secondary public data candidate |
| FIDE official ratings download | Official standard, rapid, blitz rating lists in TXT/XML; player ID, name, federation, title, ratings and related fields | Public downloadable rating files; not a guaranteed real-time API | Treat as periodic batch import, retain source period/date and import provenance; confirm reuse terms and avoid scraping undocumented endpoints | Primary official rating snapshot source |
| FIDE official website / calendar | Official federation information, top lists, event/calendar pages | Public website; no general public developer API confirmed in this research | Do not assume HTML pages are a supported API. Seek official data feed/permission for automated calendar imports | Reference source; API status unverified |
| National federations / event organizers | Local ratings, event calendar, pairings and results may be available through organizer feeds | Varies by federation and event; no universal free API | Prefer signed data partnerships, downloadable official files, or organizer-provided exports. Record provenance, update cadence, attribution and permission | Partner-feed candidates; verify individually |
| Tournament platforms and organizers | Event-specific pairings, standings, PGNs, results | Varies; often event-specific | Do not scrape Chess-Results or other sites without explicit documented permission/API terms; ingest only through permitted feeds or user/organizer uploads | Unverified until permission is confirmed |

**Chess data architecture recommendation:**
- Build provider adapters behind a normalized internal schema for players, ratings, events, rounds, pairings, standings, games and broadcasts.
- Keep platform ratings separate from FIDE ratings; never merge rating systems into one unlabeled number.
- Store source, external ID, retrieval timestamp, source period, last successful refresh and attribution/license metadata.
- Cache public data and apply provider-specific request queues, backoff, conditional requests and stale-data indicators.
- Treat FIDE monthly rating files as snapshots, not live ratings.
- Never represent a public read-only API as a game-play or move-submission API.

Official references:
- Lichess API reference: https://lichess-org.github.io/api/
- Lichess API usage/rate-limit guidance: https://lichess.org/page/api-tips
- Lichess Terms of Service and commercial use: https://lichess.org/terms-of-service
- Chess.com PubAPI overview, terms and rate-limit guidance: https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it
- FIDE rating-list downloads: https://ratings.fide.com/download_lists.phtml
- FIDE official site: https://www.fide.com/

### C2. Image, video, and media processing

| Provider | Permanent free offer | Limits / qualification | Registry status |
|---|---|---|---|
| Cloudinary Programmable Media | Free forever; no credit card required; 25 monthly credits | One credit can represent 1,000 transformations OR 1 GB storage OR 1 GB image bandwidth; actual usage combines transformations, storage and delivery. Free plan also supports upload API/widget, image/video transformations, video transcoding and adaptive streaming | Primary managed-media candidate for low-volume use |
| ImageKit Media Processing + DAM | Forever Free; $0/month | 20 GB bandwidth/month, 3 GB DAM storage, 500 video processing units/month, 650 extension units/month, two users and 500 cache purge requests/month. Limit exhaustion pauses the relevant capability until reset; paid plans allow usage-based overage | Strong secondary media candidate |
| Self-hosted media processing (FFmpeg, ImageMagick, libvips) | Open-source tools; no license charge for core use | Compute, storage, bandwidth, patching and deployment are not free; FFmpeg license/build configuration and codec patents require review | Portable option if infrastructure is available |
| Cloud object storage + CDN | Depends on storage/CDN provider | Separate storage, egress, transformation and cache costs must be measured | Architecture pattern, not a single provider |

**Media guardrails:** use signed server-side upload policies, file-type and size validation, malware scanning where available, EXIF/location metadata stripping where appropriate, image dimension limits, video duration limits, and quotas per account. Never expose provider master/API secrets in the browser. Keep original assets separate from generated derivatives and define deletion/retention behavior.

Official references:
- Cloudinary pricing: https://cloudinary.com/pricing
- Cloudinary billing and credits: https://cloudinary.com/documentation/billing_and_plans
- ImageKit Forever Free plan: https://imagekit.io/plans/
- FFmpeg: https://ffmpeg.org/
- ImageMagick: https://imagemagick.org/

### C3. Notifications and event delivery

| Provider | Free offer | Limits / qualification | Registry status |
|---|---|---|---|
| Firebase Cloud Messaging (FCM) | No-cost cross-platform push transport | Requires a trusted server environment to send messages and client integration for Android/iOS/Web; FCM is delivery transport, not a complete notification preference/workflow system | Primary push transport candidate |
| Novu Cloud | $0/month, no credit card required; 10,000 workflow runs/month | Free plan includes all channels, unlimited subscribers, five workflows, two environments, three team members and 24-hour activity feed. Overage may be billed on applicable paid plans; stay on free plan and verify spend controls before use | Primary notification orchestration candidate |
| OneSignal Free | $0/month | Up to 1,000 monthly active users for unlimited mobile push and in-app messaging; web push up to 10,000 subscribers per send; email up to 10,000 sends/month | Secondary managed notification candidate |
| Knock | Free plan advertised at 10,000 messages/month | A message is counted per recipient and channel; verify workflow features, retention and overage behavior for the chosen plan | Experimental alternative |
| Email delivery services | See earlier Brevo and Resend entries | Email is not a substitute for push; maintain bounce, unsubscribe, suppression, sender-domain and abuse controls | Existing candidates; requalify before integration |

**Notification architecture recommendation:** keep a provider-neutral notification domain service. Separate event generation, user preferences, templates, delivery channels, retries, deduplication, quiet hours, device tokens, unsubscribe/suppression, and delivery audit. A provider must never decide authorization or expose private content to an unauthorized recipient.

Official references:
- Firebase Cloud Messaging: https://firebase.google.com/docs/cloud-messaging
- Novu pricing: https://www.novu.co/pricing/
- OneSignal pricing: https://onesignal.com/pricing
- Knock pricing: https://knock.app/pricing

### C4. Product analytics and privacy-conscious measurement

| Provider | Free offer | Limits / qualification | Registry status |
|---|---|---|---|
| PostHog Cloud | No-card free tier; recurring monthly allowances | 1M analytics events, 5K session replay recordings, 1M feature-flag requests, 100K error-tracking exceptions, 1,500 survey responses and other product-specific allowances. Usage above free allowance can be billed on pay-as-you-go; free-plan overages may be dropped. Configure billing limits and minimize personal data | Primary managed product analytics candidate |
| Umami Cloud Hobby | $0/month | Up to 100K events/month, one website, six-month retention; data collection pauses after limit until next month or upgrade | Primary lightweight privacy-oriented analytics candidate |
| Umami self-hosted | Open source, free software | Hosting, database, updates, backups and monitoring are the operator's responsibility | Portable self-hosted alternative |
| Matomo On-Premise | Core software free and open source (GPL) | Requires PHP web server and MySQL/MariaDB; hosting and operations are not free; many advanced features are paid plugins | Secondary self-hosted analytics option |
| Matomo Cloud | Paid hosted service | Not a free-tier candidate | Paid-only |

**Analytics privacy guardrails:** establish an event taxonomy before adding tracking. Do not capture message bodies, private game chat, passwords, authentication tokens, raw FIDE ID documents, or sensitive profile fields. Use pseudonymous identifiers, short retention, access controls, opt-out/consent where required, and deletion workflows. Session replay should be disabled on authentication, payment, private messaging and other sensitive screens unless masking is proven.

Official references:
- PostHog pricing: https://posthog.com/pricing
- Umami pricing: https://umami.is/pricing
- Matomo free/on-premise software: https://matomo.org/free-software/
- Matomo On-Premise FAQ: https://matomo.org/faq/log-analytics-tool/is-matomo-truly-free-to-use-what-are-the-costs-or-requirements/

### C5. Privacy, consent, and web application firewall components

| Tool | Free availability | Scope / limitations | Registry status |
|---|---|---|---|
| Osano Cookie Consent (open-source library) | Free open-source JavaScript consent notice library | A consent banner alone does not establish legal compliance; configure categories, prior consent where required, consent records, vendor inventory and withdrawal behavior | Primary lightweight consent UI candidate |
| OWASP Core Rule Set (CRS) | Free, Apache 2.0 licensed | Generic attack-detection rules for ModSecurity and compatible WAF engines; requires compatible WAF deployment, tuning and operations | Primary open-source WAF rules candidate |
| Cloudflare Turnstile / WAF | See B2 in this registry | Managed edge service; configure server-side token verification, rules and rate limits | Existing primary managed edge candidate |
| Data export/deletion implementation | No vendor required | Must be built into the application and verified against every data store, analytics provider, media bucket, notification provider and backup retention policy | Mandatory internal capability |

**Privacy implementation checklist:** maintain a data inventory and processing purpose for each module; map personal data and retention; publish accurate privacy/terms documents; provide account export and deletion paths; define legal hold and backup expiry behavior; document processors/sub-processors and data regions; and ensure consent state is respected by analytics and optional integrations. This registry is technical preparation, not legal advice or a compliance certification.

Official references:
- Osano Cookie Consent open-source project: https://github.com/osano/cookieconsent
- OWASP CRS project and license: https://owasp.org/projects/crs
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/

### C6. Updated provider-to-capability shortlist

| CheckmaîtréX capability | Preferred candidate(s) | Fallback / alternate | Critical qualification |
|---|---|---|---|
| Player public profiles and games | Lichess API | Chess.com PubAPI | Rate limits, attribution, cache freshness, provider-specific IDs |
| Official FIDE ratings | FIDE official downloadable TXT/XML snapshots | Federation-provided official data | Monthly snapshot freshness, permitted reuse and import provenance |
| Tournament calendar and results | Organizer/federation feeds; documented Lichess endpoints where applicable | Chess.com public tournament data | No unsupported scraping; event coverage must be verified |
| Media upload and processing | Cloudinary | ImageKit; self-hosted tools | Strict quotas, signed uploads, deletion, storage ownership |
| Mobile/web push | FCM | OneSignal | User preferences, token lifecycle, privacy and delivery audit |
| Notification workflows | Novu | OneSignal / Knock | Free workflow quota, overage prevention and channel portability |
| Product analytics | PostHog or Umami | Matomo On-Premise | Data minimization, retention, consent and spend limits |
| Consent UI | Osano Cookie Consent | Custom accessible consent UI | Consent management must match actual tracking behavior |
| WAF rules | Cloudflare WAF | OWASP CRS with compatible engine | Rule tuning, false positives, maintenance and rate limiting |

### C7. Newly identified gaps and decisions still open

1. **FIDE and federation data rights:** obtain explicit reuse/redistribution guidance for bulk rating lists, player identity data, photos and event results before commercial display or redistribution.
2. **Philippine chess coverage:** identify official national/regional federation feeds and event organizer contacts; do not assume a standardized API exists.
3. **Tournament calendar:** decide the authoritative event ingestion model (partner feed, organizer submission, or documented public API) and moderation/verification process.
4. **Media capacity:** estimate expected profile photos, tournament images, short clips, uploads/month, transformations, bandwidth and retention before choosing Cloudinary vs ImageKit.
5. **Notification policy:** define transactional vs promotional notifications, channel opt-ins, quiet hours, per-category preferences, and unsubscribe behavior.
6. **Analytics policy:** select only the minimum analytics provider/features required and establish event taxonomy, consent, retention and deletion.
7. **Privacy operations:** build a processor inventory, user data export/deletion workflow, retention schedule, and backup-expiry process before launch.

**No service in this addendum has been connected, activated, or approved for production.** The update is documentation-only.


## Addendum D — Identity, realtime/chat, search, AI gateways, moderation, and disaster recovery
**Research date:** 30 December 2026  
**Scope:** Provider comparison and architecture guardrails. This is documentation only; no accounts, keys, integrations, staging writes, or production changes are authorized by this entry.

### D1. Authentication and identity alternatives

| Provider | Free offer | Important constraints | Registry status |
|---|---|---|---|
| Auth0 Free | Up to 25,000 monthly active users; no card required to sign up | Custom domain requires card verification; some enterprise/production features and higher limits require paid plans. Confirm exact current feature matrix before choosing | Strong secondary identity candidate |
| Clerk Hobby | Up to 50,000 monthly retained users per app; no card required | MRU is not the same metric as MAU; branding, MFA and other advanced features have plan limits. Exceeding free allowance requires paid plan | Existing strong candidate; compare MRU semantics |
| Firebase Authentication Spark (standard Auth) | No-cost Email/Password and supported social methods; email-link sign-in is 5/day; verification/reset email quotas apply | Initial CMX Email/Password credential provider | Selected by owner for initial CMX Login (D60); Identity Platform and phone/SMS auth excluded |
| Appwrite Cloud | Free plan includes 75K MAU | Project inactivity pause and platform quota limits apply; validate auth providers, email/SMS delivery and export paths | Secondary integrated BaaS candidate |
| Supabase Auth | Included in Supabase Free | Free project pause/inactivity and project-level quota constraints apply; validate provider configuration, SMTP and recovery behavior | Secondary if Supabase database selected |
| Self-managed standards-based auth (OIDC/OAuth 2.1 libraries) | Open-source libraries can be used without provider subscription | The app becomes responsible for account lifecycle, secure sessions, MFA, recovery, abuse protection, key rotation and incident response | Not recommended as a shortcut; only with security review |

**Identity recommendation:** select one identity source of truth. Keep internal user IDs independent of vendor IDs, store external identity mappings, and design a tested migration/export path. Use authorization roles and permissions in the application backend; do not treat frontend claims or provider organization metadata as sufficient authorization. Avoid maintaining multiple active login providers without an explicit account-linking and recovery design.

Official references:
- Auth0 pricing and free-plan FAQ: https://auth0.com/pricing and https://auth0.com/faq
- Clerk pricing: https://clerk.com/pricing
- Firebase Authentication limits: https://firebase.google.com/docs/auth/limits
- Appwrite pricing: https://appwrite.io/pricing
- Supabase pricing: https://supabase.com/pricing

### D2. Realtime, presence, chat transport, and live updates

| Provider | Free offer | Important constraints | Registry status |
|---|---|---|---|
| Supabase Realtime | Included in Supabase Free; documented quota of 2 million messages and 200 peak connections | Realtime quota is shared by project; message fan-out can consume quota quickly. Persistent chat history still belongs in a database with authorization rules | Primary if Supabase is selected |
| Ably Free | 500 monthly active users; no credit card and no time limit | Free package is intended for hobby/POC workloads; check message/connection limits and data residency before production | Secondary managed realtime candidate |
| PubNub Free | 200 MAU or 1 million transactions/month (whichever is reached first), 1 GB storage with 7-day retention, up to 10 keysets; no card | Function deployments stop after 7 days; short message retention; MAU/transaction ceiling is restrictive | Secondary/experimental fallback |
| Socket.IO | Open source | Requires a continuously available server, scaling adapter, sticky-session/transport planning and operational monitoring | Portable self-managed option |
| Cloudflare Durable Objects + WebSockets | Platform free-tier allowances may apply under Workers; see Cloudflare pricing and existing registry | Compute, requests, storage, duration and network limits apply; architecture requires Durable Object ownership and lifecycle design | Strong candidate for Cloudflare-native realtime |
| Pusher Channels | Free Sandbox exists for development | Free sandbox is not treated as an assumed production allowance; verify current message and connection limits | Development-only until requalified |

**Realtime design:** distinguish ephemeral presence/typing/game clock events from durable chat messages, invitations, moderation actions and game records. Persist durable messages in the canonical database. Apply server-side membership authorization on every channel, message size caps, per-user rate limits, replay protection, reconnect/backoff, idempotency and moderation/reporting. Never trust a client-supplied room ID or user ID.

Official references:
- Supabase Realtime pricing: https://supabase.com/docs/guides/realtime/pricing
- Ably Free package: https://ably.com/docs/platform/pricing/free
- PubNub pricing: https://www.pubnub.com/pricing/
- Socket.IO: https://socket.io/
- Cloudflare Durable Objects: https://developers.cloudflare.com/durable-objects/
- Pusher pricing: https://pusher.com/channels/pricing/

### D3. Search engine options

| Provider | Free availability | Limits / constraints | Registry status |
|---|---|---|---|
| Meilisearch Community Edition | Open-source MIT engine; commercial use permitted | Managed Meilisearch Cloud is paid, starts around $20/month and offers a 14-day trial; Enterprise Edition has separate commercial licensing | Primary self-managed search candidate |
| Typesense Cloud | New account free cluster: 0.5 GB memory, 2 vCPU burst, one node; no payment method for free-tier cluster | First 720 cluster-hours and 10 GB bandwidth are lifetime one-time allowances, not monthly recurring free. Beyond free requires payment method/prepaid credit and incurs hourly cost | Experimental one-time trial-like cloud allowance |
| Typesense open source | Open-source server available | Hosting, compute, storage, patching and backups are operator responsibility | Secondary self-managed candidate |
| Database-native search | Often included with the selected database (e.g., SQL full-text indexes) | Relevance, typo tolerance, faceting and indexing capabilities may be less advanced; evaluate actual use cases before adding a search service | Preferred initial architecture to avoid extra service |
| Algolia hosted search | Free build/test allowance may be available depending on current plan | Production free-tier eligibility and quota were not established in this research; do not rely on old Build plan references | Unverified until current terms confirmed |

**Search recommendation:** begin with database-native search for user, event and game metadata. Add a dedicated engine only when search quality, indexing volume or latency benchmarks justify it. Keep search indexes rebuildable from canonical database records; never make the search index the system of record.

Official references:
- Meilisearch licensing and engine: https://github.com/meilisearch/meilisearch
- Meilisearch Cloud pricing: https://www.meilisearch.com/pricing
- Typesense Cloud free-tier rules: https://cloud-help.typesense.org/article/how-does-the-free-tier-work
- Typesense Cloud pricing: https://cloud.typesense.org/pricing/calculator
- Algolia pricing: https://www.algolia.com/pricing/

### D4. AI model gateways and free inference

| Provider | Free availability | Important constraints | Registry status |
|---|---|---|---|
| OpenRouter Free | Access to 25+ free models and 4 free providers; no platform fee; 5 workspaces | Free models are capped at 20 requests/minute and 50/day when less than $10 lifetime credits have been purchased; no budget controls on Free. Free endpoints may have data collection policies unsuitable for private code or personal data | Experimental fallback/model discovery, not a guaranteed production inference layer |
| Kilo Gateway | Free models are available, including anonymous access for free models; paid inference is pass-through provider pricing | Paid models require credits/provider billing. Free-model requests are rate-limited per IP; Kilo documents 200 requests/hour/IP. Provider-specific data policies and availability vary | Secondary AI gateway; qualify models individually |
| Direct provider free tiers | Some model providers publish free quotas | Quotas, availability, geography, data use and model access can change; a free quota is not an SLA or uptime commitment | Provider-by-provider fallback pool |
| Local/open-weight inference | Model weights and runtimes may be open source | Requires suitable hardware, memory, storage, power and ongoing maintenance; phone/low-resource hosting is not assumed | Optional offline/controlled fallback, not default architecture |
| Vercel AI Gateway | Gateway may offer model routing and provider integrations | Do not assume permanent free inference; provider inference costs remain and account plan limits apply | Unverified for zero-budget production |

**AI policy:** never route private messages, account data, private games, secrets, source code or personally identifiable data to a free model provider unless the provider's data handling, retention and training policy is explicitly reviewed and approved. Maintain an allowlist of models/providers, task-specific permissions, redaction, token ceilings, timeouts, retries, per-user quotas and audit logs. Free model availability is volatile and must not be a hard dependency for core app functionality.

Official references:
- OpenRouter pricing and free limits: https://openrouter.ai/pricing
- OpenRouter API limits: https://openrouter.ai/docs/api_reference/limits
- Kilo Gateway authentication: https://kilo.ai/docs/gateway/authentication
- Kilo Gateway usage and billing: https://kilo.ai/docs/gateway/usage-and-billing
- Vercel AI Gateway: https://vercel.com/ai-gateway

### D5. Content moderation and community safety

| Provider/tool | Free availability | Scope / constraints | Registry status |
|---|---|---|---|
| Perspective API | Historically free; service scheduled to end after 2026 | Official support notice says API will no longer be in service after 2026; do not integrate into a new system | Retiring; exclude from new architecture |
| Lasso Moderation API | Free workspace: 1,000 content items/week; API docs state 1,000 pieces/week for free workspaces | Paid Lite starts at $99/month; external vendor processes content; verify data processing, retention, languages, false positives and export before use | Experimental small-volume trial/fallback, not permanent production assumption |
| OWASP moderation workflow + human review | No vendor cost for the workflow itself | Requires staff time, reporting queues, escalation, evidence handling, appeals and policy enforcement | Mandatory internal baseline |
| Custom deterministic filters | No provider fee | Can catch spam patterns, prohibited URLs, flood/rate abuse and known slurs, but cannot reliably understand context or replace human review | Complementary only |
| Open-source moderation models | Some model weights/tools are open source | Compute and maintenance costs remain; language, bias, false-positive and adversarial testing required | Experimental self-managed option |

**Important correction to legacy references:** Perspective API is not a viable new dependency. Its official support notice says it will no longer operate after 2026. Remove it from any future shortlist or migration plan. Lasso's API free workspace quota is 1,000 items/week, but its commercial pricing page lists paid Lite at $99/month; classify its free workspace as a limited evaluation option rather than a permanent no-cost guarantee.

**Moderation workflow required for CheckmaîtréX:** user report submission; report evidence and audit trail; severity-based triage; moderator roles and separation of duties; content hide/restore; account warnings, temporary restrictions and bans; appeals; abuse-rate controls; retention and deletion; and moderator action logs. Automated scores should suggest review, not silently make irreversible decisions without a defined policy.

Official references:
- Perspective API sunset notice: https://support.perspectiveapi.com/s/?language=en_US
- Lasso free workspace API limits: https://api-reference.lassomoderation.com/
- Lasso pricing: https://www.lassomoderation.com/pricing/
- OWASP: https://owasp.org/

### D6. Database backup and disaster-recovery tooling

| Tool | Free availability | What it provides | Constraints / status |
|---|---|---|---|
| pgBackRest | Free open-source MIT license; commercial use permitted | PostgreSQL full/differential/incremental backups, parallel restore, compression, remote repositories, retention, and integration with S3/Azure/GCS-compatible storage | Primary PostgreSQL backup tooling candidate where operator controls PostgreSQL |
| Databasus | Free open-source, self-hosted | Scheduled PostgreSQL backups, encryption, health checks and multiple storage destinations | Secondary operator-friendly PostgreSQL backup candidate; verify version maturity and restore behavior |
| WAL-G | Open-source backup/recovery tool | PostgreSQL WAL archiving and backup to object storage | Secondary technical candidate; operational expertise required |
| SQLite backup/export | SQLite's native backup API and online backup mechanisms are available without a hosted provider | Consistent database snapshots and exports | Relevant only if SQLite/libSQL/Turso is selected; design snapshots and restore tests |
| Cloudflare D1 export / platform backup capabilities | Platform-specific export/backup options | Database export and migration tooling; validate exact retention and point-in-time recovery guarantees | Candidate, not a substitute for an independently stored backup |
| Managed database provider backups | Included/available depending on plan | Convenience and provider-side recovery | Free-tier backup frequency, retention and PITR may be limited; independently export data |

**Disaster-recovery policy:** backups must be encrypted, automated, monitored, stored separately from the primary database/provider, and periodically restored into an isolated environment. Record RPO/RTO objectives, backup age, retention, key recovery, restore logs and data integrity checks. A successful backup job is not proof of recoverability. Keep at least one export path that does not depend on the primary vendor's control plane.

Official references:
- pgBackRest: https://pgbackrest.org/
- Databasus: https://databasus.com/
- WAL-G: https://github.com/wal-g/wal-g
- SQLite backup API: https://www.sqlite.org/backup.html
- Cloudflare D1: https://developers.cloudflare.com/d1/

### D7. Consolidated decision implications

1. **Authentication:** compare Auth0 Free, Clerk Hobby, Firebase Auth and Appwrite against actual required login methods, custom domain needs, MFA, account export and no-card constraints. Select one identity provider only after feature-by-feature verification.
2. **Realtime:** if the chosen database is Supabase, start by benchmarking Supabase Realtime's free quota. If the backend remains Cloudflare-native, evaluate Durable Objects/WebSockets before adding Ably or PubNub.
3. **Search:** database-native search first. Meilisearch CE is a portable open-source expansion; Typesense Cloud free hours are one-time, not recurring.
4. **AI:** free gateway models are best-effort and rate-limited. They must never be a critical dependency for chess gameplay, account security, moderation enforcement or other deterministic app features.
5. **Moderation:** Perspective API must be excluded from new integrations due to its announced shutdown. Build the report/review/appeal workflow internally and treat external AI moderation as optional assistance.
6. **Recovery:** PostgreSQL backup tools do not automatically solve D1 backups. The selected database must have a documented independent export, encryption and restore plan.

### D8. Open qualification items

- Confirm exact auth features needed: email/password, Google/Apple sign-in, passkeys, email verification, MFA, account recovery, organization roles, and age/privacy requirements.
- Decide whether Messenger requires presence, typing indicators, read receipts, attachments, voice/video, group chat, moderation, and message retention.
- Define search requirements: global player search, fuzzy name matching, FIDE ID lookup, event facets, game PGN search, multilingual support and index refresh.
- Define AI use cases and data classes before selecting gateway/model. Public chess commentary is not equivalent to private account or messaging data.
- Select moderation policy and escalation/appeal process before choosing any third-party scoring provider.
- Define RPO/RTO and conduct restore drills for each datastore and object store.

**No provider in this addendum has been connected, activated, or approved for production.** This update changes documentation only.


---

## Addendum D9 — Chess engine, PGN, federation data, translation, documents and archival
**Research date:** 30 December 2026  
**Scope:** Specialist capabilities needed for chess analysis, player/rating data, PGN workflows, multilingual support, email delivery, document generation and object archival. This is provider research only; it does not authorize integration.

### D9.1 Chess engine and analysis

| Candidate | Free model / capability | Constraints and decision |
|---|---|---|
| Stockfish | Free, open-source UCI chess engine; supports local/native execution and can be compiled for different targets. | **Strong technical candidate, license review required.** Stockfish is GPL-3.0. Distribution of binaries requires the corresponding source and license compliance; modifications must be made available under GPL-3.0. Do not assume it can be bundled into a differently licensed proprietary app without legal review. |
| Lichess Stockfish NNUE WASM | Open-source WebAssembly port used for client-side analysis on Lichess. | **Strong browser-side candidate, license and build review required.** Validate browser memory, worker lifecycle, mobile battery/thermal impact, engine version, NNUE network packaging and GPL obligations. |
| Server-hosted Stockfish | Self-managed engine worker behind a job queue. | **Experimental/compute-dependent.** No permanent free hosting guarantee identified. Use only if asynchronous server analysis is required; enforce queue limits, timeouts, concurrency caps and per-user quotas. |

Sources:
- Stockfish repository and GPL-3.0 license: https://github.com/official-stockfish/Stockfish
- Stockfish terms of use: https://github.com/official-stockfish/Stockfish/blob/master/README.md
- Lichess Stockfish NNUE WASM: https://github.com/lichess-org/stockfish-nnue.wasm

**Architecture note:** Prefer client-side analysis for ordinary interactive analysis where device capability allows. Server-side analysis should be a separate queued workload, not part of the critical move-validation path. The deterministic chess rules engine remains authoritative for legal moves and game state.

### D9.2 PGN and chess-data processing

| Candidate | Capability | Classification |
|---|---|---|
| python-chess | PGN read/write, move generation and validation, UCI/XBoard engine communication, Polyglot books and Syzygy tablebase probing. | **Strong open-source candidate; GPL-3.0 review required.** Best suited to a Python backend worker or data pipeline, not automatically a browser dependency. |
| Existing TypeScript chess libraries | PGN parsing and game representation can remain in the app's TypeScript ecosystem. | **Preferred for frontend portability**, subject to the exact library's license, parser robustness and test coverage. |
| Custom PGN import/export adapter | Normalize tags, variations, comments, clocks, NAGs and malformed input into a stable internal representation. | **Required application capability**, not a third-party provider. |

Source: https://github.com/niklasf/python-chess

**Required validation:** round-trip PGN tests; nested variations; comments and annotations; Unicode player/event names; clock annotations; malformed and oversized input; duplicate games; encoding detection; import/export compatibility; safe parsing limits. Treat uploaded PGN as untrusted input.

### D9.3 Official rating lists and federation data

| Source | What is verifiable | Classification / limitation |
|---|---|---|
| FIDE Rating List downloads | Official downloadable TXT and XML lists for Standard, Rapid and Blitz, including combined files and player identifiers, federation and rating fields. | **Primary source for periodic FIDE rating snapshots.** This is a downloadable dataset, not evidence of a supported unrestricted real-time API. Store source date and import provenance. |
| Philippine chess federation / national tournament feeds | No verified, stable, documented public API was established in this research batch. | **Unverified.** Do not scrape or claim official integration. Obtain federation permission, data format, update cadence, redistribution rights and correction process first. |
| Tournament organizers | Event-specific pairings, standings and results may be published through organizer-selected platforms. | **Per-event integration only.** Verify terms and organizer authority before ingestion or republication. |

Official FIDE download page: https://ratings.fide.com/download_lists.phtml

**Data governance:** Preserve source and effective date; distinguish FIDE-verified identifiers/ratings from user-entered or organizer-supplied values; handle inactive status and rating periods; provide correction and dispute workflows. A FIDE rating import must never silently overwrite a user's app-specific rating.

### D9.4 Translation and localization

| Candidate | Free model | Classification / decision |
|---|---|---|
| LibreTranslate | Open-source machine-translation API powered by Argos Translate; can be self-hosted. | **Open-source fallback, not a free managed API guarantee.** Hosted API keys are paid; self-hosting still consumes compute and requires language-model maintenance. |
| Argos Translate | Open-source translation library/engine used by LibreTranslate. | **Experimental/offline candidate.** Evaluate supported language pairs and translation quality, especially Filipino/English chess terminology. |
| Human-reviewed localization | Maintained application string catalogs with review and glossary. | **Preferred source of truth.** Machine translation may propose drafts but must not overwrite reviewed product copy. |

Sources:
- LibreTranslate docs: https://docs.libretranslate.com/
- LibreTranslate API-key guidance: https://docs.libretranslate.com/guides/manage_api_keys/

**Implementation guardrail:** Use stable message keys, pluralization, locale fallback, date/number formatting and a chess-specific glossary. Do not send private messages, profile data or private game records to third-party translation services by default.

### D9.5 Transactional email and deliverability

| Provider | Verified free allowance | Classification / limitations |
|---|---|---|
| Brevo | Free plan is time-unlimited and includes 300 email sends/day. Transactional email beyond the daily allowance can be queued up to a stated 1,000-message retry queue; excess messages are not delivered. | **Strong candidate for low-volume transactional email**, subject to sender/domain verification, deliverability monitoring and account eligibility. |
| Resend | Previously catalogued free allowance: 3,000 emails/month, 100/day. | **Candidate; re-check current plan and sender/domain restrictions before selection.** |
| SMTP from a personal mailbox | Not a dependable application email service. | **Not recommended** for production verification, password recovery or notification delivery. |

Sources:
- Brevo free-plan limits: https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan
- Brevo transactional retry queue: https://help.brevo.com/hc/en-us/articles/8292912279954-Add-or-remove-emails-from-your-plan

**Required controls:** SPF, DKIM and DMARC; verified sending domain; bounce/complaint handling; suppression list; idempotent event delivery; rate limits; template versioning; no secrets or sensitive data in email URLs; separate security-critical messages from marketing preferences.

### D9.6 Document and PDF generation

| Candidate | Capability | Classification / limitations |
|---|---|---|
| WeasyPrint | HTML/CSS to PDF; BSD-licensed free software. | **Strong candidate for server-side reports and printable certificates.** Requires a compatible runtime and careful font/layout testing. |
| Gotenberg | Docker-based HTTP API for HTML/web pages and office documents to PDF; can merge, split, stamp, sign, encrypt, redact and produce PDF/A or PDF/UA workflows. MIT-licensed project. | **Strong technical candidate, infrastructure-dependent.** It is software, not a free hosted service; hosting, memory and runtime costs remain. |
| Browser print / client-side PDF | Browser-generated print output for simple user-owned exports. | **Low-infrastructure fallback.** Test Android and desktop pagination, fonts, page breaks and accessibility. |

Sources:
- WeasyPrint documentation and BSD license: https://doc.courtbouillon.org/weasyprint/stable/
- Gotenberg documentation: https://gotenberg.dev/docs/getting-started/introduction/
- Gotenberg project/license: https://github.com/gotenberg/gotenberg

**Document integrity requirements:** server-authoritative identifiers and timestamps for official records; template version; audit trail; predictable pagination; accessible text; font embedding where permitted; PDF metadata hygiene; signed/verified documents only where a real signing process exists. Do not label a generated certificate as FIDE- or federation-issued unless that authority actually issued it.

### D9.7 Object storage and archival

| Candidate | Verified free allowance | Classification / limitation |
|---|---|---|
| Cloudflare R2 Standard | 10 GB-month storage, 1 million Class A operations/month, 10 million Class B operations/month; internet egress is free. Infrequent Access is excluded from the free tier and has retrieval charges. | **Strong primary object-storage candidate**, already catalogued; enforce budget alerts/quotas and confirm account billing setup before activation. |
| Oracle Cloud Object Storage Always Free | Previously catalogued allowance: 20 GB combined object/archive storage and 50,000 API requests/month after trial expiry. | **Secondary candidate; account/region eligibility and card requirements must be revalidated.** |
| Personal cloud-drive providers | Consumer storage quotas vary and may include inactivity deletion, device limits or restricted automation. | **Personal/manual export only** until commercial use, API access, encryption, durability, deletion and automated restore are verified. |

Sources:
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Cloudflare R2 product pricing: https://www.cloudflare.com/products/r2/

**Archive design:** separate hot user media from cold exports and backups; use opaque object keys; private-by-default buckets; short-lived signed URLs; checksum verification; encryption; lifecycle policy; retention/legal-hold rules; deletion propagation; independent restore tests. R2 is object storage, not a database backup strategy by itself.

### D9.8 Updated provider selection guidance

1. **Chess analysis:** evaluate client-side Stockfish WASM first, subject to GPL-3.0 compliance and Android performance tests. Keep server analysis optional and queued.
2. **PGN:** retain a typed internal PGN contract and add parser/round-trip/fuzz tests. python-chess is a useful backend option but its GPL-3.0 license needs review.
3. **Ratings:** use official FIDE monthly files for periodic FIDE snapshots. Do not claim a Philippine federation API until an authorized, documented feed is confirmed.
4. **Localization:** reviewed string catalogs are authoritative; LibreTranslate/Argos may assist drafts but are not assumed to be free hosted services.
5. **Email:** Brevo's 300/day free allowance is a candidate for low-volume transactional mail, but deliverability and sender verification are release gates.
6. **PDF:** WeasyPrint or Gotenberg are open-source software choices, not free hosted compute. Choose based on runtime and output requirements.
7. **Storage:** R2 remains the leading app-object-storage candidate within its free allowance; it does not replace independent encrypted database backups.

### D9.9 Open questions and release gates

- Confirm the app's distribution license before bundling Stockfish or GPL-licensed chess libraries.
- Test Stockfish WASM on target Android devices for CPU, memory, battery, worker termination and offline behavior.
- Decide whether analysis is local-only, asynchronous server-side, or both.
- Define canonical PGN schema and supported PGN feature set.
- Confirm FIDE data import cadence, attribution and redistribution rights.
- Obtain an authorized Philippine federation source or keep federation-specific data marked unavailable/unverified.
- Approve language list and human review workflow.
- Verify email domain ownership and authentication records before sending.
- Compare PDF output quality and accessibility on Android and desktop.
- Verify storage account billing behavior, quotas and restore path before any production use.
- Define backup RPO/RTO and run restore drills independent of the primary provider.

**No provider was connected, no account was created, no secrets were added, and no staging or production systems were changed. This addendum is research/documentation only.**


---

## Addendum D10 — Mandatory provider redundancy, fallback and independent recovery framework
**Research date:** 30 December 2026  
**Priority:** Architecture-wide requirement. This addendum applies to every provider category in this registry, not only newly researched providers.  
**Budget constraint:** $0 recurring cost target; free tiers only. No card, paid trial, automatic paid overage or paid failover may be assumed acceptable.

### D10.1 Non-negotiable redundancy rule

Every provider dependency must have a documented continuity plan before it can be approved for production. The plan must identify:

1. **Primary provider** — selected default service.
2. **Secondary provider or alternate operating mode** — a genuinely usable fallback, not merely a name in a list.
3. **Independent export/backup** — data or configuration remains recoverable outside the primary provider.
4. **Failover trigger** — objective conditions for switching, including outage, quota exhaustion, account suspension, security incident, unacceptable latency or provider retirement.
5. **Failover procedure** — tested steps, responsible owner, DNS/configuration/secret changes and rollback.
6. **Data consistency method** — how records created or changed during an outage are reconciled.
7. **Recovery verification** — restore/failback test and evidence.
8. **Free-tier feasibility** — verify both primary and fallback can operate within their own free quotas at expected load, with no surprise paid usage.

A fallback is not production-ready merely because a vendor advertises a free tier. It must pass account eligibility, API access, commercial-use, quota, data export, restore and test checks.

### D10.2 Redundancy levels

| Level | Meaning | Acceptability |
|---|---|---|
| R0 — No fallback | Single provider; no usable alternative. | **Not acceptable for critical production dependencies.** May be temporarily tolerated for non-critical optional features with graceful degradation and documented risk. |
| R1 — Manual portability | Data/configuration can be exported and restored to an alternative, but failover is manual. | Acceptable for low-frequency or non-critical services when RTO is documented. |
| R2 — Tested standby | A second provider or alternate mode has been tested, with runbook and data synchronization/export procedure. | Target for critical services under the free-tier constraint. Standby need not run continuously if it can be activated within the agreed RTO. |
| R3 — Active-active | Multiple providers serve live traffic and data is synchronized continuously. | Not the default: costly in engineering, quotas and consistency risk. Use only where justified and demonstrably free. |

**Important:** “two free accounts” does not automatically mean high availability. Free accounts may share a vendor control plane, region, identity provider, quota pool, network dependency or suspension policy. Record correlated failure risks.

### D10.3 Service-by-service primary, fallback and recovery matrix

The entries below are candidate patterns, not approved integrations. Provider choices remain subject to the registry's normal qualification checklist.

| Service / provider family | Primary candidate | Fallback / alternate mode | Independent data/config backup | Failure behavior and caveats |
|---|---|---|---|---|
| Edge compute / API hosting (Workers) | Cloudflare Workers | Portable application adapter to another free-eligible edge/serverless host; static/read-only mode where possible | Version-controlled source, deployment artifacts, environment-variable inventory without values, route/DNS manifest | Keep business logic platform-neutral. A second host is only a candidate until free quotas, runtime compatibility and deployment are tested. |
| D1 relational database | Cloudflare D1 | Export/import to a separately hosted SQLite-compatible or PostgreSQL datastore; application read-only mode during migration | Scheduled encrypted logical exports to an independent object store plus schema/migration files in Git | D1 Time Travel is useful provider-native recovery, but not independent vendor disaster recovery. Current docs state 7 days on Workers Free and 30 days on Workers Paid; verify database storage subsystem compatibility. |
| PostgreSQL (Neon / Supabase / other) | One selected PostgreSQL provider only | A second portable PostgreSQL provider or a separately restorable local/offline PostgreSQL dump | Encrypted pg_dump/logical backups, schema migrations, role/permission inventory and restore tests stored independently | Neon Free includes up to 6 hours of instant-restore history and one manual snapshot; not a substitute for off-provider backups. Supabase Free does not provide automatic daily backups; manually export using its documented CLI workflow. |
| Authentication (Clerk / Auth0 / Firebase / Appwrite / Supabase) | One authoritative identity provider | A pre-designed portable identity migration path; emergency recovery/admin access that does not depend solely on the same IdP | User ID mapping, verified email/phone status, provider subject IDs, role/permission exports where supported, recovery-code policy; never export password hashes unless legally and technically supported | Do not casually run two independent user stores or dual-write credentials. Preserve stable internal user IDs. Passwords/passkeys may not be portable; plan account linking and secure re-verification. |
| Email delivery (Brevo / Resend / other) | One transactional email provider | Second SMTP/API adapter with verified sender domain; user-facing in-app notification fallback | Template source, sender/domain DNS records, suppression/bounce state, event IDs and delivery audit log | Queue and retry idempotently. Do not send duplicate password-reset or verification messages during provider switching. |
| Push notifications (FCM / OneSignal) | FCM or selected push service | In-app notification inbox; alternate push adapter where device token/provider support allows | Canonical notification events and user preferences in app database; device token lifecycle metadata | Push delivery is best-effort. Never make push the only record of a security or account event. Device tokens are not necessarily portable between push providers. |
| Realtime / Messenger (Durable Objects / Supabase Realtime / Ably / PubNub / Socket.IO) | One selected realtime transport | Polling or reconnect-based REST sync; alternate WebSocket adapter if separately tested | Persist messages, attachments metadata, read states and moderation actions in the canonical database; export attachment objects separately | Realtime is a delivery channel, not the message system of record. On outage, users must reconnect and fetch missed messages from durable storage. |
| Object storage / media (R2 / Cloudinary / ImageKit / other) | One selected object store for originals | Secondary object store or user re-upload workflow for non-critical derivatives | Independent encrypted object export with manifest, checksum, MIME type, size, owner, visibility and retention metadata | Maintain provider-neutral object keys and metadata. Cloudinary/ImageKit transformations are not equivalent to original-file backups. Do not assume free egress/API quotas for bulk migration. |
| Search (DB-native / Meilisearch / Typesense / Algolia) | Database-native search initially | Rebuildable DB query or local index; second search engine only if necessary | Canonical records remain in database; index schema and rebuild job in Git | Search indexes are derived data. Rebuild them from canonical records; do not treat the index as the only copy. |
| AI gateway / model provider (OpenRouter / Kilo / direct APIs) | Configurable provider router | Another eligible free model/provider; deterministic non-AI workflow | Prompt templates, model/provider IDs, policy versions, structured outputs and evaluation fixtures in Git; no private user data in provider logs by default | AI is optional and non-critical. On quota/outage, queue or disable AI features and preserve core chess, accounts and data operations. Free-model availability and limits can change without notice. |
| Chess engine / Stockfish | Client-side Stockfish WASM where supported | Existing deterministic rules engine plus user-visible analysis-unavailable state; alternative engine build only after license/performance review | Pin engine version, source commit, network/binary checksums, build instructions and license notices | Legal move validation must not depend on remote engine availability. Server analysis is optional and queueable. |
| Chess public data (Lichess / Chess.com / FIDE files) | Source-specific adapter per dataset | Another authorized source where equivalent data and rights exist; otherwise mark source unavailable and retain last verified snapshot | Store raw source files/responses where terms allow, retrieval timestamp, source URL, parser version and normalized records | Never silently substitute one rating system for another. Respect each source's rate limits and redistribution terms. No unverified federation API. |
| Analytics (PostHog / Umami / Matomo) | One selected analytics tool | First-party aggregate counters or disable analytics | Event schema, privacy settings, dashboards/configuration export and minimal aggregate data export | Analytics outage must not affect product operation. Do not duplicate sensitive events across vendors merely for redundancy. |
| Error tracking (Sentry / Better Stack / alternatives) | One selected error tracker | Structured server logs and health endpoints; second tracker only if free quotas justify it | Application logs with redaction, release identifiers, stack traces without secrets and alert rules in version control | Monitoring and error-tracking vendor outage must not hide the app's own health endpoint or logs. |
| Uptime / status / incident communication | One external monitor | Independent synthetic check or a second free monitor; static status page hosted separately | Status page source, incident templates, monitor inventory, escalation contacts and incident log | Avoid monitoring a provider solely from within that same provider. A status page must remain reachable during primary hosting failure. |
| CI/CD and source control (GitHub Actions / alternatives) | GitHub Actions | Reproducible manual release workflow and portable build scripts; alternate CI only if free quotas are confirmed | Git repository, release artifacts, workflow files, dependency lockfiles, SBOM and signed checksums where supported | Keep builds reproducible. CI outage must not cause unreviewed or automatic production deployment. |
| Security scanning (CodeQL / Semgrep / Gitleaks / Trivy / OSV) | Multiple independent scanners where practical | Local/open-source scanner workflow and manual security review | Scan configuration, suppression rationale, SBOM, findings and remediation history | One scanner is not a complete security control. Secret revocation and incident response remain independent of scanner availability. |
| Translation (LibreTranslate / Argos / other) | Human-reviewed locale catalog | English/Filipino fallback strings; no external translation service | Source locale files, glossary, reviewed translations and version history | Never block core workflows on translation API uptime. Never transmit private messages for automatic translation by default. |
| PDF/document generation (WeasyPrint / Gotenberg / browser print) | Portable HTML/CSS template pipeline | Browser print or alternate renderer | Templates, fonts/licenses, source data, output checksum and generation audit metadata | Preserve source data so documents can be regenerated. Renderer outage must not destroy official records. |
| Maps/geocoding (MapLibre / Nominatim / alternate tile/geocoder) | Optional map adapter | Text address/venue and cached permitted coordinates | Venue records and provider attribution/license metadata | Do not make venue discovery or tournament registration depend on one free geocoder. Respect usage policies; public Nominatim is not a bulk production geocoding service. |
| Backup/archive provider | One independent object-storage target | Second export destination or user-controlled encrypted download | Encrypted backup manifests, checksums, retention metadata and restore instructions | A backup stored only with the database vendor is not independent. Test restore from a different account/provider. |

### D10.4 Verified recovery facts added to the decision process

- **Cloudflare D1:** Time Travel is provider-native point-in-time recovery. Current official documentation says the Workers Free plan can restore within the last 7 days and Workers Paid within 30 days; it is always enabled and has no separate restore charge. Confirm the database uses the supported production storage subsystem. Source: https://developers.cloudflare.com/d1/reference/time-travel/
- **Neon Free:** includes up to 6 hours of instant-restore history (limited to 1 GB of changes per project) and one manual snapshot. Free compute can suspend when monthly CU-hours or transfer limits are exhausted, which can also prevent exports until service resumes. Sources: https://neon.com/docs/introduction/plans and https://neon.com/docs/postgres/backup-restore/branch-restore
- **Supabase Free:** does not automatically provide daily backups. Supabase recommends manual exports using its CLI for free projects. Database backups do not include objects in Supabase Storage; those objects require a separate backup. Sources: https://supabase.com/kb/faqs/platform/free-plan-backups and https://supabase.com/docs/guides/platform/backups
- **Cloudflare Workers:** deployments can be rolled back to a previously deployed version, but rollback is not a replacement for data backups and asset compatibility must be checked. Source: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/

### D10.5 Canonical data ownership and provider portability

To prevent lock-in and inconsistent fallback behavior:

1. Every domain entity must have an application-owned stable ID, independent of provider IDs.
2. Define canonical schemas for users, profiles, ratings, games, PGNs, tournaments, messages, notifications, media metadata, moderation records and audit events.
3. Keep provider IDs in explicit mapping tables, never as the sole application primary key.
4. Use provider adapters behind stable application interfaces; do not expose provider-specific SDK objects across domain boundaries.
5. Use an outbox/event pattern for durable asynchronous work. Events need unique IDs, retry limits, idempotency keys, dead-letter handling and replay controls.
6. Keep migrations and seed/reference data in Git. Never rely solely on a vendor dashboard's manually configured state.
7. Keep a data export format and import validator for each system of record.
8. Use UTC timestamps, explicit source/effective dates, versioned schemas and checksums.
9. Store secrets only in approved server-side secret management; maintain a rotation runbook without committing secret values.
10. Ensure data deletion, consent withdrawal and retention policies propagate to replicas, exports and downstream processors according to applicable law and policy.

### D10.6 Free-tier redundancy strategy — avoid paying for idle standby

The target is **recoverability and graceful degradation first**, not expensive active-active duplication.

- Keep the secondary provider dormant where possible. Verify that an account and free tier remain eligible without requiring paid compute.
- Automate encrypted exports only when a permitted, free execution environment and storage quota exist; otherwise document an owner-triggered export with a defined frequency and reminder.
- Use portable open-source tools for dumps, checksums, migration validation and restore tests.
- Maintain an emergency read-only mode for database or write-path incidents.
- Cache only public, licensed data with a freshness timestamp and clear stale-data label.
- Queue retryable email, notification and analysis jobs; do not queue security-sensitive operations indefinitely.
- Apply hard application-level quotas and circuit breakers before vendor quotas are exhausted.
- Disable non-critical analytics, AI, maps, media transformations and advanced analysis before core account/game functions are affected.
- Never configure paid overage as the automatic fallback. If a free quota is exhausted, degrade safely and notify the owner.

### D10.7 Required per-provider readiness record

Every row in the provider registry must eventually have these fields:

- Provider and exact product/plan
- Category and business capability
- Free tier: permanent vs trial; card requirement; commercial-use eligibility
- Hard quotas, reset period, inactivity/suspension behavior and overage behavior
- Primary/fallback/experimental status
- Secondary provider or alternate mode
- Canonical data source and provider-specific identifiers
- Export/API availability and format
- Backup location independent of provider
- Encryption and access-control approach
- Failover trigger and runbook
- RPO and RTO target
- Last failover test and last restore test
- Known correlated failure risks
- Data residency, privacy, retention and deletion constraints
- Owner approval and production status

Use the status **UNVERIFIED** if any critical field is unknown. Do not mark a provider "ready" based only on a pricing page.

### D10.8 Release gates — no production approval without evidence

- [ ] Inventory every direct and transitive external dependency, including DNS, OAuth, email domain, CDN, package registry and CI.
- [ ] Assign a primary and fallback/alternate mode to every critical dependency.
- [ ] Confirm fallback free tier is usable, not a trial, and has no required paid overage.
- [ ] Export representative data from each system of record.
- [ ] Restore data into an independent environment/provider and validate row counts, relationships, checksums and application behavior.
- [ ] Test provider outage, quota exhaustion, API timeout, invalid credentials and account suspension.
- [ ] Test failback and conflict reconciliation after writes occurred during degraded operation.
- [ ] Verify authentication recovery without relying on the failed identity provider.
- [ ] Verify status/incident communication remains available if primary hosting is down.
- [ ] Document RPO/RTO and user-visible degraded behavior.
- [ ] Obtain explicit owner approval before creating accounts, connecting services, staging writes, changing secrets/settings or production activation.

**Current state:** This addendum defines the required architecture and qualification process. It does not claim that every provider already has a tested backup, that a secondary account exists, or that failover has been implemented. No provider was connected, no account was created, no secrets were added, and no staging or production systems were changed.


---

## Addendum D11 — Minimum two fallbacks for every provider dependency
**Research date:** 30 December 2026  
**Owner requirement:** Every individual provider/product selected for the application must have at least TWO documented fallback options. A fallback may be another provider or a non-provider operating mode, but it must preserve the required capability safely.  
**Budget:** Free tier only; no paid trial, paid overage, credit-card assumption or automatic upgrade.

### D11.1 Binding rule

The minimum is **1 primary + 2 fallbacks per provider dependency**. This is a minimum count, not a claim that all alternatives are equivalent or already production-ready.

For every provider row in the registry:
- Name the exact primary product and exact plan.
- Name at least two distinct fallback providers/products or alternate modes.
- State whether each fallback is **Direct-compatible**, **Adapter/migration required**, or **Graceful-degradation only**.
- Record free-tier status separately: permanent free, conditional free, trial/credits only, self-hosted/open-source (infrastructure still needed), or unknown.
- Record card requirement as verified / not verified / required.
- Document API, export, import, commercial-use, quota, suspension, region and data-residency constraints.
- Identify the authoritative data store and provider-neutral schema.
- State whether fallback can accept writes, only reads, or only support recovery.
- Never describe a candidate as ready until a successful failover and restore test has evidence.

If fewer than two viable alternatives exist, mark the dependency **REDUNDANCY GAP — NOT RELEASE READY**. Do not pad the count with unrelated services, expired trials, products without API access, or alternatives that cannot legally/technically serve the same purpose.

### D11.2 Compatibility labels

| Label | Meaning |
|---|---|
| C1 — Direct-compatible | Same protocol/data contract or a well-supported standard adapter; still requires test. |
| C2 — Adapter/migration | Can replace the function after schema, identity, object, event or API migration. |
| C3 — Degraded mode | Keeps essential user operation available but does not reproduce the full service. |
| C4 — Recovery-only | Can restore/export data but cannot serve live application traffic. |
| U — Unverified | Candidate only; no confirmed API, free eligibility, terms or technical compatibility. |

Free eligibility labels:
- **F0:** permanently free tier documented by provider; quotas and card requirement still must be checked.
- **F1:** open-source/self-hosted; software is free but compute, storage, domain, egress and maintenance may not be.
- **F2:** free credits or time-limited trial; not acceptable as the required fallback.
- **F3:** conditional free / commercial eligibility or card requirement unclear.
- **F4:** paid-only or not eligible for this budget; exclude from the active free-tier shortlist.
- **U:** not verified.

### D11.3 Minimum fallback matrix — platform and data

| Primary dependency | Fallback 1 | Fallback 2 | Compatibility / qualification |
|---|---|---|---|
| Cloudflare Workers API/edge runtime | Vercel Functions/Edge (where free allowance and runtime fit) | Netlify Functions/Edge (where free allowance and runtime fit) | C2; vendor-specific APIs, execution limits and commercial eligibility must be checked. Static read-only emergency mode is an additional C3 option, not counted as one of these two. |
| Cloudflare D1 | Neon PostgreSQL | Turso/libSQL | C2; requires schema/query adapter and export/import. D1 is SQLite-derived; PostgreSQL is not drop-in compatible. Turso is now part of Supabase; treat account/product lifecycle as correlated with that ecosystem. |
| Neon PostgreSQL | Supabase PostgreSQL | Aiven PostgreSQL Free (if new-service signup and current free plan remain available) | C2; PostgreSQL wire compatibility does not guarantee identical extensions, roles, auth, backup or quotas. Aiven candidate is small and inactivity policy must be checked. |
| Supabase PostgreSQL | Neon PostgreSQL | Aiven PostgreSQL Free (eligibility must be verified) | C2; Supabase Auth, Storage, Realtime and Edge Functions are separate products and do not migrate automatically with PostgreSQL. |
| Appwrite Database | Cloudflare D1 | Neon PostgreSQL | C2; Appwrite document/collection semantics require explicit relational or document mapping. Appwrite pause/deletion policy is a risk for a dormant standby. |
| MongoDB Atlas | Appwrite Database | PostgreSQL JSONB on Neon/Supabase | C2; document query semantics, indexes, transactions and aggregation pipelines need migration. These are not MongoDB wire-compatible replacements. |
| Turso/libSQL | Cloudflare D1 | Neon PostgreSQL | C2; SQLite-compatible SQL is closer to D1, while PostgreSQL needs schema/query migration. Verify Turso/Supabase product terms and quota changes. |
| Database backup/export | Encrypted logical export to independent S3-compatible storage | Encrypted offline/user-controlled export with checksum and documented restore | C4; neither is a live database replacement. Keep at least two separate destinations/accounts where possible and test decryption/restore. |
| Cloudflare R2 object storage | Backblaze B2 | Oracle Cloud Object Storage Always Free | C2; S3 API compatibility varies. Verify card/account eligibility, API quotas, egress, commercial use and region. Oracle free eligibility must not be assumed. |
| Cloudinary image/media transformations | ImageKit | Self-hosted image processing (e.g. sharp/libvips) with originals in portable object storage | C2/C3; transformation URLs, signed delivery, DAM and metadata do not transfer automatically. Self-hosting has compute costs. |
| ImageKit | Cloudinary | Self-hosted sharp/libvips pipeline | C2/C3; same portability caveats; verify free plan eligibility and current quotas before switching. |
| Firebase Authentication | Appwrite Auth | Supabase Auth | C2; migrate stable internal user IDs and verified claims; passwords/passkeys/provider subject IDs may not be portable. |
| Clerk | Auth0 Free | Appwrite Auth | C2; map organizations, sessions, MFA, social connections, metadata and user IDs. Verify each free tier's MAU and feature restrictions. |
| Auth0 | Clerk | Firebase Authentication | C2; identity migration and re-verification are required; do not dual-write passwords. |
| Appwrite Auth | Firebase Authentication | Supabase Auth | C2; migrate account identities and provider links; verify supported login methods and free MAU limits. |
| Supabase Auth | Firebase Authentication | Appwrite Auth | C2; keep app-owned user ID and explicit identity mapping. Supabase-specific RLS claims and JWT behavior need redesign. |

### D11.4 Minimum fallback matrix — communications and realtime

| Primary dependency | Fallback 1 | Fallback 2 | Compatibility / qualification |
|---|---|---|---|
| Brevo transactional email | Resend | SMTP2GO free plan (current eligibility/limits must be verified) | C2; sender domain, SPF/DKIM/DMARC, suppression lists, templates and webhook event semantics need migration. |
| Resend transactional email | Brevo | SMTP2GO free plan (verify current free allowance) | C2; provider quotas differ. Keep a provider-neutral email queue and idempotency key. |
| Firebase Cloud Messaging push | OneSignal | In-app notification inbox + polling | C2/C3; OneSignal is a distinct push service; in-app inbox is not OS push. Preserve canonical notifications and preferences. |
| OneSignal push | Firebase Cloud Messaging | In-app notification inbox + polling | C2/C3; device tokens must be re-registered; push delivery is best-effort. |
| Cloudflare Durable Objects realtime | Supabase Realtime | Socket.IO on an independently eligible host | C2; Socket.IO hosting requires compute and WebSocket support. REST polling is a separate degraded mode. |
| Supabase Realtime | Cloudflare Durable Objects | Ably free plan (if current eligibility and quotas fit) | C2; presence, broadcast, channel auth and ordering semantics need adapter and test. |
| Ably | PubNub | Supabase Realtime | C2; verify MAU/message/connection limits and account eligibility. |
| PubNub | Ably | Supabase Realtime | C2; provider quotas and SDK semantics differ. |
| Messenger message persistence | Canonical relational database + REST sync | Encrypted message export/recovery store | C3/C4; not a substitute for a realtime transport, but preserves message history and user access during realtime outages. |
| UptimeRobot monitoring | Better Stack | GitHub Actions-based Upptime checks | C2/C3; independent probe locations and free monitor/check limits must be verified. |
| Better Stack monitoring | UptimeRobot | Upptime | C2/C3; verify free-plan eligibility, retention, incident/status-page limits. |
| Status page hosting | Better Stack Status Page | Upptime on GitHub Pages | C2; host outside the primary application provider and keep static incident content available. |

### D11.5 Minimum fallback matrix — search, AI, chess and data

| Primary dependency | Fallback 1 | Fallback 2 | Compatibility / qualification |
|---|---|---|---|
| Meilisearch | Typesense open-source/self-hosted | Database-native search (PostgreSQL FTS or SQLite FTS5) | C2/C3; indexes are derived data and rebuilt from canonical records. Self-hosted compute is not free by itself. |
| Typesense | Meilisearch | Database-native search | C2/C3; schema, ranking, synonyms and typo tolerance need migration. |
| Algolia | Meilisearch | Database-native search | C2/C3; Algolia-specific indexing/ranking rules need replacement. |
| OpenRouter AI gateway | Kilo Gateway | Direct provider adapter for an eligible free model (e.g. Gemini API free tier, subject to current region and quota eligibility) | C2; model IDs, rate limits, data policies and structured output vary. No gateway is guaranteed to keep the same free models available. |
| Kilo Gateway | OpenRouter | Direct adapter for an eligible free model | C2; keys and provider routing remain server-side. Never assume free models are suitable for sensitive data. |
| Vercel AI Gateway | OpenRouter | Kilo Gateway | C2; gateway-specific telemetry, model aliases and provider policies differ. |
| Cloud AI model provider | Second independently operated model/provider | Deterministic non-AI rules, templates or queue/defer behavior | C2/C3; the deterministic mode is the true continuity option. Never make account security or legal chess rules depend on AI. |
| Stockfish WASM client engine | Another pinned Stockfish WASM build/source mirror after license and checksum validation | Server-side Stockfish worker where free compute is available; otherwise show analysis unavailable | C1/C3; mirrors are not independent implementations; GPL-3.0 obligations remain. Alternative engines require separate license/performance review. |
| Server-side Stockfish analysis | Client-side Stockfish WASM | Queue analysis for later or graceful analysis-unavailable state | C3; no free server compute guarantee. Legal move validation remains local/server deterministic rules, not engine analysis. |
| Lichess public chess API | Chess.com PubAPI for fields it actually exposes | Cached last-verified public dataset / mark live data unavailable | C2/C3; not equivalent datasets; respect rate limits and terms. Never silently substitute ratings or game records. |
| Chess.com PubAPI | Lichess API for equivalent public fields | Cached last-verified public dataset / unavailable state | C2/C3; field coverage differs. No scraping to bypass API limits. |
| FIDE rating-list imports | Official prior FIDE snapshot with effective date | User/player correction workflow plus manual verified import from an authorized official file | C3/C4; there is no equivalent second authority for FIDE ratings. Do not label another platform's rating as FIDE. |
| Philippine federation/tournament feed | Organizer-authorized event platform/feed | Manual verified event import and source-attributed event entry | C3; until official feed/permission exists, mark integration unverified. Do not invent an API or scrape restricted systems. |
| PostHog analytics | Umami | First-party aggregate counters / disable analytics | C2/C3; event schema and consent settings need mapping. Analytics is non-critical. |
| Umami analytics | PostHog | First-party aggregate counters / disable analytics | C2/C3; never block application flows on analytics. |
| Sentry error tracking | Better Stack error/log monitoring | Structured redacted application logs and health checks | C2/C3; alerting and retention differ; logs must not contain secrets or sensitive payloads. |
| Better Stack error/log monitoring | Sentry | Structured redacted application logs and health checks | C2/C3; verify free retention/volume limits. |
| LibreTranslate | Argos Translate offline/local | Reviewed static locale catalogs / human translation | C2/C3; local model/runtime resources required; reviewed copy is authoritative. |
| Argos Translate | LibreTranslate hosted/self-hosted | Reviewed static locale catalogs / human translation | C2/C3; hosted service may be paid or rate-limited; self-hosting consumes compute. |

### D11.6 Minimum fallback matrix — build, security, documents, maps and archive

| Primary dependency | Fallback 1 | Fallback 2 | Compatibility / qualification |
|---|---|---|---|
| GitHub Actions CI | GitLab CI Free | Local/reproducible build scripts + owner-triggered manual checks | C2/C3; free runner quotas and repository migration must be verified. Manual path is not equivalent to automated CI. |
| GitLab CI | GitHub Actions | Reproducible manual build/test workflow | C2/C3; secrets and artifact handling need migration. |
| CodeQL scanning | Semgrep CE | SonarQube Community Build/self-hosted | C2; language/rule coverage differs; self-hosted runtime is not free infrastructure. |
| Semgrep CE | CodeQL | SonarQube Community Build | C2; compare supported languages and rule coverage. |
| Gitleaks secret scanning | TruffleHog OSS | GitHub secret scanning/Push Protection where repository plan permits | C2; scanner results differ; rotate exposed secrets immediately, do not rely only on history cleanup. |
| Trivy vulnerability/container scanning | Grype | OSV-Scanner (dependency-focused) | C2; coverage differs; use SBOM and lockfile scanning. |
| WeasyPrint PDF renderer | Gotenberg | Browser print/PDF | C2/C3; fonts, pagination, accessibility and output checksums must be tested. |
| Gotenberg document conversion | WeasyPrint | Browser print/PDF | C2/C3; office-document conversion parity may be lost with HTML-only fallback. |
| MapLibre map rendering | Leaflet | Text-based venue list / external map link | C1/C3; MapLibre and Leaflet are renderers, not tile-data providers. |
| Nominatim geocoding | Photon (where hosted instance and terms permit) | Manual venue address/coordinates with validation | C2/C3; public geocoding services have usage policies; no bulk or high-volume assumption. |
| Cloudflare R2 backup destination | Backblaze B2 | Oracle Cloud Object Storage Always Free | C2/C4; verify free eligibility, card requirement, API access and restore cost. |
| Backblaze B2 backup destination | Cloudflare R2 | Oracle Cloud Object Storage Always Free | C2/C4; R2 egress is free but included operations/storage are limited; B2 free allowance and egress rules need current verification. |
| Oracle Cloud Object Storage | Cloudflare R2 | Backblaze B2 | C2/C4; Oracle Always Free eligibility, region capacity and account/card conditions must be verified. |
| Independent backup archive | Second provider/account in a different failure domain | User-controlled encrypted offline export | C4; two destinations must not share the same credentials, account suspension risk or only copy of the decryption key. |

### D11.7 Special rule: datasets with one authoritative source

Some capabilities cannot honestly have two equivalent data suppliers:
- FIDE ratings are authoritative only when sourced from FIDE. Other ratings are not substitutes.
- A national federation's official tournament result must remain attributed to that federation/organizer.
- User account identity is anchored in the chosen identity authority, even if an emergency migration path exists.
- Audit history and user-generated content must be preserved from the canonical application database, not reconstructed from third-party analytics or notification vendors.

For these cases, the two fallbacks are **continuity/recovery paths**, not alternative authorities. Display source, timestamp and degraded status clearly.

### D11.8 Current verified pricing and free-tier caution

The following official pricing pages were checked in this research pass:
- Neon Free currently lists 100 projects, 100 CU-hours/project/month, 1 GB PostgreSQL storage/project (up to 20 GB total), 5 GB egress/project, 6-hour instant restore history and one manual snapshot. Free compute suspends on quota exhaustion; free scale-to-zero cannot be disabled. Source: https://neon.com/docs/introduction/plans
- Cloudflare D1 Workers Free lists 5 million rows read/day, 100,000 rows written/day, 5 GB total storage and 10 databases. Exceeding daily quotas causes query errors until reset. Source: https://developers.cloudflare.com/d1/platform/pricing/
- Supabase Free currently lists 2 active projects, 500 MB database per project, 50,000 MAU and project pause after one week of inactivity. Source: https://supabase.com/pricing
- Cloudflare R2 Standard free allowance is 10 GB-month storage, 1 million Class A requests and 10 million Class B requests per month; Infrequent Access is not included in the free tier. Source: https://developers.cloudflare.com/r2/pricing/
- Turso pricing page identifies Turso as part of Supabase; do not treat it as a wholly independent corporate failure domain from Supabase. Source: https://turso.tech/pricing

All plan limits are mutable. Recheck the official plan page before account creation and before production approval. A free plan that requires payment details, allows paid overage or suspends service at quota exhaustion must be explicitly flagged.

### D11.9 Redundancy completion checklist

- [ ] Every provider/product row in the master registry has one primary plus at least two named fallbacks.
- [ ] Each fallback has a compatibility label C1–C4 and free-tier label F0–F4/U.
- [ ] No trial-only, paid-only or unverified candidate is counted as a confirmed free fallback.
- [ ] Each system of record has two independent export/backup destinations or a documented REDUNDANCY GAP.
- [ ] At least one fallback is outside the primary vendor's corporate/control-plane failure domain where feasible.
- [ ] Provider IDs are mapped to stable application-owned IDs.
- [ ] Adapter contract tests cover primary and both fallback implementations.
- [ ] Failover, quota-exhaustion, account suspension, data reconciliation and failback tests pass.
- [ ] RPO/RTO, backup frequency, retention and restore evidence are recorded.
- [ ] Owner explicitly approves account creation, service connection, staging writes and production activation.

**State after this addendum:** The registry now defines a minimum-two-fallback design for each major dependency and names candidate alternatives. These are not claims of verified free eligibility, existing backup accounts, compatible live failover or completed restore tests. Rows with conditional/unverified candidates remain open qualification work. No accounts were created, no services connected, no secrets changed, no staging writes and no production changes were made.


---

## Addendum D12 — Audit of fallback quality, free-tier eligibility and provider lifecycle
**Audit date:** 30 December 2026  
**Purpose:** Correct weak or misleading fallback assignments in D11. The requirement remains at least two fallbacks for every provider dependency, but only alternatives that can actually serve the stated continuity role may count.  
**Rule:** Do not claim a complete two-fallback chain where a candidate is personal-use-only, trial-only, sunset-bound, not production-supported, not actually free, or lacks equivalent capability.

### D12.1 Audit outcome and important corrections

| Candidate previously listed | Audit finding | Corrected status / action |
|---|---|---|
| Vercel Hobby as a production API fallback | Vercel's terms restrict Hobby services to personal or non-commercial use. | **REMOVE from production fallback count** for CheckmaîtréX if the app is operated commercially or for an organization. May remain a personal preview candidate only if terms permit. |
| Render Free as a production API/database fallback | Render explicitly says Free instances are not for production. Free web services spin down after 15 minutes; free Postgres expires after 30 days. | **REMOVE from production fallback count.** Keep only for temporary preview/test workloads, never as the second production fallback. |
| Deno Deploy Free | Official pricing/docs announce Deno Deploy sunset in April 2027. | **REMOVE from long-term fallback count.** Do not build a new dependency on a service scheduled for sunset. |
| Aiven Free PostgreSQL | Permanent free, no card, 1 CPU/1 GB RAM/1 GB disk and backups are advertised, but it is single-node, can power off when inactive and Aiven says it is not recommended for high-traffic production. | **CONDITIONAL / C3** for emergency low-volume restore or migration rehearsal only. Do not count as a production-equivalent standby until owner-approved load, uptime and restore tests prove it can meet the required RTO/RPO. |
| Backblaze B2 as a permanent free storage tier | Current pricing is usage-priced at $6.95/TB/month; free egress allowance is not free storage. Signup says no credit card, but storage is not a zero-cost always-free quota. | **REMOVE from free-tier fallback count** under strict $0 recurring budget. Keep as a paid contingency only if the owner later changes budget policy. |
| Oracle Cloud Object Storage Always Free | Official page confirms 20 GB combined Standard/Infrequent/Archive and 50,000 API requests/month after trial expiry. Account/card/region eligibility is not fully resolved here. | **F0 allowance / F3 account eligibility** until signup requirements are verified without creating an account. Candidate fallback only, not approved. |
| SMTP2GO Free | Official support says 1,000 emails/month, 200/day, no time limit; pricing page says no card required. Pricing-page footnote about a 14-day limitation conflicts with the support article and other provider FAQ/blog pages that say the free plan does not expire. | **STRONG CANDIDATE, PLAN-DURATION CHECK REQUIRED.** Record the documentation discrepancy and re-confirm in the signup flow before relying on it. |
| Netlify Free | Official pricing says $0/forever with 300 monthly credits; hard limits pause projects when credits are exhausted and no overage is incurred on Free. Netlify FAQ says commercial use is allowed. | **CONDITIONAL F0/F3 candidate** for low-traffic API fallback, subject to runtime/credit tests and account eligibility. It is not an always-on guarantee. |
| Turso as a fully independent corporate failure domain from Supabase | Turso pricing identifies it as part of Supabase. | **DO NOT COUNT AS AN INDEPENDENT CORPORATE FAILURE DOMAIN** relative to Supabase, even if the products and operational planes differ. It can remain a technical migration target if its current service and terms qualify. |

Sources:
- Vercel Hobby personal/non-commercial restriction: https://vercel.com/legal/terms
- Render Free production warning, spin-down and 30-day Postgres expiry: https://render.com/docs/free
- Deno Deploy sunset announcement on pricing/docs: https://deno.com/deploy/pricing
- Aiven Free PostgreSQL constraints: https://aiven.io/docs/products/postgresql/concepts/pg-free-tier
- Backblaze B2 usage pricing: https://www.backblaze.com/cloud-storage/pricing
- Oracle Always Free object storage allowance: https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- SMTP2GO free plan support and pricing: https://support.smtp2go.com/hc/en-gb/articles/223087947-Free-Plan and https://www.smtp2go.com/pricing/
- Netlify free credits, hard limits and commercial use: https://www.netlify.com/pricing/ and https://www.netlify.com/platform/
- Turso current pricing/product relationship: https://turso.tech/pricing

### D12.2 Corrected hosting fallback assessment

| Primary | Fallback candidate 1 | Fallback candidate 2 | Current honest state |
|---|---|---|---|
| Cloudflare Workers | Netlify Functions (conditional free; 300 credits/month hard cap) | Static read-only emergency application on GitHub Pages or another independently hosted static site | Fallback 1 is C2/U until API adapter, account eligibility and quota tests pass. Fallback 2 is C3 only and **does not replace the API**. No two verified equivalent free API fallbacks yet: **REDUNDANCY GAP** until a second eligible API host is validated. |
| Netlify Functions | Cloudflare Workers | Static read-only mode on GitHub Pages | Cloudflare is C2; static is C3. Verify no-card and commercial eligibility on the exact accounts. |
| Vercel Hobby | Not eligible as production candidate under non-commercial terms | Not eligible as production candidate under non-commercial terms | **EXCLUDED** from production dependency shortlist. |
| Render Free | Not eligible as production candidate | Not eligible as production candidate | **EXCLUDED** from production dependency shortlist; preview/test only. |
| Deno Deploy | Sunset-bound | Sunset-bound | **EXCLUDED** from new long-lived production dependencies. |

Do not count two modes of the same hosting vendor as two independent provider fallbacks. A static emergency page can count as a degraded operating mode, not as a replacement for authenticated APIs, database writes or realtime services.

### D12.3 Corrected database fallback assessment

| Primary database | Fallback 1 | Fallback 2 | Audit status |
|---|---|---|---|
| Cloudflare D1 | Neon PostgreSQL | Supabase PostgreSQL | Two distinct managed-provider candidates; both require migration adapters. Supabase and Neon free plans have quotas/pause/suspend behavior. Validate import/export and free eligibility. |
| Neon PostgreSQL | Supabase PostgreSQL | Cloudflare D1 | Two distinct providers; D1 requires SQLite/schema/query compatibility work. Aiven remains an additional low-volume recovery candidate, not the production fallback count until proven. |
| Supabase PostgreSQL | Neon PostgreSQL | Cloudflare D1 | Two distinct providers; preserve Supabase-specific Auth/Storage/Realtime separately. |
| Aiven Free PostgreSQL | Neon PostgreSQL | Cloudflare D1 or Supabase PostgreSQL | Aiven is a low-volume free candidate, but its own documentation says free is not for high-traffic production. Do not designate Aiven as primary production database under the current no-cost policy without owner risk acceptance and proof. |
| Turso/libSQL | Cloudflare D1 | Neon PostgreSQL | Technical alternatives exist, but Turso/Supabase corporate relationship is a correlated failure risk. Mark as C2 and verify current product status/terms. |
| MongoDB Atlas | Appwrite Database | PostgreSQL JSONB on Neon/Supabase | Migration required; neither is MongoDB-compatible. For a strict production fallback, maintain a documented export/import adapter and test query/transaction parity. |

### D12.4 Corrected email fallback assessment

| Primary | Fallback 1 | Fallback 2 | Audit status |
|---|---|---|---|
| Brevo | Resend | SMTP2GO | SMTP2GO advertises no-card signup and 1,000/month, but resolve the conflicting free-duration language before counting it as permanent. |
| Resend | Brevo | SMTP2GO | Same qualification; use provider-neutral template and queue adapter. |
| SMTP2GO | Brevo | Resend | SMTP2GO is itself a candidate primary only after sender verification and free-plan duration check. |
| Any email provider | In-app inbox | User-visible account/security activity page | C3 continuity only; not a replacement for required external verification or recovery email. Keep a secure account recovery procedure independent of email delivery. |

### D12.5 Corrected object-storage and backup assessment

| Primary | Fallback 1 | Fallback 2 | Audit status |
|---|---|---|---|
| Cloudflare R2 | Oracle Cloud Object Storage Always Free | User-controlled encrypted offline export / separate free personal cloud drive with verified API and terms | Oracle has published Always Free quota but account/card eligibility needs verification. Offline export is C4 recovery, not a live object-storage endpoint. |
| Cloudinary | ImageKit | Self-hosted sharp/libvips processing with originals in R2/another object store | ImageKit is a hosted transformation fallback candidate; self-hosted processing is a C3 mode and requires compute. Preserve original files separately. |
| ImageKit | Cloudinary | Self-hosted sharp/libvips processing | Same constraints; do not treat transformations as original-file backup. |
| Backblaze B2 | R2 | Oracle Object Storage | B2 is **not a permanent free-storage tier** at current published storage rates. Do not count it in a strict $0 fallback set. |
| Oracle Object Storage | R2 | User-controlled encrypted offline export / verified personal storage with API | Personal storage is not an app-serving object-store replacement. Label C4 and do not claim automatic failover. |

**Backup independence rule:** at least two copies must be outside the primary provider's account and control plane. A local export is useful but not sufficient if it exists only on the same phone/computer as the only decryption key. Test recovery from a separately held encrypted copy and independently stored key material.

### D12.6 Free-tier verification status update

The following are confirmed from current official vendor pages in this audit:
- Netlify Free: 300 credits/month; hard limits pause projects rather than allowing Free-plan overage. Netlify states its Free plan can be used commercially. This makes it a conditional low-volume fallback, not an unlimited always-on host.
- Aiven Free PostgreSQL: 1 CPU, 1 GB RAM, 1 GB storage, no card, permanent free; single-node and inactivity power-off constraints make it a weak production standby.
- SMTP2GO Free: 1,000 emails/month, 200/day, no card. Its support docs say no time limit; conflicting pricing-page copy requires a final pre-signup check.
- Oracle Object Storage: 20 GB combined Always Free object/archive storage and 50,000 API requests/month after trial expiry; account eligibility must be verified.
- Backblaze B2: storage is priced; free egress does not make storage free.
- Vercel Hobby: non-commercial use only.
- Render Free: explicitly not for production; service spins down after 15 minutes and free Postgres expires after 30 days.
- Deno Deploy: sunset announced for April 2027; exclude from long-term new dependencies.

### D12.7 Revised release audit rule

For every primary provider and every fallback:
- [ ] Exact service and plan identified.
- [ ] Free duration confirmed (not a trial).
- [ ] No-card requirement verified in the signup flow or explicitly marked unknown.
- [ ] Commercial use allowed by terms.
- [ ] Hard quotas and quota-exhaustion behavior known.
- [ ] Provider is not sunset-bound.
- [ ] Product is suitable for production or explicitly marked degraded/recovery-only.
- [ ] At least two distinct fallback options are named.
- [ ] Both fallbacks have independent failure-domain analysis.
- [ ] API, protocol, export/import and schema compatibility tested.
- [ ] Backup/restore and failback have evidence.
- [ ] If any of these fail, mark **REDUNDANCY GAP — NOT RELEASE READY**; do not claim two production-ready fallbacks.

**Honest status:** D11 supplies at least two named candidates for each major dependency, but this audit disqualifies several candidates from production fallback count. Therefore, the project is not yet proven to have two qualified, permanent-free, production-capable fallbacks for every dependency. The next task is to close each REDUNDANCY GAP with evidence-backed alternatives, or document a safe degraded mode and explicit owner-approved risk. No accounts were created, no services connected, no secrets changed, no staging writes and no production changes were made.


---

## Addendum D13 — Critical backbone fallback qualification (hosting, database, identity and object storage)
**Audit date:** 30 December 2026  
**Scope:** Deepen the highest-risk dependency groups identified in D12. Each named primary must have at least two fallback candidates. This addendum distinguishes technical candidates from genuinely qualified free production alternatives.

### D13.1 Qualification standard for this audit

A candidate is counted as a **qualified fallback** only when all of these are true:
- The service is available as a permanent $0 tier or a truly free open-source operating mode.
- The terms permit the intended CheckmaîtréX use.
- The capability can serve the same required role, or the limitation is explicitly accepted as degraded mode.
- The data/API contract can be migrated or adapted.
- The free quota is sufficient for the defined recovery workload.
- Account, card and region eligibility are verified.
- The fallback can be activated without paid overage.
- A test proves restore/failover and subsequent failback.

Until these checks pass, it is a **candidate**, not a qualified backup. No live account or signup test was performed in this documentation-only audit.

### D13.2 Hosting / API runtime: provider-specific chains

| Primary | Fallback 1 | Fallback 2 | Assessment |
|---|---|---|---|
| Cloudflare Workers Free | Netlify Functions Free | Portable static emergency client (GitHub Pages or equivalent) | Netlify is a conditional API-host candidate with a monthly credit cap; static mode cannot replace authenticated API writes. **REDUNDANCY GAP for two equivalent production API fallbacks.** |
| Netlify Functions Free | Cloudflare Workers Free | Portable static emergency client | Cloudflare is a serverless API candidate; static mode is degraded operation only. **REDUNDANCY GAP for two equivalent API fallbacks.** |
| Any static frontend host | GitHub Pages | Netlify static deploy | C1/C2 for static assets only; neither is a substitute for the backend API, authentication or database. |
| GitHub Pages | Netlify static deploy | Cloudflare Pages static assets | C1/C2 for static assets only; check repository visibility, commercial terms and quotas. |

**Plan facts:** Cloudflare Workers Free documents 100,000 requests/day and 10 ms CPU per invocation; over-quota operations fail rather than automatically expanding free capacity. Netlify Free documents a $0 plan with a 300-credit monthly limit; included credits cover production deploys, compute, forms, bandwidth and web requests, and hard limits apply. Sources:
- https://developers.cloudflare.com/workers/platform/pricing/
- https://www.netlify.com/pricing/

**Decision:** Cloudflare Workers remains a leading API candidate, but do not describe Netlify plus static hosting as two equivalent API backups. If the app requires two independently hosted API failovers and the free-tier ecosystem cannot satisfy that, mark the hosting requirement as a release blocker or obtain explicit owner approval for a degraded mode. Do not silently introduce a paid host.

### D13.3 Database provider-specific chains

| Primary | Fallback 1 | Fallback 2 | Data/plan risks |
|---|---|---|---|
| Cloudflare D1 | Neon Free PostgreSQL | Supabase Free PostgreSQL | Both require schema/query adapters; PostgreSQL is not SQLite/D1 drop-in compatible. |
| Neon Free PostgreSQL | Supabase Free PostgreSQL | Cloudflare D1 | Neon Free compute suspends after 5 minutes idle and has monthly CU-hour/egress/storage limits; Supabase pauses after a week of low activity. |
| Supabase Free PostgreSQL | Neon Free PostgreSQL | Cloudflare D1 | Supabase Free projects pause after a week of low database activity; automatic daily backups and PITR are not included. Storage objects require separate backup. |
| Aiven Free PostgreSQL | Neon Free PostgreSQL | Supabase Free PostgreSQL | Aiven Free has 1 CPU, 1 GB RAM, 1 GB storage, single-node and inactivity power-off; not recommended for high-traffic production. |
| Turso/libSQL | Cloudflare D1 | Neon Free PostgreSQL | SQL/data model migration required; Turso/Supabase product relationship is a corporate/control-plane correlation risk. |

**Official free-plan facts rechecked:**
- Neon Free: 100 projects; 100 CU-hours per project/month; 1 GB PostgreSQL storage per project (up to 20 GB across projects); 5 GB egress/project; 6-hour instant-restore history (up to 1 GB changes); one manual snapshot; scale-to-zero after 5 minutes. Source: https://neon.com/docs/introduction/plans
- Supabase Free: 2 active projects; 500 MB database per project; 50,000 MAU; 5 GB egress; 1 GB file storage; projects pause after one week of inactivity. Automatic backups and PITR are not included in Free. Source: https://supabase.com/pricing
- Aiven Free PostgreSQL: 1 CPU, 1 GB RAM, 1 GB storage, single node, no card, automatic backups, service powers off after inactivity, not recommended for high-traffic production. Source: https://aiven.io/free-postgresql-database
- D1 Workers Free quota and behavior: https://developers.cloudflare.com/d1/platform/pricing/

**Decision:** There are at least two technically plausible migration destinations for each database family, but **no automatic failover is implied**. Before selection, define one canonical schema and implement provider adapters, export/import validation, transaction/idempotency behavior and restore drills. For the app's initial architecture, do not run two writable databases without a conflict-resolution design.

### D13.4 Authentication provider-specific chains

| Primary | Fallback 1 | Fallback 2 | Migration requirements |
|---|---|---|---|
| Clerk Hobby | Auth0 Free | Appwrite Auth | Stable app user IDs, verified email status, provider-subject mapping, sessions, MFA, organizations and account-linking flows. |
| Auth0 Free | Clerk Hobby | Firebase Authentication | Re-verify identity where credential/passkey export is not supported; map social connections and claims. |
| Firebase Authentication | Clerk Hobby | Appwrite Auth | Re-register provider identities and migrate internal IDs/claims; do not assume passwords or passkeys can be exported. |
| Appwrite Auth | Firebase Authentication | Clerk Hobby | Migrate user IDs, email verification, MFA and OAuth links; reissue sessions and recovery methods. |
| Supabase Auth | Firebase Authentication | Appwrite Auth | Replace Supabase-specific JWT claims, RLS integration and session behavior; map stable user IDs. |

**Current plan evidence:**
- Clerk Hobby currently says no credit card required, 50,000 monthly retained users per application, three dashboard seats and most authentication features. Source: https://clerk.com/pricing
- Supabase Free currently lists 50,000 MAU as part of its Free plan. Source: https://supabase.com/pricing
- Appwrite, Firebase and Auth0 exact free-tier limits, payment requirements and terms must be revalidated from their official current pricing pages before counting them as qualified fallbacks. Do not infer a no-card guarantee from an older comparison.
- Do not use two providers as simultaneous credential authorities. One IdP is authoritative; alternatives are migration destinations, not active dual-login databases.

**Decision:** The auth matrix has two or more technical alternatives per primary, but the two-fallback requirement remains **UNVERIFIED** until signup eligibility, required features and identity migration tests are complete. Authentication is a security-critical release gate.

### D13.5 Object storage and media provider-specific chains

| Primary | Fallback 1 | Fallback 2 | Assessment |
|---|---|---|---|
| Cloudflare R2 | Oracle Cloud Object Storage Always Free | Encrypted offline export to separately controlled storage | Oracle has a published Always Free allowance; account eligibility must be confirmed. Offline export is recovery-only (C4), not an online object-store endpoint. |
| Oracle Cloud Object Storage | Cloudflare R2 | Encrypted offline export to separately controlled storage | R2 is an online object-store candidate; offline copy is C4. Confirm Oracle region and account eligibility. |
| Cloudinary | ImageKit | Self-hosted sharp/libvips transformation pipeline using portable object storage | ImageKit is a transformation/media-delivery alternative; self-hosted mode requires compute and does not itself provide durable object storage. |
| ImageKit | Cloudinary | Self-hosted sharp/libvips transformation pipeline using portable object storage | Same distinction; retain originals independently of transformation provider. |
| Any primary object store | Second independent object-store account/provider | Encrypted offline archive with manifest/checksum and independently stored key | Offline archive is recovery-only; do not call it automatic failover. |

**Current official facts:**
- R2 Standard Free: 10 GB-month storage, 1 million Class A operations/month, 10 million Class B operations/month, free internet egress; Infrequent Access is excluded from the free tier. Source: https://developers.cloudflare.com/r2/pricing/
- Oracle Always Free object storage: 20 GB combined Standard, Infrequent Access and Archive after trial expiry; 50,000 Object Storage API requests/month. Oracle allows one Free Tier account per person; do not create duplicate accounts to evade limits. Sources: https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm and https://www.oracle.com/cloud/free/

**Decision:** R2 + Oracle are two plausible online storage candidates, but Oracle account/card eligibility and region capacity must be confirmed before it is a qualified fallback. The third fallback is independent offline recovery only. The system must keep original user files and canonical metadata independent from Cloudinary/ImageKit transformations.

### D13.6 Priority decision table

| Critical capability | Candidate chain exists? | Two qualified permanent-free production fallbacks proven? | Current status |
|---|---:|---:|---|
| API hosting | Yes | No | **REDUNDANCY GAP** |
| Relational database | Yes | No; migration candidates exist but restore/failover not tested | **NOT QUALIFIED** |
| Authentication | Yes | No; feature parity and identity migration not tested | **NOT QUALIFIED** |
| Object storage | Yes | No; Oracle eligibility and independent online fallback need verification | **NOT QUALIFIED** |
| Media transformations | Yes | No; originals need separate storage and transformation parity tests | **NOT QUALIFIED** |

### D13.7 Required evidence before these four areas can pass

- [ ] Hosting: deploy the same API contract to primary and two eligible independent free targets; test auth, database access, scheduled jobs, WebSockets if required, secrets and domain routing.
- [ ] Database: export representative production-shaped data; restore into both alternatives; compare row counts, constraints, indexes, relationships, binary/object references and application behavior.
- [ ] Authentication: migrate a test cohort using supported flows; validate email verification, OAuth, MFA, account recovery, user IDs and session invalidation. Never copy credentials outside supported mechanisms.
- [ ] Object storage: replicate a representative object set; compare checksums, metadata, visibility, signed URLs, CORS, lifecycle and deletion behavior.
- [ ] Verify the primary and both fallback plans are genuinely permanent free, commercially permitted, no-card if required, and have no paid-overage path.
- [ ] Run quota exhaustion and provider-unavailable simulations; record exact failover/failback evidence.
- [ ] Set RPO/RTO based on user impact and prove them with timed restore tests.
- [ ] Obtain explicit owner approval before account creation, service connection, staging writes, secret/settings changes or production activation.

**Honest status:** This addendum improves provider-by-provider chains and rechecks official free-tier limits, but it does not claim that the two-fallback requirement has passed. API hosting currently lacks two equivalent qualified free API fallbacks; database, authentication and object storage have candidate chains but remain unqualified pending eligibility, compatibility and restore evidence. No accounts were created, no providers connected, no secrets changed, no staging writes and no production changes were made.


---

## Addendum D14 — Security controls, secrets, observability and CI/CD fallback audit
**Audit date:** 30 December 2026  
**Scope:** Expand provider-specific fallback chains for anti-bot controls, edge/WAF protection, secrets management, application monitoring and CI/CD. This remains documentation-only research; no accounts, integrations, secrets or settings were changed.

### D14.1 Qualification and independence rules

A named alternative is not automatically a qualified fallback. Qualification still requires permanent-free eligibility, terms compatible with CheckmaîtréX, sufficient quota, independent failure domain, compatible interfaces, no accidental paid overage, and a successful failover/failback test. An open-source tool that requires a paid always-on host is not a zero-cost hosted fallback. Provider-native secrets, logs or build features are useful emergency controls but may share the same account/control-plane failure domain.

### D14.2 CAPTCHA and automated abuse challenges

| Primary | Fallback 1 | Fallback 2 | Role and limitation |
|---|---|---|---|
| Cloudflare Turnstile Free | hCaptcha Basic Free | Google reCAPTCHA Free/standard tier, subject to current terms and quota verification | Challenge/verification alternatives; integration adapters required. |
| hCaptcha Basic Free | Cloudflare Turnstile Free | Google reCAPTCHA Free/standard tier, subject to current terms and quota verification | CAPTCHA alternatives; do not assume equal friction, privacy, accessibility or risk-scoring behavior. |
| reCAPTCHA | Turnstile | hCaptcha Basic | Migration requires new site keys and server-side verification adapter. |

**Official findings:**
- Turnstile Free: up to 20 widgets/account, unlimited challenges/verification requests, up to 10 hostnames per widget, seven-day analytics lookback; Free is described as suitable for most production applications. It can be used independently of other Cloudflare services. Source: https://developers.cloudflare.com/turnstile/plans/
- hCaptcha Basic is $0 and offers basic bot protection; Pro is paid ($139 monthly or $99/month annual billing in the current displayed pricing) and includes advanced passive mode/analytics. Do not mistake the Pro trial for the free plan. Source: https://www.hcaptcha.com/pricing
- reCAPTCHA's exact current no-card, quota, commercial-use and product-transition conditions were not established in this pass; retain it as **UNVERIFIED**, not a qualified fallback.

**Security design:** CAPTCHA is only one risk signal. Keep server-side verification, per-account/IP/device rate limits, email verification, abuse reporting, suspicious-activity audit events and human moderation. CAPTCHA must not be the only login or account-takeover defense. Provide accessible alternatives and avoid permanently locking out users when a provider is unavailable.

**Status:** Turnstile and hCaptcha have official free-plan evidence, but two independent alternatives have not been exercised in CheckmaîtréX. Google reCAPTCHA is an unverified third candidate. **NOT QUALIFIED** until site-key provisioning, server verification, privacy review, accessibility and outage fallback tests pass.

### D14.3 WAF, edge protection and application rate limiting

| Primary | Fallback 1 | Fallback 2 | Assessment |
|---|---|---|---|
| Cloudflare Free WAF/security controls | AWS CloudFront flat-rate Free plan with included WAF features, subject to plan/region limits | Application-level middleware rate limiting and allow/deny rules | AWS is a separate provider; app middleware is degraded defense, not an equivalent managed WAF. |
| AWS CloudFront flat-rate Free/WAF | Cloudflare Free security controls | Application-level middleware rate limiting | Requires DNS/CDN migration and rule translation; not a drop-in configuration backup. |
| Provider-managed WAF | Second independent CDN/WAF provider | Application-level rate limits plus emergency feature lockdown | Do not treat a second product in the same provider account as an independent failure domain. |

AWS states that there is no standalone AWS WAF Free tier. Its CloudFront flat-rate Free plan includes WAF for eligible traffic under the plan's limits (the cited AWS article specifies fewer than one million requests/month). Source: https://aws.amazon.com/blogs/security/introducing-aws-waf-simplified-pricing/

**Decision:** AWS CloudFront Free is a conditional candidate, not yet a proven no-card production fallback for this project. Cloudflare's edge controls and AWS's managed WAF are not configuration-compatible. Application middleware is a C3 degraded fallback only and cannot replace volumetric DDoS protection. Define provider-neutral security policies (route, method, identity, rate window, action, audit reason) and compile them into provider-specific rules.

**Required controls:** default-deny admin routes, strict authorization on every server endpoint, per-user and per-IP limits, login/OTP throttling, request body limits, origin protection, secure headers, CSRF protections where applicable, and an emergency read-only/registration-pause mode.

### D14.4 Secrets and key management

| Primary | Fallback 1 | Fallback 2 | Classification |
|---|---|---|---|
| Infisical Free | GitHub Actions encrypted repository/environment secrets | Cloudflare Worker encrypted secrets/bindings | GitHub and Cloudflare stores are deployment-scoped secret stores, not complete replacements for a centralized vault. |
| GitHub Actions secrets | Infisical Free | Cloudflare Worker secrets | Requires workflow/runtime secret mapping and rotation procedure. |
| Cloudflare Worker secrets | Infisical Free | GitHub Actions secrets | Cloudflare secrets protect runtime bindings; GitHub secrets protect CI workflows. Keep scopes separate. |

**Official findings:**
- Infisical Free is $0 forever and includes up to five identities, unlimited projects, 100+ integrations, secret sharing/references/imports/overrides and 2FA. Access controls, secret rotation, versioning, point-in-time recovery and audit-log retention are listed in paid plans, so do not assume those advanced governance controls are free. Source: https://infisical.com/pricing
- GitHub Actions hosted-runner usage is free for public repositories; private repositories receive plan-dependent included minutes and storage. GitHub Free currently lists 2,000 minutes/month and 500 MB artifact storage for private-repo usage, subject to current billing policy. Source: https://docs.github.com/en/billing/concepts/product-billing/github-actions
- Cloudflare Worker secrets are encrypted runtime bindings, but they are not a central vault with cross-provider identity governance. Source: https://developers.cloudflare.com/workers/configuration/secrets/

**Decision:** Infisical Free is a viable small-team vault candidate, but its five-identity cap and missing paid-tier governance features must be considered. GitHub/Cloudflare secrets are independent scoped stores and emergency alternatives, not interchangeable vaults. Do not duplicate long-lived production secrets into all three systems. Prefer short-lived credentials where supported, least privilege, separate dev/staging/prod scopes, rotation on suspected exposure, and an owner-controlled break-glass procedure.

**Status:** At least two storage mechanisms exist, but there are not yet two fully equivalent, independently governed free vault fallbacks. **NOT QUALIFIED** for a centralized secrets-vault redundancy requirement. Never put secrets in this registry, frontend bundles, issues, logs or test fixtures.

### D14.5 Monitoring, uptime checks and error reporting

| Primary | Fallback 1 | Fallback 2 | Classification |
|---|---|---|---|
| Grafana Cloud Free | Checkly Hobby | Sentry Developer | Overlapping but non-identical observability capabilities; combine carefully. |
| Checkly Hobby | Grafana Cloud Free | Sentry Developer | Checkly is strong for synthetic API/browser checks; it is not a full log/metrics platform. |
| Sentry Developer | Grafana Cloud Free | Checkly Hobby | Sentry is error monitoring; Grafana is metrics/logs/traces; Checkly is synthetic checks. No single substitute provides exact parity. |

**Official findings:**
- Grafana Cloud Free is always free, no credit card required, with usage limits and 14-day retention for metrics, logs, traces and profiles; free tier includes community support rather than an SLA. The Logs page currently lists 50 GB/month ingestion and 14-day retention. Sources: https://grafana.com/products/cloud/free-tier/ and https://grafana.com/products/cloud/logs/
- Checkly Hobby is free forever and currently lists 10 uptime monitors, 1,000 browser checks, 10,000 API checks, six locations, two-minute frequency, one status page and email/Slack/webhook alerts. Source: https://www.checklyhq.com/pricing/
- Sentry Developer is free for one user and includes error monitoring/tracing, email alerts and 10 custom dashboards. Its current included baseline lists 5,000 errors, 5 million spans, 5 GB logs, 50 session replays and one uptime monitor; overage is not allowed on the free Developer plan. Source: https://sentry.io/pricing/

**Decision:** Use provider-neutral OpenTelemetry instrumentation where possible and keep application logs exportable. Grafana Cloud is the strongest broad observability candidate; Checkly supplies external synthetic checks; Sentry supplies developer-focused error diagnostics. These products are complementary rather than equivalent, so they must not be represented as three interchangeable monitoring vendors.

**Minimum monitoring signals:** API availability/latency, error rates, database connectivity and quota, queue backlog/dead-letter counts, realtime connection health, auth failures, email delivery failures, object upload/checksum errors, scheduled-job freshness, and provider quota exhaustion. Avoid logging passwords, access tokens, private messages, full email bodies or sensitive user content.

**Status:** Permanent-free evidence exists for all three, but no account, alert, synthetic test or export path is configured. **NOT QUALIFIED** until external checks are tested from outside the primary provider's network and alert delivery is verified.

### D14.6 CI/CD and build-provider fallback

| Primary | Fallback 1 | Fallback 2 | Classification |
|---|---|---|---|
| GitHub Actions | Cloudflare Workers Git integration/builds | Netlify Git-based build/deploy | These are build/deploy paths, not interchangeable test runners; pipeline portability required. |
| Cloudflare Workers Builds | GitHub Actions | Netlify build/deploy | Netlify is conditional on monthly credit quota; GitHub Actions is primary source-control-native CI. |
| Netlify build/deploy | GitHub Actions | Cloudflare Workers Builds | Build command, environment variable and artifact/deploy steps need provider-specific adapters. |

**Official findings:**
- GitHub Actions standard hosted runners are free in public repositories; private repository included minutes and storage depend on plan. GitHub Free lists 2,000 minutes/month and 500 MB artifact storage. Sources: https://docs.github.com/en/actions/concepts/billing-and-usage and https://docs.github.com/en/billing/concepts/product-billing/github-actions
- Cloudflare Workers Git integration can connect GitHub/GitLab and trigger builds/deployments on pushes. Source: https://developers.cloudflare.com/workers/ci-cd/builds/
- Netlify Free has a monthly credit allowance and hard limits; treat it as a quota-constrained deploy target, not unlimited CI capacity. Source: https://www.netlify.com/pricing/

**Decision:** Keep GitHub as source of truth. CI must run tests and produce a portable build artifact independently of the deployment provider. Deployment workflows should be separate, approval-gated jobs. Do not create automatic production deploys from every push. Require protected branches, review, test evidence, dependency/security checks, artifact provenance, environment separation and an explicit release approval.

**Status:** Multiple CI/build candidates exist, but there is no tested portable workflow or deployment parity. **NOT QUALIFIED** as redundant production release infrastructure.

### D14.7 Security-provider dependency matrix

| Capability | Candidate primary | Two named alternatives | Two qualified permanent-free fallbacks proven? | Current status |
|---|---|---|---:|---|
| CAPTCHA / bot challenge | Turnstile | hCaptcha Basic; reCAPTCHA (unverified) | No | Candidate only |
| Managed WAF | Cloudflare security controls | AWS CloudFront/WAF Free plan; application middleware (degraded) | No | REDUNDANCY GAP |
| Secrets vault | Infisical Free | GitHub Actions secrets; Cloudflare Worker secrets | No, not equivalent vaults | REDUNDANCY GAP |
| Observability | Grafana Cloud Free | Checkly Hobby; Sentry Developer | No, complementary products | NOT QUALIFIED |
| CI/CD | GitHub Actions | Cloudflare Builds; Netlify | No, pipeline portability untested | NOT QUALIFIED |

### D14.8 Required implementation and evidence gates

- [ ] Build a provider-neutral CAPTCHA verification interface and test Turnstile/hCaptcha with server-side token verification, replay protection and outage behavior.
- [ ] Document rate-limit policies centrally and test their enforcement on every API route, including login, registration, search, messaging, uploads and admin operations.
- [ ] Verify WAF provider terms, no-card eligibility, free-plan limits, origin protection and emergency DNS/CDN migration.
- [ ] Define secret inventory, owner, scope, rotation cadence, access policy, exposure response and break-glass process; verify the actual free-tier feature set.
- [ ] Ensure secret stores are not confused with application configuration, and never expose secrets to the browser.
- [ ] Add OpenTelemetry-compatible instrumentation and test export to a second monitoring destination.
- [ ] Configure external synthetic checks and confirm alert delivery to a channel independent of the monitored provider.
- [ ] Set hard quotas and ensure paid overage/automatic upgrade are disabled wherever the provider supports that setting.
- [ ] Make build/test jobs portable; prove the same commit can be built and tested without relying on a single deployment provider.
- [ ] Require explicit approval for deployment jobs and preserve immutable release artifacts and test evidence.
- [ ] Conduct security review for privacy, retention, data residency, accessibility, terms and incident response before activating any third-party service.

**Honest status:** D14 adds official free-tier evidence and fallback candidates for security controls, secrets, monitoring and CI/CD. It does not prove two equivalent production-ready fallbacks in any of these categories. WAF, secrets-vault and monitoring redundancy remain gaps or non-equivalent complementary tools. No accounts were created, no providers connected, no secrets changed, no staging writes and no production changes were made.

---
## Addendum D15 — One-million-user capacity, free-tier ceilings and scale economics
**Audit date:** 30 December 2026
**Scope:** Assess whether the current free-provider shortlist can serve one million users. This is a quota assessment, not a load-test result or a production-capacity guarantee.

### D15.1 “One million users” is not a workload specification

Measure these separately:
- Registered accounts: total accounts ever created.
- Monthly active users (MAU): unique users active/authenticated during a month.
- Daily active users (DAU): unique users active during a day.
- Peak concurrent users: users connected or making requests at the same time.
- Workload intensity: API calls, DB reads/writes, game moves, messages, uploads, emails, push notifications and background jobs.

One million registered accounts with 1% DAU is not equivalent to one million DAU or one million concurrent users. Provider quotas are measured in requests, rows, compute, bytes, operations or active identities—not registered-account count alone.

Planning formulas:
- Daily API requests = DAU × average API requests per DAU per day.
- Peak requests/second = peak-hour requests ÷ 3,600 × burst factor.
- Daily DB writes = DAU × average durable writes per DAU per day.
- Monthly egress = active users × average bytes downloaded per user × sessions per month.

Use measured p50/p95/p99 behavior and realistic burst factors; averages hide login, tournament and notification spikes.

### D15.2 Free-tier ceilings that matter at one-million scale

| Dependency | Published free allowance found in this audit | Meaning at scale | Assessment |
|---|---|---|---|
| Cloudflare Workers | 100,000 requests/day across account scripts; 10 ms CPU/request | At 1M DAU, even 1 API call/user/day is 10x the quota; at 1M registered with 1% DAU and 10 calls/DAU, the quota is reached | Not a 1M-DAU free API plan |
| Cloudflare D1 | 5M rows read/day; 100K rows written/day; 5 GB total storage; up to 10 DBs | Writes/storage can become first ceiling; one user action may touch many rows | Low-intensity early workload only; not proven at 1M scale |
| Cloudflare Durable Objects | 100K requests/day free allocation; relevant HTTP/RPC/WebSocket/alarm operations count | Realtime game/session coordination can consume quota quickly | Not proven for 1M active realtime users |
| Cloudflare Queues | 10K operations/day Free; each consumed message typically uses write, read and delete operations; 24-hour Free retention | Only a few thousand fully processed messages/day in common cases | Severe free-tier ceiling |
| Neon Free PostgreSQL | 100 CU-hours/project/month; 1 GB DB/project (up to 20 GB total across projects); 5 GB egress/project/month; scale-to-zero after 5 minutes | Compute and egress are restrictive; Free is positioned for prototypes/small teams | Not a 1M-scale production DB tier |
| Supabase Free | 50K MAU; 500 MB DB; 5 GB egress; 1 GB file storage; pauses after 1 week inactivity | 1M MAU exceeds included MAU by 20x; storage and egress are also small | Cannot serve 1M MAU on Free |
| Firebase Auth (base Spark) | Most sign-in methods listed as no-cost, but creation/email rate limits apply; Identity Platform upgrade has 3K DAU Spark limit | No-cost product does not mean unlimited onboarding throughput or every identity feature | Large registered-account counts may be possible in some configurations; not a 1M-DAU guarantee |
| Firebase Cloud Messaging | Listed as a no-cost Firebase product, including at several-million-user scale | Push transport may remain $0; backend, token storage, fan-out and analytics have separate limits/costs | Promising free push transport, not a free whole notification system |
| Cloudflare R2 | 10 GB-month storage, 1M Class A operations/month, 10M Class B operations/month; free internet egress | Media storage and frequent reads can exceed quotas quickly | Small asset store, not a 1M-user media budget |
| Resend Free | 3,000 emails/month and 100/day | Broad account verification, recovery and security email can exceed quota | Not sufficient for broad 1M-user transactional email |
| Grafana Cloud Free | Always-free with usage limits and 14-day telemetry retention | High-cardinality telemetry may exceed ingestion limits | Useful early monitoring, not unlimited |

Official sources:
- Cloudflare Workers: https://www.cloudflare.com/plans/developer-platform-pricing/
- D1: https://developers.cloudflare.com/d1/platform/pricing/
- Durable Objects: https://developers.cloudflare.com/durable-objects/platform/pricing/
- Queues: https://developers.cloudflare.com/queues/platform/pricing/ and https://developers.cloudflare.com/queues/platform/limits/
- Neon: https://neon.com/docs/introduction/plans
- Supabase: https://supabase.com/pricing and https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users
- Firebase Spark: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Firebase Auth limits: https://firebase.google.com/docs/auth/limits and https://firebase.google.com/docs/auth/
- R2: https://developers.cloudflare.com/r2/pricing/
- Resend: https://resend.com/pricing
- Grafana Cloud: https://grafana.com/products/cloud/

### D15.3 Firebase distinction: account count, active users and rate limits

Firebase's official pricing documentation lists Authentication (most methods) and Firebase Cloud Messaging among products that remain no-cost even in production apps with several million users. However:
- This is product-specific; it does not make Firestore, Storage, Hosting, Functions, database egress or all Firebase services free.
- Current base Spark Auth limits include 100 new account creations/hour per IP address, 1,000 address-verification emails/day, 150 password-reset emails/day and 5 email-link sign-in emails/day.
- The optional Firebase Authentication with Identity Platform upgrade changes the model: Spark projects have a 3,000 DAU limit for most providers; Blaze has a 50,000 MAU no-cost tier then usage pricing for supported providers.
- Do not enable Identity Platform or switch billing plans without explicit owner approval and a cost model.

Decision: Firebase Auth/FCM may be useful for a large account base, but onboarding bursts, email verification, password recovery, token storage, backend authorization and other Firebase services still require capacity design and tests.

### D15.4 Illustrative workload scenarios (not forecasts)

| Scenario | Registered | DAU | API calls per DAU/day | Approx. API calls/day | Interpretation |
|---|---:|---:|---:|---:|---|
| Early niche community | 10,000 | 1,000 | 20 | 20,000 | Some free quotas may fit if DB writes, storage and background work stay low |
| Growing community | 100,000 | 10,000 | 30 | 300,000 | Exceeds Workers Free 100K/day |
| Large community | 1,000,000 | 100,000 | 30 | 3,000,000 | Workers Free quota short by about 30x |
| 1M MAU | 1,000,000 | Variable | 30 | Depends on DAU | MAU alone cannot size capacity; Supabase Free MAU quota is exceeded |
| 1M DAU | 1,000,000 | 1,000,000 | 30 | 30,000,000 | Not realistic on the current free backend tiers |
| 1M concurrent | 1,000,000 | Up to 1,000,000 at once | Workload-specific | Potentially extreme | Requires dedicated capacity, load testing and an approved operating budget |

A 1M-registered-user app with 5% DAU has 50K DAU. At 10 API calls/DAU/day it produces 500K API calls/day, 5x Workers Free. A 1M-registered-user app with 1% DAU and 5 calls/DAU/day produces 50K calls/day, which may fit the request quota, but says nothing about CPU, DB rows, queues, egress, storage, auth/email rate limits or bursts.

### D15.5 Architecture direction for a one-million-user target

Design for scale from the beginning, but do not pay for capacity before there is evidence of demand.

1. Stateless API handlers, horizontally replaceable and provider-neutral; cache public/read-heavy content and avoid one request per tiny UI element.
2. Canonical data schemas, indexes, pagination, read/write patterns, idempotency and transaction boundaries. Keep authoritative game results, ratings and account state in durable transactional storage.
3. Separate realtime chess transport from durable game history. Use room/session sharding, bounded fan-out, reconnect/resume, backpressure and server-authoritative validation. Never broadcast every event to every user.
4. Queue email, push fan-out, image processing and analytics; add idempotent consumers, retry limits, dead-letter handling and backlog alerts. Current Free queue allowance is not a million-user capacity plan.
5. CDN caching, image resizing, upload size limits, lifecycle policies and object deduplication; model GB-month and read operations.
6. Stable internal user IDs, provider-subject mappings, abuse throttles and recovery paths; model sign-up spikes and email quotas, not only MAU.
7. Sample high-volume traces, avoid high-cardinality telemetry, retain security/audit events separately and set quota alarms.
8. Use multi-provider/multi-region only where consistency and failover are tested. Multiple free signups are not capacity redundancy.
9. No automatic paid overage, silent plan upgrades, payment method or production activation without explicit owner approval. On quota exhaustion, queue, degrade or reject safely.

### D15.6 Required capacity model and load-test gates

- [ ] Define registered users, MAU, DAU, peak concurrent connections and geographic distribution.
- [ ] Measure average and p95/p99 API calls per active user, peak requests/second and burst factor.
- [ ] Measure DB reads/writes per request, row fan-out, storage growth/month, indexes and backup growth.
- [ ] Measure realtime WebSocket connections, messages/second, room sizes, reconnect storms and tournament peak load.
- [ ] Estimate email volume by verification, recovery, security and product notification category.
- [ ] Estimate push notifications per user/day and campaign fan-out rate.
- [ ] Estimate uploads per user/month, average/max file size, object reads and CDN cache-hit ratio.
- [ ] Estimate queue messages/day, operation multiplier, maximum backlog and processing deadline.
- [ ] Produce cost estimates at 10K, 100K, 500K and 1M users using published rates and measured traffic.
- [ ] Load-test expected peak plus a defined safety margin; record p95/p99 latency, errors, saturation and recovery.
- [ ] Test quota exhaustion, provider outage, database restore, queue backlog and failover/failback.
- [ ] Obtain owner-approved budget and operating threshold before any paid plan, billing instrument or production scale-up.

### D15.7 Release decision

Direct answer: the current all-free provider shortlist is suitable for development, prototypes and potentially a modest early user base with careful quotas and low-intensity workloads. It is **not proven capable of serving one million active users**, and explicit free limits (Workers requests, Queues operations, Supabase MAU/storage, Neon compute/egress, Resend email, R2 storage/operations) make a blanket $0 guarantee untenable.

Product strategy: keep the architecture scalable and provider-portable. Use free tiers while measured demand fits. At each growth gate, present actual usage, quota headroom, performance evidence and lowest-cost options for owner decision. Never silently switch to paid plans or imply that one million registered users equals one million concurrent users.

Honest status: no one-million-user load test has been run. No provider has been approved as capable of serving one million active or concurrent users on a permanent $0 tier. Capacity remains **NOT PROVEN — NOT RELEASE READY FOR 1M SCALE**. No accounts were created, no providers connected, no billing enabled, no secrets changed, no staging writes and no production changes were made.

---
## Addendum D16 — Messaging, push, realtime and job-provider catalog (provider research only)
**Audit date:** 30 December 2026  
**Scope boundary:** Provider discovery and free-plan qualification only. This addendum does not define CheckmaîtréX application architecture, schemas, integration design or implementation tasks.

### D16.1 Realtime messaging providers

| Provider | Published free tier | No-card / duration | One-million-user relevance | Classification |
|---|---|---|---|---|
| Ably | 500 MAU/month; 6M messages/month; 500 concurrent connections; 500 concurrent channels | No card; no time limit | 500 MAU is far below 1M MAU; concurrency capped at 500 | Permanent free; prototype/low-volume only |
| PubNub | 200 MAU or 1M transactions/month (whichever comes first); 1 GB storage with 7-day retention | No card; $0 forever | 200 MAU ceiling makes it unsuitable for 1M MAU | Permanent free; prototype only |
| Pusher Channels | 200K messages/day; 100 concurrent connections | Free Sandbox; card and duration details not clearly stated on the pricing page reviewed | 100 concurrent connections is far below large-community realtime demand | Free Sandbox candidate; eligibility details unverified |
| Firebase Cloud Messaging | Firebase lists FCM among no-cost products even for production apps with several million users | Spark can start without payment information | This is push delivery, not a general-purpose realtime chat/pub-sub service; project quotas and throttling still apply | Strong push candidate, not a realtime chat replacement |

Official sources:
- Ably pricing and Free limits: https://ably.com/pricing and https://ably.com/docs/platform/pricing/free
- PubNub pricing: https://www.pubnub.com/pricing/
- Pusher Channels pricing: https://pusher.com/channels/pricing/
- Firebase no-cost products: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans

**Finding:** Ably, PubNub and Pusher each have small free limits, particularly MAU/concurrency. Their existence does not create a free million-user realtime tier. FCM's no-cost status is materially different but it is a push transport product, not a bidirectional realtime application messaging service.

### D16.2 Push notification providers

| Provider | Published free tier / evidence | No-card / duration | 1M users | Classification |
|---|---|---|---|---|
| Firebase Cloud Messaging (FCM) | Listed as a no-cost Firebase product, including production apps with several million users; HTTP v1 default quota is 600,000 downstream messages/minute/project | Firebase Spark does not require payment information for most no-cost products | Most promising no-cost push transport candidate; quota throttling and client platform delivery conditions still apply | Preferred research candidate |
| OneSignal | Free plan exists for basic messaging needs; pricing page shows mobile/web push channels, but current free subscriber cap and exact eligibility were not established in this audit | Not fully verified from the current pricing page | Cannot claim 1M subscriber coverage without exact plan limit confirmation | Conditional / unverified |
| Brevo Web Push | Free plan does not include web push; web push appears in paid Starter plan, with unlimited total subscribers and 1,000 targeted subscribers per campaign send | Free plan is permanent and no-card, but web push is not included | Not a free push fallback | Exclude from free push fallback count |
| AWS SNS mobile push | AWS pricing/eligibility not verified in this pass; AWS account billing requirements and free usage conditions need confirmation | Unverified | Do not count as free or 1M-capable | Research candidate only |

Official sources:
- FCM quotas: https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas
- FCM product: https://firebase.google.com/docs/cloud-messaging
- Firebase free products: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- OneSignal pricing: https://onesignal.com/pricing/
- Brevo free-plan feature comparison: https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans

**Finding:** FCM is the strongest current permanent no-cost push candidate for very large user bases. OneSignal remains a possible alternative but must not be counted until its exact free subscriber allowance and no-card terms are verified. Brevo's free plan should not be presented as a free web-push provider.

### D16.3 Background jobs, queues and scheduled delivery providers

| Provider | Published free tier | No-card / duration | 1M-user relevance | Classification |
|---|---|---|---|---|
| Cloudflare Queues | 10,000 operations/day; 24-hour retention; a typical consumed message uses write, read and delete operations | Workers Free; no automatic paid overage implied by Free quota | Roughly only a few thousand fully processed messages/day in a simple one-write/one-read/one-delete flow | Permanent free; low-volume only |
| Upstash QStash | 1,000 messages/day; free delay up to 7 days; retries count as deliveries/messages | Free entry is advertised; card requirement/duration to be confirmed before qualification | Far below high-volume fan-out for 1M active users | Free candidate; low-volume only |
| Inngest Cloud | 50,000 executions/month; 500K events ingested/month; 5 concurrent steps; 3 workers; 100K queue depth | $0/month; no card required | A high-volume product can exceed executions/events rapidly; concurrency of 5 is restrictive | Permanent free; development/low-volume only |
| Trigger.dev Cloud | $5/month free credits; 20 concurrent runs; unlimited tasks; 10 schedules; 1-day logs; 10 realtime connections | Free tier displayed; whether credit is recurring and no-card status must be verified before counting as permanent free | Credit-limited compute and 20 concurrent runs are not a million-user job guarantee | Conditional free credit; do not count as permanent free until verified |
| GitHub Actions scheduled workflows | Included minutes depend on repository visibility and account plan; public repository standard hosted runners may be free | Depends on GitHub plan and workflow configuration | Not a general application job queue; schedule frequency, workflow concurrency and runner limits make it unsuitable as a high-volume user-job provider | CI automation only; exclude from app queue fallback count |

Official sources:
- Cloudflare Queues: https://developers.cloudflare.com/queues/platform/pricing/
- Upstash QStash: https://upstash.com/qstash
- Inngest pricing: https://www.inngest.com/pricing
- Trigger.dev pricing: https://trigger.dev/pricing/
- GitHub Actions billing: https://docs.github.com/en/billing/concepts/product-billing/github-actions

**Finding:** None of these free queue/job tiers should be represented as capable of processing million-user workloads without measured event volume. Trigger.dev's free credit must not be mistaken for an unlimited or necessarily permanent free allowance. GitHub Actions is not a substitute for an application queue.

### D16.4 Transactional email provider comparison (capacity correction)

| Provider | Published free allowance | No-card / duration evidence | 1M-user suitability |
|---|---|---|---|
| Brevo | 300 emails/day; up to 100,000 contacts stored | $0 forever, no card, no time limit | Storage of 100K contacts does not mean sending to 1M users; 300/day is the controlling send limit |
| Resend | 3,000 emails/month; 100/day | Free plan; confirm signup requirements on account | Not suitable for high-volume account lifecycle messaging |
| SMTP2GO | 1,000 emails/month; 200/day | No card and never expires stated by provider | Not suitable for mass email |
| Mailjet | Candidate previously identified with a free send allowance; current official limits and signup terms not revalidated in this pass | Unverified | Do not count as qualified fallback until official plan recheck |

Sources:
- Brevo free limits: https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans
- Resend: https://resend.com/pricing
- SMTP2GO provider-published plan details: https://www.smtp2go.com/pricing/

**Finding:** Contact-list size is not a sending quota. A provider storing 100K contacts does not mean it can send to 100K recipients per day. At 1M registered users, even account verification, recovery and security alerts can exceed free email quotas during onboarding bursts.

### D16.5 Provider fallback matrix and qualification status

| Category | Primary candidate | Fallback candidate 1 | Fallback candidate 2 | Two qualified free production fallbacks? |
|---|---|---|---|---|
| Realtime pub/sub | Ably | PubNub | Pusher Channels | No; Ably/PubNub MAU caps are tiny, Pusher concurrency is 100 and eligibility details need confirmation |
| Push notifications | Firebase Cloud Messaging | OneSignal Free | AWS SNS mobile push | No; OneSignal free cap and AWS eligibility not verified |
| Background queue | Cloudflare Queues | Upstash QStash | Inngest Cloud | No; free operation/execution quotas are low |
| Durable jobs/workflows | Inngest Cloud | Trigger.dev Cloud | QStash | No; Trigger free credit status and all scale limits require verification |
| Transactional email | Brevo | Resend | SMTP2GO | No; daily/monthly quotas are too small for 1M-scale messaging |

### D16.6 One-million-user capacity verdict for this provider group

- **Realtime:** No named permanent-free realtime provider in this pass has a free tier suitable for 1M MAU or high concurrent chess/chat sessions. Ably's 500 MAU/500 concurrent connections and PubNub's 200 MAU free limits are explicit blockers; Pusher's free 100 concurrent connections is also too small.
- **Push:** FCM is the strongest no-cost provider candidate, with a published default HTTP v1 quota of 600K downstream messages/minute/project. Quota can return HTTP 429 during spikes and is subject to change. This is not a guarantee of delivery to one million devices at once; rate shaping, token health and platform delivery behavior remain relevant.
- **Jobs:** Cloudflare Queues, QStash and Inngest have explicit free limits far below high-volume 1M-user fan-out. They are useful free candidates for early-stage workloads, not a scale guarantee.
- **Email:** Current free send limits from Brevo, Resend and SMTP2GO are too low for broad 1M-user transactional email.
- **No provider in this group is marked production-qualified for 1M active users on a permanent $0 plan.**

### D16.7 Remaining provider research tasks (provider-only)

- [ ] Verify OneSignal's exact current free push subscriber limit, supported channels, commercial-use terms and no-card requirement from official docs.
- [ ] Verify AWS SNS mobile push pricing, account payment requirement and any permanent free allowance; do not assume the AWS Free Tier is permanent.
- [ ] Verify Mailjet current official free plan limits and card requirement.
- [ ] Verify Trigger.dev free-credit recurrence, card requirement and account suspension behavior at credit exhaustion.
- [ ] Recheck Ably, PubNub and Pusher plan terms and quotas immediately before any future provider selection.
- [ ] Identify at least two additional realtime providers with permanent no-card free tiers and meaningful MAU/concurrency limits; if none exist, record the market gap rather than padding the list with paid/trial products.
- [ ] Identify push providers that can independently support large subscriber bases without converting to a paid tier; distinguish transport services from marketing campaign platforms.
- [ ] For each provider, keep separate figures for MAU, registered contacts, devices/tokens, concurrent connections, messages/day, operations/day, retention and data egress.

**Honest status:** D16 is a provider catalog and public-plan comparison only. It does not select or integrate a provider. The two-fallback naming requirement is met at candidate level for each category, but two qualified permanent-free production fallbacks are not proven. No application architecture or schema was changed; no accounts were created, providers connected, billing enabled, secrets changed, staging writes or production changes were made.

---
## Addendum D17 — Media delivery, search, maps/geocoding and translation provider catalog
**Audit date:** 30 December 2026  
**Scope boundary:** Provider discovery and published free-plan qualification only. This addendum does not define application architecture, schemas, integrations or implementation.

### D17.1 Image/video media processing and CDN delivery

| Provider | Published free allowance | Card / duration | Overage behavior | 1M-user assessment |
|---|---|---|---|---|
| Cloudinary | 25 monthly credits; 1 credit represents 1,000 transformations OR 1 GB storage OR 1 GB image bandwidth; free plan also lists upload, transformation, video and CDN delivery | No card; free forever | Free allowance is limited; billing docs describe credit-based usage and upgrade paths | Useful for low-volume assets, not a 1M-user media budget |
| ImageKit | 20 GB bandwidth/month; 3 GB DAM storage; 500 video units/month; 650 extension units/month; 2 users; 500 purge requests/month | Forever Free; current plan page labels $0; no-card not explicitly confirmed in the reviewed pricing extract | Free-plan media delivery/video/AI operations stop at quota; storage stops accepting uploads when full; paid plans can allow overage | Useful low-traffic tier; 20GB/month is small for 1M users |
| Cloudflare R2 | 10 GB-month; 1M Class A operations/month; 10M Class B operations/month; free internet egress | Free allowance; confirm account/payment eligibility separately | Usage beyond free allowance can incur charges on billable plans; no automatic free capacity expansion | Storage/operation ceiling is too small for broad 1M-user media |
| Oracle Object Storage Always Free | 20 GB combined storage and 50K API requests/month as previously recorded in D13 | Account/card/region eligibility still unresolved | Additional usage may be billable; do not assume free after Always Free quota | Candidate only; 50K requests/month is restrictive |
| Imgix | Trial/credit-based offer, not a permanent free plan established in this audit | Trial; not counted | Paid usage | Exclude from permanent-free fallback count |

Official sources:
- Cloudinary pricing: https://cloudinary.com/pricing
- Cloudinary free-plan FAQ: https://cloudinary.com/documentation/developer_onboarding_faq_free_plan
- Cloudinary billing: https://cloudinary.com/documentation/billing_and_plans
- ImageKit pricing: https://imagekit.io/plans/
- ImageKit free-plan limit behavior: https://imagekit.io/imagekit-answers/
- R2 pricing: https://developers.cloudflare.com/r2/pricing/

**Finding:** Cloudinary and ImageKit have meaningful permanent-free entry plans, but their bandwidth/storage/credit quotas are not close to a million-user media service. A large user base does not necessarily require storing media for every user, but the quota must be calculated from actual average asset size, delivery bandwidth and transformations. Do not count trial-only Imgix as a permanent free fallback.

### D17.2 Search and discovery providers

| Provider | Published free allowance | Card / duration | 1M-user assessment | Classification |
|---|---|---|---|---|
| Algolia Free | 10K search requests/month; 50K records; 5K recommendation requests/month; 5K crawls/month | No card stated on official pricing page; free plan available | 10K requests/month is far below a busy 1M-user app; record count is not request capacity | Permanent-free entry candidate, not 1M scale |
| Typesense Cloud | Selected configurations receive first 720 hours and 10GB bandwidth once per account lifetime | One-time free trial/credit, not recurring monthly free | Not a permanent free tier; cluster can start incurring charges after free allowance | Exclude from permanent-free fallback count |
| Self-hosted Typesense Community Edition | Open-source software; infrastructure is not included | No hosted provider quota; hardware/hosting costs remain | Software may be used without a managed SaaS free quota, but does not create free hosted capacity | Software option only, not a free cloud provider |
| Meilisearch Cloud | Free plan not established in this audit; managed cloud and self-hosted product must be distinguished | Unverified | Do not count as free fallback until official quota/card/terms are checked | Research candidate only |

Official sources:
- Algolia: https://www.algolia.com/pricing
- Typesense Cloud free tier: https://cloud-help.typesense.org/article/how-does-the-free-tier-work
- Typesense Cloud plans: https://cloud.typesense.org/pricing
- Meilisearch Cloud: https://www.meilisearch.com/pricing

**Finding:** Algolia's 10K requests/month and 50K records are starter allowances, not a million-user search service. Typesense Cloud's 720-hour/10GB offer is explicitly one-time, not a forever-free monthly tier. Self-hosted search software is not counted as a hosted free provider because compute, storage, backups and operations still need funding.

### D17.3 Maps, map tiles, geocoding and routing

| Provider | Published free allowance | Card / commercial terms | 1M-user assessment | Classification |
|---|---|---|---|---|
| Geoapify | 3,000 credits/day; up to 5 requests/second on Free | No card; commercial websites/apps permitted within quota with required Geoapify and data-source attribution | 3K credits/day and 5 rps are low for large interactive-map traffic; one map view may consume multiple credits/tiles | Best documented commercial no-card map candidate in this batch, but not 1M scale |
| MapTiler Cloud Free | 5K map sessions/month; 1K search sessions/month; 100K API requests/month; 5GB/one-file storage; 100 uploads/month | No card; Free explicitly for testing, PoC, prototyping, personal or non-commercial use | Not eligible as commercial production fallback; quotas also small | Exclude from commercial production fallback count |
| OpenStreetMap standard raster tiles | No fixed published monthly allowance; service has limited donated capacity and best-effort availability | Data is open; tile servers are not a free unlimited commercial CDN; attribution and usage policy mandatory | Heavy use may be blocked without notice; no SLA; not a 1M-user tile service | Data source, not guaranteed free hosting provider |
| OpenStreetMap Nominatim public API | Maximum 1 request/second; moderate end-user-triggered use only; bulk/periodic geocoding discouraged | Attribution and valid app User-Agent/Referer required; service is donation-funded | Aggregate traffic from all users must stay within policy; cannot be treated as a 1M-user geocoding backend | Recovery/low-volume candidate only, not production scale |
| Google Maps Platform | Product-specific free monthly usage thresholds/credits; current full eligibility and card/billing requirement not qualified in this audit | Billing account/payment details may be required for production; do not count as no-card | Could scale with paid billing, but not a strict no-card $0 fallback | Conditional paid-scale candidate; not permanent-free count |

Official sources:
- Geoapify pricing: https://www.geoapify.com/pricing/
- Geoapify commercial-use and no-card FAQ: https://www.geoapify.com/
- MapTiler Cloud pricing: https://www.maptiler.com/cloud/pricing/
- OSM tile usage policy: https://operations.osmfoundation.org/policies/tiles/
- Nominatim usage policy: https://operations.osmfoundation.org/policies/nominatim/
- Google Maps Platform pricing: https://mapsplatform.google.com/pricing/

**Finding:** Geoapify is a useful no-card, commercial-use candidate inside its daily quota. MapTiler Free is not a commercial production fallback. OpenStreetMap data is free but public tile/geocoding infrastructure has strict usage policies and must not be confused with an unlimited free hosted service. Google Maps may be a paid-scale option, not a strict no-card free option.

### D17.4 Translation providers

| Provider | Published free allowance | Card / duration | 1M-user assessment | Classification |
|---|---|---|---|---|
| Google Cloud Translation NMT | First 500,000 characters/month free; then published per-million-character charges | Google Cloud billing/account requirements and cardless eligibility were not established in this audit | Free text allowance is small relative to broad user-generated content translation at 1M scale | Free quota candidate, not qualified no-card |
| DeepL API Free | Legacy plan allowed 500,000 characters/month; official help now states the API Free plan can no longer be purchased | Existing subscribers may have legacy plan; not available to new signups | Not a new-project fallback; do not plan around legacy eligibility | Exclude for new deployments |
| DeepL API Developer | One-time total 1M characters; does not reset; official help says Developer plan is a free tryout | One-time, not recurring; current plan availability/eligibility must be checked | Not a permanent monthly free plan | Trial/one-time allowance only |
| LibreTranslate hosted API | Public libretranslate.com production use requires a paid API key; testing/personal/infrequent use only | Self-hosted software can be run without API key, but infrastructure is not free | No permanent free hosted production API verified | Software option, not hosted free provider |
| LibreTranslate self-hosted | Open-source AGPLv3 software; no vendor API quota | Compute, RAM, storage, model hosting and operations still cost resources | Can avoid per-character vendor fees, but not zero-cost hosting at scale | Not counted as a hosted free tier |

Official sources:
- Google Cloud Translation pricing: https://cloud.google.com/translate/pricing
- DeepL API plans: https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-plans
- DeepL usage and billing: https://support.deepl.com/hc/en-us/articles/360020685720-Usage-count-and-billing-in-DeepL-API
- LibreTranslate FAQ: https://docs.libretranslate.com/guides/faq/
- LibreTranslate documentation: https://docs.libretranslate.com/

**Finding:** Translation providers do not offer a verified, unlimited, permanent-free hosted API suitable for 1M active users. Google's monthly 500K-character allowance and DeepL's legacy/free trial allowances are small. LibreTranslate is open-source, but the public hosted production API is not free; self-hosting transfers the cost to infrastructure.

### D17.5 Provider fallback matrix and qualification status

| Category | Candidate primary | Fallback candidate 1 | Fallback candidate 2 | Two qualified permanent-free production fallbacks? |
|---|---|---|---|---|
| Image/video processing and delivery | Cloudinary | ImageKit | R2 + provider-independent processing (storage only; not equivalent image CDN) | No |
| Search | Algolia | Typesense Cloud (one-time trial only) | Meilisearch Cloud (unverified) | No |
| Maps/geocoding | Geoapify | MapTiler Free (non-commercial only) | OSM public services (strict low-volume policy) | No |
| Translation | Google Cloud Translation | DeepL legacy Free (not available to new signups) | LibreTranslate hosted API (paid for production) | No |

The fallback names above are discovery candidates only. Ineligible, trial-only, non-commercial or self-hosted-software entries do not count as qualified permanent-free production fallbacks.

### D17.6 One-million-user provider verdict

- **Media:** Cloudinary and ImageKit are useful free entry plans but bandwidth and storage are far below what a high-activity million-user service may consume. R2 also has explicit storage/operation ceilings.
- **Search:** Algolia Free has only 10K requests/month. Typesense Cloud's free allowance is one-time and should not be mistaken for a recurring tier.
- **Maps:** Geoapify Free has 3K credits/day and 5 requests/second; MapTiler Free is non-commercial; OSM public tile/geocoding servers are not an unlimited free CDN/API.
- **Translation:** Google Cloud's 500K free characters/month is a small allowance; DeepL's Free plan is no longer available for new purchase; LibreTranslate hosted production API requires payment.
- **No provider in these categories is qualified for 1M active users on a permanent $0 hosted tier.**

### D17.7 Remaining provider-only research tasks

- [ ] Verify exact no-card and commercial-use eligibility for Cloudinary, ImageKit, Algolia and any newly discovered search/media provider.
- [ ] Identify at least two additional permanent-free commercial image delivery providers with meaningful bandwidth limits; do not pad with trials or open-source software.
- [ ] Research additional hosted search providers with recurring free quotas and verify whether commercial use is allowed.
- [ ] Research commercial map providers with no-card recurring free tiers and compare daily credits, map sessions, tile requests and attribution.
- [ ] Verify Google Cloud billing/card requirements and any account-level billing constraints before calling the Translation free allowance usable.
- [ ] Find translation providers with a recurring permanent-free API plan for new signups; distinguish hosted API from self-hosted software.
- [ ] Record provider terms, account/payment eligibility, quotas, overage behavior and service status at time of future selection.

**Honest status:** D17 is provider discovery and published-plan comparison only. Candidate-level alternatives are recorded, but two qualified permanent-free production fallbacks are not proven in any category. No application architecture, schemas or implementation were changed; no accounts were created, providers connected, billing enabled, secrets changed, staging writes or production changes were made.

---
## Addendum D18 — PDF/document processing, OCR, malware scanning and backup/export providers
**Audit date:** 30 December 2026  
**Scope boundary:** Provider discovery and published free-plan qualification only. This addendum does not define application architecture, schemas, integrations or implementation.

### D18.1 PDF generation, conversion and document processing APIs

| Provider | Published free allowance | Card / duration | Important constraints | 1M-user assessment |
|---|---|---|---|---|
| Adobe Acrobat Services PDF Services API | 500 Document Transactions/month; includes 15+ PDF services such as extract, accessibility auto-tag and document generation | No card or commitment required; recurring monthly free tier | Transactions count per endpoint operation/document; e.g. combine then OCR consumes two transactions | Strong documented no-card API candidate, but 500 transactions/month is a small production quota |
| PDFBolt | Free-plan page states 100 PDFs/month; FAQ also contains an older 50-doc statement; 2MB max PDF on Free | No card to start; $0 free plan | Overage is opt-in and billable; verify account dashboard's current quota before relying on 100/month | Small starter allowance; not a 1M-user production fallback |
| PDFBEAR | 100 jobs/month; 60 requests/minute/key; 50MB input; up to 30 pages; OCR tools included | No card; free account | Free PDF outputs include a visible PDFBEAR badge; 30-day result-link lifetime; failed jobs may still count if job created | Useful testing candidate, not clean-output high-volume production |
| PDFTrusted API | 50 jobs/month; files up to 25MB/50 pages; 10 jobs/minute; one concurrent job; test keys 100 sandbox jobs/day | No card; free forever | Tiny monthly job quota; paid plans are credit-based | Test/low-volume candidate only |
| FilexFlow | 3 free conversions/day, 20 total without an account; up to 15MB | No account for limited free conversion | API key unlocks additional conversion/OCR/data extraction via paid credits; uploaded files deleted after about 30 minutes | Limited utility, not a durable production API fallback |
| AWS Textract | New AWS customers: first 3 months; up to 1,000 Detect Document Text pages/month and smaller feature-specific allowances | Trial-period free tier; AWS billing account/payment eligibility must be checked | Time-limited, then pay per page | Not permanent-free; do not count as a forever-free fallback |

Official sources:
- Adobe Acrobat Services pricing: https://developer.adobe.com/document-services/pricing/main
- Adobe transaction/licensing limits: https://developer.adobe.com/document-services/docs/overview/limits
- PDFBolt pricing: https://pdfbolt.com/pricing
- PDFBEAR developer pricing: https://pdfbear.com/developers
- PDFTrusted pricing: https://developers.pdftrusted.com/pricing
- FilexFlow API: https://filexflow.com/developers/
- AWS Textract pricing: https://aws.amazon.com/textract/pricing/

**Finding:** Adobe is the clearest recurring no-card PDF API free tier in this batch, at 500 transactions/month. Other providers offer small quotas, output watermarks, or one-time/no-account usage. AWS Textract's free allowance is explicitly three months and is not a permanent-free fallback.

### D18.2 OCR providers

| Provider | Published free allowance | Card / duration | Constraints | Classification |
|---|---|---|---|---|
| OCR.space | 500 requests/day per IP on Free API | Free key; duration and commercial-use terms should be rechecked before production | Shared per-IP rate cap; paid PRO plans advertise separate servers and uptime | Candidate for low-volume OCR; not qualified for 1M scale or SLA |
| Foxit Developer API | 500 credits on Free Developer plan; successful OCR request uses 1 credit regardless of a 2-page or 40-page PDF in the documented example | Free developer account; sandbox mode is available; card requirement not explicitly confirmed in reviewed source | Finite credit pool, not shown as recurring monthly; verify production/commercial eligibility | Trial/developer-credit candidate, not recurring permanent-free quota |
| OCRRouter | Advertises free OCR API up to 50,000 pages/month using Tesseract, no card | $0 Free tier; account/terms should be checked before commercial use | Free tier also shows 50 signup credits and 24-hour file links; reconcile these separate free allowances with the advertised 50K OCR pages and confirm fair-use/rate limits | Promising candidate, but not fully qualified until the 50K allowance and commercial terms are verified in account/official terms |
| PicToText | 100 API calls at signup | No card; free account | Signup grant only; further use is prepaid or paid plan | One-time credits, not permanent-free monthly |
| Google Cloud Vision OCR | Product-specific free usage allowance exists, but exact current OCR free quota and billing eligibility were not verified in this audit | Cloud billing/payment details may be required | Do not assume no-card eligibility | Unqualified pending official quota and billing review |
| AWS Textract | First 3 months; up to 1,000 text-detection pages/month for new customers | Trial-period only | Paid after free period | Not permanent-free |

Official sources:
- OCR.space: https://ocr.space/ocrapi
- Foxit developer OCR overview: https://developer-api.foxit.com/developer-blogs/api-guides-tutorials/pdf-ocr-apis-for-developers/
- OCRRouter pricing: https://ocrrouter.ai/pricing
- PicToText pricing: https://pictotext.io/pricing
- AWS Textract pricing: https://aws.amazon.com/textract/pricing/

**Finding:** OCR.space's 500 requests/day/IP is a recurring published free API allowance, but rate limiting, shared IP behavior and SLA need qualification. OCRRouter advertises 50K pages/month without a card, but the separate 50-credit signup allowance on the same page creates an ambiguity that must be resolved before treating the headline allowance as a reliable production entitlement. Foxit and PicToText are finite credits, not proven recurring tiers.

### D18.3 File malware scanning and antivirus

| Provider / option | Published free allowance | Card / duration | Commercial-use and operational limits | Classification |
|---|---|---|---|---|
| ClamAV | Open-source GPLv2 antivirus engine; no vendor API quota | No hosted API subscription; software itself is open source | Requires compute, memory, signature database updates, file isolation and operational maintenance; ClamAV says it is not a traditional full endpoint-security suite | Open-source scanning engine, not a free hosted provider |
| VirusTotal Public API | 500 requests/day; 4 requests/minute | Free Community account/API key | Explicitly prohibited in commercial products/services and business workflows; no SLA; must not be used as the app's production upload scanner | Excluded from commercial production use |
| attachmentAV | SaaS Virus/Malware Scan API; reviewed source confirms file upload endpoints support up to 25MB | Exact free quota, no-card status, recurring allowance and commercial entitlement not established in reviewed source | Do not qualify based only on file-size announcement | Research candidate; not qualified |
| AWS GuardDuty Malware Protection for S3 | No permanent free allowance established in this audit | Usage-based AWS billing; account payment eligibility applies | Paid service; not a $0 provider | Paid-scale candidate only |

Official sources:
- ClamAV documentation and license: https://docs.clamav.net/
- VirusTotal Public vs Premium API: https://docs.virustotal.com/reference/public-vs-premium-api
- VirusTotal getting started and commercial restrictions: https://docs.virustotal.com/reference/getting-started
- attachmentAV file scan API announcement: https://attachmentav.com/blog/scan-files-up-to-25-mb/
- AWS GuardDuty pricing: https://aws.amazon.com/guardduty/pricing/

**Finding:** Do not use VirusTotal Public API as a commercial app malware-scanning fallback: its own terms prohibit commercial products/services and cap it at 4 requests/minute and 500/day. ClamAV is the strongest $0 software candidate but is not a hosted service; infrastructure and operations remain necessary. No two qualified permanent-free hosted commercial malware-scanning providers were established.

### D18.4 Backup, object storage and export destinations

| Provider | Published free allowance | Card / duration | Constraints | Classification |
|---|---|---|---|---|
| Oracle Cloud Object Storage Always Free | Up to 20GB total across standard, infrequent and archive object storage; up to 50,000 Object Storage API requests/month | Oracle account eligibility and payment-card verification must be checked; not treated as no-card-qualified | Small storage and API request limits; region/account eligibility matters | Permanent-free allowance candidate, not yet qualified for no-card access |
| Backblaze B2 | No general permanent-free storage quota established; pricing starts at $6.95/TB/month; free egress up to 3x average stored data and free transactions are listed | Signup says no card required; storage itself is paid | Free egress is not free storage; don't describe B2 as a free storage tier | Low-cost paid backup/storage provider |
| TransferNow | Free transfer up to 5GB per transfer; files available 7 days | No signup; free forever | Temporary file transfer only; no durable backup storage, no API backup entitlement established | Sharing/transfer utility, not backup provider |
| DBByte Object Storage | 5GB storage, 100GB bandwidth/month, 10K requests/month, one bucket, S3-compatible API | No card; $0 forever according to provider pricing page | New/small provider; independent reliability, durability, security/compliance, DPA and SLA evidence not established | Candidate only; do not qualify as production backup until due diligence |
| Backblaze Computer Backup | Free trial advertised; paid plan $99/year in the reviewed pricing result | Trial only | Desktop backup product, not a free object-storage API | Not permanent-free |

Official sources:
- Oracle Cloud Free Tier: https://www.oracle.com/cloud/free/
- Backblaze B2 pricing: https://www.backblaze.com/cloud-storage/pricing
- Backblaze B2 signup: https://www.backblaze.com/sign-up/cloud-storage
- TransferNow pricing: https://www.transfernow.net/en/prices
- DBByte pricing: https://dbbyte.com/pricing
- Backblaze Computer Backup pricing: https://www.backblaze.com/cloud-backup/pricing

**Finding:** Oracle is the only clearly published Always Free object-storage allowance identified in this batch, but no-card eligibility remains unresolved. Backblaze B2 is low-cost paid storage, not free storage. TransferNow is ephemeral transfer, not backup. DBByte advertises a no-card free S3-compatible tier, but is not qualified for production backup without independent durability/security/SLA checks.

### D18.5 Export, portability and recovery qualification

- A provider that lets users download/export files is not automatically a backup provider. A backup must be retained, restorable, integrity-checked, access-controlled and independent enough to survive failure of the primary provider.
- A temporary share/transfer link with seven-day expiry is not a durable recovery copy.
- A storage quota alone does not establish a backup SLA, object-lock/immutability, versioning, lifecycle policy, cross-region durability, point-in-time recovery, or tested restore.
- None of the providers in this addendum has been tested for restore, checksum validation, backup encryption, retention, or account-loss recovery.
- No 1M-user backup capacity or recovery-time objective has been demonstrated.

### D18.6 Provider fallback matrix

| Category | Candidate 1 | Candidate 2 | Candidate 3 | Two qualified permanent-free commercial hosted fallbacks? |
|---|---|---|---|---|
| PDF/document processing | Adobe PDF Services API | PDFBolt | PDFBEAR / PDFTrusted | No |
| OCR | OCR.space | OCRRouter (headline quota needs verification) | Foxit (finite credits) | No |
| Malware scanning | ClamAV (self-managed engine) | attachmentAV (quota/terms unknown) | VirusTotal Public (commercial use prohibited) | No |
| Backup/object storage | Oracle Object Storage Always Free | DBByte (unqualified provider assurance) | Backblaze B2 (paid storage) | No |

Candidate lists are not qualified fallback pairs. Trial credits, software requiring self-hosted infrastructure, non-commercial services, temporary transfer links, and paid storage do not count as equivalent permanent-free hosted production fallbacks.

### D18.7 One-million-user verdict

- PDF generation: Adobe's 500 monthly transactions are useful for evaluation and light usage, not a million-user service.
- OCR: OCR.space's 500 requests/day/IP and OCRRouter's unverified headline quota are not evidence of 1M-scale capacity.
- Malware scanning: VirusTotal Public is expressly not permitted for commercial products; ClamAV is software that requires managed compute and security operations.
- Backup: Oracle's 20GB/50K-request allowance is limited; Backblaze B2 is paid storage; temporary transfer services are not backups.
- **No category in D18 has two qualified permanent-free commercial hosted production fallbacks. No 1M-user capacity, SLA, restore or recovery test is proven.**

### D18.8 Remaining provider-only research tasks

- [ ] Verify Adobe PDF Services API current account eligibility, production usage terms, concurrency and request limits beyond the 500-transaction free allowance.
- [ ] Resolve PDFBolt's 50-vs-100 monthly free-document discrepancy from the current account/dashboard and terms.
- [ ] Verify OCR.space commercial-use terms, file-size/page caps and actual per-IP quota behavior.
- [ ] Resolve OCRRouter's 50K pages/month headline versus 50 signup credits and confirm whether 50K is a recurring monthly free API allowance.
- [ ] Find at least one more hosted OCR API with a recurring no-card free quota and explicit commercial use.
- [ ] Verify attachmentAV free allowance, pricing, retention, privacy and commercial terms; do not infer free availability from its 25MB upload limit.
- [ ] Research another commercial malware scanning API with a documented permanent-free plan; exclude VirusTotal Public for commercial use.
- [ ] Verify Oracle signup/card requirements and account/region availability for Always Free Object Storage.
- [ ] Independently assess DBByte's company, durability, security, DPA, SLA, export and account-closure policy before any production consideration.
- [ ] Identify a second established permanent-free object-storage provider with explicit no-card commercial terms, if one exists; do not pad with temporary transfer products.
- [ ] Record retention, versioning, immutability, restore procedure, egress, API quotas and data residency for all backup candidates.

**Honest status:** D18 records provider discovery and published-plan comparison only. No app architecture, schemas or implementation were changed; no accounts were created, providers connected, billing enabled, secrets changed, staging writes or production changes were made.


## D19 — Analytics, telemetry, error tracking, feature flags and feedback providers

Research date: 2026-12-30. This is a provider catalog addendum only. It does not prescribe application architecture, event schemas, SDK integration, or implementation.

### Product analytics and telemetry

| Provider | Published free allowance | Qualification |
|---|---|---|
| PostHog Cloud | 1M analytics events/month; 5K session recordings/month; 1M feature-flag requests/month; 1,500 survey responses/month; 100K error exceptions/month. Free tier is no-card and recurring. | Broad product bundle. Free plan stops/drops usage at limits; not a 1M-active-user capacity guarantee. |
| Amplitude | 2M events/month; 10K session replays/month; 2,000 AI feedback records; unlimited seats and feature flags listed on Free. No card and no time limit. | Strong independent analytics candidate, but event cap remains finite. |
| Mixpanel | 1M events/month; 10K session replays/month; up to 10 active feature flags on Free. No card and free forever per pricing page. | Additional analytics alternative; volume insufficient to certify million-user free operation. |

Sources: PostHog official pricing https://posthog.com/pricing ; Amplitude official pricing https://amplitude.com/pricing ; Mixpanel official pricing https://mixpanel.com/pricing/ . Public pricing pages checked 2026-12-30.

### Error tracking

| Provider | Published free allowance | Qualification |
|---|---|---|
| PostHog Error Tracking | 100K exceptions/month within its free allowance. | Broad suite option; exception allowance shared with its product limits. |
| Rollbar | 5K occurrences/month and 1K session replays on Free. | Separate error-monitoring candidate; free plan is limited. |
| Sentry | Previously catalogued in D14 as Developer/free candidate; exact current quota and no-card/commercial terms were not revalidated in this batch. | Retain as an unverified candidate, not a qualified fallback. |

Sources: https://posthog.com/pricing ; https://rollbar.com/pricing . Sentry status carried forward from D14; revalidation required.

### Feature flags and feedback

- PostHog lists 1M feature-flag requests/month and 1,500 survey responses/month on its free tier.
- Amplitude lists unlimited feature flags on Free, plus 2,000 AI feedback records/month; its overall event and replay quotas remain separate constraints.
- Mixpanel lists up to 10 active feature flags on Free.
- These products are not equivalent: feature-flag count, flag evaluations/requests, survey responses, AI feedback records, and analytics events are different units and must not be compared as interchangeable capacity.

### Million-user and fallback assessment

- One million registered accounts does not imply one million monthly active users or a specific event volume. Capacity depends on active-user rate, events per active user, replay sampling, exception frequency, flag evaluations, retention, and export needs.
- At 1M monthly analytics events, a provider allowance can be exhausted by only a small fraction of a million-user population if each active user emits multiple events.
- A provider's free plan is not an unlimited service-level commitment. PostHog states that excess free-plan events are dropped; this is a data completeness risk.
- PostHog, Amplitude, and Mixpanel are alternatives in product analytics, but none is proven to provide two independent, permanent-free, commercial hosted fallbacks capable of serving 1M active users.
- Rollbar is an error-tracking candidate, not an equivalent substitute for analytics. Sentry's current free limits and eligibility remain unverified here.
- No production load test, data export/restore test, alert-delivery test, or vendor failover test has been performed.

Status: CANDIDATES DOCUMENTED — NOT QUALIFIED FOR 1M ACTIVE USERS — NO TWO VERIFIED PERMANENT-FREE PRODUCTION FALLBACKS.



## D20 — Customer support, live chat, knowledge base, feedback, status pages and community providers

Research date: 2026-12-30. Provider discovery only. No application architecture, data model, integration plan, SDK work, or implementation is included.

### Live chat and customer messaging

| Provider | Published free allowance | Qualification |
|---|---|---|
| tawk.to | No limits advertised for agents, chat volume, concurrent chats, or sites; no card; free software, with optional paid hired agents and branding removal. | Strong free live-chat candidate. Vendor claims very high aggregate usage, but no contractual SLA or independently verified 1M-user capacity is established. |
| Crisp | Free plan includes 2 seats, website live chat, shared inbox, and contact form. Paid-feature trial is separate and must not be counted as free. | Useful small-team fallback; not scalable free staffing for large support operations. |
| Featurebase | Free plan includes one seat and free live chat, feedback collection, and updates. | Candidate, but one-seat restriction limits operational support. |

Sources: tawk.to FAQ https://www.tawk.to/faqs/ ; Crisp Free plan https://help.crisp.chat/en/article/getting-started-with-the-free-plan-1rjhsh5/ ; Featurebase pricing explanation https://help.featurebase.app/help/articles/articles/7608294-featurebase-pricing-explained .

### Ticketing and knowledge base

| Provider | Published free allowance | Qualification |
|---|---|---|
| Freshdesk | Its current Free program is available for 6 months, up to 2 agents; includes ticketing, knowledge base, dispatch, and reporting. | Time-limited program; NOT permanent free and cannot be counted as a long-term fallback. |
| Featurebase | Free plan provides one seat and a limited support/feedback bundle. | Candidate for lightweight support, not equivalent to a full multi-agent ticketing platform. |
| Discourse Free | Hosted community includes searchable discussions, moderation, unlimited members, 2 staff seats, 5GB storage, and a free subdomain; 500K monthly page views and 20K monthly emails on the published plan comparison. | Community/knowledge-sharing candidate, not a conventional private ticketing system. |

Sources: Freshdesk official Free Program https://support.freshdesk.com/support/solutions/articles/50000010099-explore-freshdesk-free-plan ; Featurebase https://help.featurebase.app/help/articles/articles/7608294-featurebase-pricing-explained ; Discourse Free https://www.discourse.org/free and pricing https://www.discourse.org/pricing.html .

### User feedback and bug reporting

| Provider | Published free allowance | Qualification |
|---|---|---|
| Canny | Free plan: 25 tracked users, unlimited feedback, and up to 5 owner/manager admins; paid plan starts at $79/month billed annually. | Very restrictive tracked-user cap; not suitable as a 1M-user free feedback service. |
| Featurebase | Free plan has 1 seat; feedback collection and updates are included. | Candidate, but team and plan limits require evaluation. |
| Discourse Free | Unlimited members and topics; community discussion and moderation tools. | Useful public discussion/feedback alternative, not equivalent to private in-product bug-reporting workflows. |

Sources: Canny official pricing https://canny.io/pricing ; Canny billing details https://help.canny.io/en/articles/9131812-canny-s-billing-plans ; Featurebase https://help.featurebase.app/help/articles/articles/7608294-featurebase-pricing-explained ; Discourse https://www.discourse.org/free .

### Public status pages and incident communication

| Provider | Published free allowance | Qualification |
|---|---|---|
| Atlassian Statuspage | Public pages only; up to 100 subscribers, 25 components, 2 team members, 2 metrics, email/Slack/Teams notifications and REST API. Up to 2 free pages per organization. | Permanent free public-status candidate, but 100 subscribers is far below a large customer base. |
| Better Stack | Free plan for personal projects: 10 monitors, 10 heartbeats, one status page; 3-minute checks and email/Slack alerts. No card stated in its setup documentation. | Useful monitoring/status candidate; personal-project qualification and exact commercial eligibility must be checked before business production use. |
| Discourse Free | Public community can communicate incidents and updates through posts/chat. | Not a dedicated status-page service; secondary communication channel only. |

Sources: Atlassian Statuspage pricing https://www.atlassian.com/software/statuspage/pricing?tab=public ; Statuspage Free plan details https://support.atlassian.com/statuspage/docs/what-do-i-get-on-a-free-plan/ ; Better Stack monitoring docs https://betterstack.com/docs/uptime/monitoring-start/ ; Discourse Free https://www.discourse.org/free .

### Community and forum hosting

- Discourse Free is a notable new hosted option: no credit card, unlimited members and chat, 2 staff seats, 5GB storage, free .discourse.group subdomain, moderation tools and automatic updates. Its public pricing comparison lists 500K monthly page views and 20K monthly emails for Free.
- Discourse's free hosted plan is not equivalent to self-hosted open-source software: self-hosting still requires infrastructure, maintenance, backups, and operational ownership.
- Discourse Free page: https://www.discourse.org/free ; pricing: https://www.discourse.org/pricing.html .

### Million-user capacity and fallback verdict

- "Unlimited members" on a community plan does not mean unlimited traffic, storage, page views, emails, moderation workload, or support-agent capacity.
- tawk.to's no-limit chat claims are vendor statements, not an SLA or a validated 1M-active-user benchmark.
- Discourse Free's 500K monthly page views, 20K monthly emails, 5GB storage and 2 staff seats are explicit operational ceilings/constraints despite unlimited member count.
- Canny's 25 tracked-user cap and Statuspage's 100-subscriber cap disqualify them as sole free channels for a million-user audience.
- Freshdesk Free is time-limited to six months and must not be represented as permanent free.
- Better Stack's free tier is labelled for personal projects; commercial-use eligibility must be verified before qualification.
- No provider in this batch has passed contract/terms review, load testing, notification-delivery testing, export/restore testing, or vendor-failure recovery testing.

Status: MULTIPLE CANDIDATES DOCUMENTED — NOT QUALIFIED FOR 1M ACTIVE USERS — NO TWO VERIFIED PERMANENT-FREE PRODUCTION FALLBACKS PER CATEGORY.



## D21 — Domain/DNS, TLS certificates, email authentication, API protection and bot mitigation providers

Research date: 2026-12-30. Provider research only. A domain name registration itself is normally a paid, renewable asset; free DNS hosting or free TLS does not make the registered domain free. No application architecture, integration design, or implementation is included.

### Authoritative DNS and domain services

| Provider | Published free allowance / terms | Qualification |
|---|---|---|
| Cloudflare DNS | Free authoritative DNS; no DNS-query cap and no query charge on Free, Pro, or Business plans. Free plan also lists Universal SSL, CDN, basic WAF, bot protection and DDoS protection. | Strong free DNS candidate. The domain registration remains separately paid unless a genuinely free domain is obtained; Free plan is described for personal/hobby projects and non-business-critical sites. |
| deSEC | Free DNS hosting, DNSSEC always enabled, API/integration support; no fixed query allowance surfaced on its public page. Registration of .dedyn.io subdomains is currently suspended. | Candidate DNS alternative; need verify acceptable zone/domain eligibility, commercial terms, service limits and SLA before production qualification. |
| ClouDNS Free DNS | 1 zone, 50 records, 500K DNS queries/month, 4 unicast servers, 1 mail forward, 1 dynamic DNS hostname; free forever. | Useful secondary DNS candidate for small workloads, but 500K monthly queries is a strict ceiling and Free has no advertised premium Anycast/failover. |
| PTRDNS Free DNS | 1 zone, unlimited records, 200K DNS queries/month, DNSSEC and API; free plan is described for personal projects/labs/small projects. Credit card required by its billing platform. | Not eligible under no-card preference and not qualified for commercial scale. |

Sources: Cloudflare DNS FAQ https://developers.cloudflare.com/dns/faq/ ; Cloudflare plan comparison https://www.cloudflare.com/plans/ ; deSEC https://desec.io/ ; ClouDNS https://www.cloudns.net/managed-dns/ ; PTRDNS https://www.ptrdns.net/freedns .

### TLS/SSL certificate authorities

| Provider | Published free allowance / terms | Qualification |
|---|---|---|
| Let's Encrypt | Publicly trusted certificates at no charge; published limits include 300 new orders/account/3 hours and 50 certificates per registered domain/7 days. ARI-supported renewals are exempt from rate limits. | Strong permanent-free automated TLS candidate; issuance limits and renewal automation still apply. |
| Google Trust Services Public CA | ACME certificates available at no charge to users with a Google Cloud account; ACME operations are subject to quotas. | Additional CA candidate, but Google Cloud account eligibility and quotas apply; account setup may involve billing identity even when issuance itself is free. |
| ZeroSSL Free | No card; 3 lifetime certificates in the free plan (not a recurring 3-per-month allowance); ACME/API listed. | Limited testing/small project option, not a scalable renewal fallback. |

Sources: Let's Encrypt rate limits https://letsencrypt.org/docs/rate-limits/ ; Google Trust Services announcement https://security.googleblog.com/2023/05/google-trust-services-acme-api_0503894189.html and Public CA docs https://docs.cloud.google.com/certificate-manager/docs/public-ca-tutorial ; ZeroSSL pricing https://zerossl.com/pricing .

### Email domain authentication and DMARC monitoring

| Provider / method | Published free allowance / terms | Qualification |
|---|---|---|
| DNS-hosted SPF, DKIM and DMARC records | DNS TXT records are part of domain DNS hosting; no separate paid authentication service is required to publish standards-based records. | Core protocol configuration, not a hosted monitoring provider. SPF must be a single record and is subject to the 10-DNS-lookup limit. |
| DMARCTrust | Free monitoring for 1 domain; 50 aggregate reports/month in full detail; 7-day history; no card. | Good lightweight monitoring candidate; limited report volume/history. |
| CertaDNS | Free, no-card, no-expiry tier: 1 domain, 1 user, 14-day history, hosted DMARC/BIMI and aggregate/forensic report processing as listed. | Additional DMARC monitoring candidate; verify report-volume and operational terms before large-scale qualification. |
| DMARCeye | Provider announced a free plan for monitoring one email-sending domain without a card. | Candidate; precise report quota, retention, export and service terms need validation. |

Sources: DNSimple SPF/DKIM/DMARC guidance https://support.dnsimple.com/articles/email-authentication/ ; DMARCTrust https://www.dmarctrust.com/ ; CertaDNS https://certadns.com/email-authentication ; DMARCeye announcement https://dmarceye.com/insights/dmarceyes-new-free-plan-lowering-the-barrier-to-dmarc-management .

### API rate limiting, WAF and bot mitigation

| Provider | Published free allowance / terms | Qualification |
|---|---|---|
| Cloudflare Free security | Free plan includes basic WAF protections, Bot Fight Mode, unmetered DDoS protection and Turnstile. Turnstile Free supports up to 20 widgets and unlimited challenges/verification requests, with 10 hostnames per widget. | Strong free baseline for bot challenges and common threats. Advanced Bot Management is Enterprise; granular Rate Limiting is a paid add-on starting at $5/month according to Cloudflare's plan/use-case pages. |
| hCaptcha Basic | Previously catalogued in D14 as a free CAPTCHA candidate; current no-card, commercial eligibility, quotas and terms require revalidation before it is treated as a production fallback. | Candidate only; not qualified in this batch. |
| reCAPTCHA | Previously catalogued in D14; current pricing/thresholds and billing eligibility require revalidation. | Candidate only; not qualified in this batch. |

Sources: Cloudflare Turnstile plans https://developers.cloudflare.com/turnstile/plans/ ; bot solutions https://developers.cloudflare.com/bots/ ; Cloudflare personal/free plan https://www.cloudflare.com/personal/ ; rate limiting https://www.cloudflare.com/products/rate-limiting/ .

### Important technical and commercial qualifications

- Cloudflare's authoritative DNS query allowance is not the same thing as an API request allowance, Worker request quota, or protection against application-layer abuse.
- Turnstile unlimited verification requests do not mean unlimited backend compute, unlimited WAF rules, unlimited analytics retention, or an SLA for every workload.
- Cloudflare Free Bot Fight Mode is baseline automated-traffic mitigation, not enterprise bot scoring or full fraud prevention.
- Cloudflare's product pages describe Free for personal/hobby or non-business-critical use in some contexts. Commercial/business-critical eligibility and contractual guarantees must be checked against the applicable current terms and product-specific documentation.
- Let's Encrypt and Google Trust Services issue certificates; they do not replace DNS hosting, domain registration, secure private-key storage, renewal monitoring, or origin security.
- TLS certificate limits should be respected; use ACME renewal information (ARI) where supported and avoid repeated fresh issuance during routine renewals.
- SPF, DKIM and DMARC records must be maintained for every legitimate sender. Multiple SPF TXT records at the same domain can cause SPF evaluation failure; SPF also has a 10-DNS-lookup limit. DMARC monitoring services are complementary, not substitutes for correct DNS records.
- A free DNS service's query ceiling must be compared with actual recursive resolver traffic and TTL behavior, not registered-user count alone.

### Million-user and fallback verdict

- Cloudflare DNS has no published DNS query cap on Free plans, making it a strong candidate for DNS hosting, but this does not imply that every Cloudflare security/API product is unlimited or free.
- ClouDNS Free's 500K monthly DNS query allowance and PTRDNS Free's 200K allowance are not sufficient evidence for a million-user production service; PTRDNS additionally requires a card and targets personal/small projects.
- Let's Encrypt is a strong no-cost TLS issuer, but certificate issuance limits apply. ZeroSSL Free's 3 lifetime certificates are not a viable equivalent production fallback.
- DMARCTrust, CertaDNS and DMARCeye provide monitoring alternatives, but quotas, retention and export differ. No two have passed operational verification or failover testing.
- hCaptcha and reCAPTCHA remain unqualified until current commercial eligibility, no-card status, quotas and terms are confirmed.
- No DNS failover, registrar transfer, certificate renewal, key-rotation, WAF/rate-limit, bot-bypass, or incident recovery test has been performed.

Status: PROVIDER CANDIDATES DOCUMENTED — PARTIAL NO-COST OPTIONS EXIST — NOT QUALIFIED FOR 1M ACTIVE USERS — NO TWO VERIFIED PERMANENT-FREE PRODUCTION FALLBACKS PER CATEGORY.


## D22 — Payment gateways, subscription billing, tax/e-invoicing, fraud and financial notifications

Research date: 2026-12-30. Provider research only. Payment processing is not a free-tier service: most gateways have no setup/monthly fee but deduct transaction fees. No app architecture, payment-flow design, database design, or implementation is included.

### Philippines payment gateways and payment acceptance

| Provider | Published pricing / availability | Qualification |
|---|---|---|
| PayMongo | Free signup/setup; no monthly fee on standard payments. Published rates include local cards 3.125% + PHP 13.39, GCash 2.23%, Maya 1.79%, QRPh 1.34%, and other channel-specific fees; VAT applies to fees. API and hosted checkout available. | Strong Philippines-focused candidate; account/business KYC and activation approval apply. Not free processing. |
| Xendit Philippines | No setup/monthly/maintenance fees stated for many channels; transaction pricing includes QRPh 1.5% (minimum PHP 15) + PHP 11 Xendit processing fee; Maya 2% + PHP 11; GCash 2.3% on its dedicated page. | Strong local alternative; channel eligibility, merchant underwriting, settlement and current fee schedule must be confirmed. |
| Maya Business / PayMaya Enterprise | No setup cost and no monthly fees advertised; published Checkout rates include cards 3.5% + PHP 10, Maya QR/QRPh 1%, GCash 2%, WeChat Pay 1.75%, ShopeePay 1.85% (rates can vary by product/package). | Strong local alternative; merchant onboarding and approval required. |
| HitPay | Philippines GCash page advertises 2.3% online GCash transaction fee with no setup or monthly fee. | Candidate for GCash acceptance; validate other payment methods, eligibility and API availability for the exact business. |
| Stripe Payments | Stripe's supported-country list does not currently list the Philippines as a direct account country. A foreign Stripe account requires a genuine eligible-country legal entity, tax ID, physical location, phone, ID and bank account. | Do not assume a Philippine individual/business can open a domestic Stripe account. Do not use fabricated foreign address/entity details. |

Sources: PayMongo pricing https://www.paymongo.com/en/pricing ; PayMongo API https://www.paymongo.com/products/accept-payments/payments-api ; Xendit pricing https://www.xendit.co/en/pricing/ ; Xendit GCash https://www.xendit.co/en/gcash-payment-method/ ; Maya pricing https://www.maya.ph/business/pricing ; Maya Enterprise https://enterprise.maya.ph/payment-gateway ; HitPay https://hitpayapp.com/ph/gcash ; Stripe global availability https://stripe.com/global ; Stripe foreign account requirements https://support.stripe.com/questions/requirements-to-open-a-stripe-account-in-another-country .

### Subscription billing and Merchant of Record (MoR)

| Provider | Published pricing / deployment | Qualification |
|---|---|---|
| Paddle | Merchant of Record pay-as-you-go: 5% + USD 0.50 per checkout transaction; no monthly fee advertised. Includes payments, subscription billing, tax/compliance, fraud/chargeback and buyer support. | Hosted commercial option; merchant approval and business/product eligibility apply. Transaction fees make it non-free. |
| Kill Bill | Apache 2.0 open-source subscription billing platform; no license fee or transaction fee, but must be hosted and operated by the user. No included support or SLA in open-source edition. | Software is free, hosting/operations are not. Not a hosted free-tier service. |
| UniBee | Free open-source billing engine; cloud offering is managed and commercial. | Software candidate only; self-hosting and maintenance costs apply. Cloud pricing/eligibility require direct confirmation. |
| Lemon Squeezy | Wind-down announced; no new signups from 2026-11-16 and transaction processing ends 2027-03-31. | NOT a new-project provider. Existing stores must migrate; exclude from future provider shortlist. |
| Stripe Managed Payments | Recommended by Lemon Squeezy as its successor MoR for software/digital goods. Eligibility and availability must be verified; Stripe direct account availability does not include the Philippines. | Research candidate only; do not assume local merchant eligibility. |

Sources: Paddle pricing https://www.paddle.com/pricing ; Kill Bill https://www.killbill.io/ and https://github.com/killbill/killbill ; UniBee https://unibee.dev/ ; Lemon Squeezy migration https://docs.lemonsqueezy.com/migration ; Stripe global availability https://stripe.com/global .

### Tax, invoicing and Philippine e-invoicing compliance

- BIR Revenue Memorandum Circular No. 98-2026 states that electronic invoices must be generated by duly registered, approved, or accredited accounting/invoicing software or systems in a structured electronic format and electronically transmitted to the buyer. It distinguishes e-invoice obligations from electronic sales reporting.
- BIR RMC No. 110-2026 sets an accreditation framework for Electronic Invoicing Service Providers (ESPs). The circular says an ESP may not commercially deploy/activate/provide e-invoicing or electronic sales reporting unless the specific solution has a valid BIR Electronic Invoicing Solutions Accreditation Certificate.
- A professional tax update reported that, as of its publication, BIR had not yet published an official list of accredited ESPs. This must be checked directly with BIR before selecting a commercial provider.
- Taxpayers may use an in-house or commercially acquired solution or an ESP, subject to applicable BIR rules. Do not assume a generic PDF invoice generator, payment gateway receipt, or foreign MoR invoice alone satisfies Philippine tax-invoice requirements.
- Candidate accounting/invoicing products may be researched later, but no vendor is marked BIR-accredited based only on marketing claims. Verify the exact product/version/configuration against the BIR accreditation certificate and current rules.

Sources: BIR RMC 98-2026 https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%2098-2026%20Digest.pdf ; BIR RMC 110-2026 https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%20110-2026%20Digest.pdf ; Grant Thornton Philippines update https://www.grantthornton.com.ph/insights/articles-and-updates1/lets-talk-tax/e-invoicing-countdown-closing-the-readiness-gap-before-the-31-december-2026-deadline/ .

### Fraud detection and payment security

| Provider | Published pricing / capability | Qualification |
|---|---|---|
| PayMongo Protect | Published at PHP 120,000/month platform fee plus PHP 2.90–PHP 2.45 per screening (tiered). Covers cards, e-wallets, QRPh and banking. | Paid enterprise-scale option; not free. |
| Stripe Radar | Radar Lite fraud alerts are included at no additional charge for businesses using Stripe standard payments; paid Radar tiers are separately priced. | Not a practical Philippine domestic account fallback unless a legitimate supported-country Stripe entity exists. |
| Paddle fraud protection | Fraud protection and chargeback handling included in its MoR offering; transaction fee is 5% + USD 0.50. | Bundled paid service, not an independent free fraud API. |
| PayMongo / Xendit / Maya | Payment platforms advertise built-in security, chargeback/fraud handling or regulated payment processing features; detailed risk-screening quotas are not equivalent or fully published in the pricing summaries. | Do not treat gateway security claims as a separately qualified fraud-detection fallback. |

Sources: PayMongo pricing https://www.paymongo.com/en/pricing ; Stripe Radar https://stripe.com/radar and https://stripe.com/radar/pricing ; Paddle https://www.paddle.com/pricing .

### Financial notifications and transaction alerts

- PayMongo supports email notifications and webhook alerts for payment status; Xendit and Maya also expose transaction/payment APIs and dashboard notifications. These are gateway-specific event notifications, not a general-purpose financial notification provider.
- SMS, email and push delivery are separately metered services; their provider quotas and costs remain in the corresponding D16 and D18 categories. Do not assume webhook delivery replaces durable event reconciliation or customer notifications.
- Provider-specific webhook retry windows, delivery guarantees, signing-key rotation and event replay must be verified in a future technical review; no webhook reliability test was performed in this research batch.

### Million-user, cost and fallback verdict

- No payment gateway offers unlimited free payment processing. A no-setup/no-monthly-fee account still incurs per-transaction fees, settlement constraints, KYC, underwriting and chargeback exposure.
- At high transaction volume, transaction fees dominate infrastructure costs. Obtain written volume pricing and settlement terms rather than extrapolating small-merchant rack rates.
- PayMongo, Xendit and Maya are three Philippine-relevant payment gateway candidates, but they are not zero-cost backups; each requires merchant approval and fee acceptance. No live account, merchant onboarding, payment test or settlement test was performed.
- Paddle is a paid MoR alternative; Kill Bill and UniBee are free-licensed software but require paid or otherwise provisioned hosting and operational ownership.
- Lemon Squeezy is winding down and must not be selected for a new integration.
- Stripe is not listed as directly available for Philippine domestic accounts; foreign-account requirements are substantive legal/business requirements, not a workaround.
- Philippine e-invoicing provider qualification is a compliance gate. No vendor is marked BIR-accredited without checking the specific valid certificate.
- No provider in this batch is qualified as a permanent-free payment-processing fallback. For payments, the realistic objective is multi-provider commercial continuity, not free-tier redundancy.
- No end-to-end payment, refund, chargeback, reconciliation, webhook replay, tax invoice, or settlement test has been performed.

Status: PHILIPPINE PAYMENT CANDIDATES DOCUMENTED — PROCESSING IS PAID PER TRANSACTION — MO R OPTIONS ARE PAID OR SELF-HOSTED — BIR ACCREDITATION MUST BE VERIFIED — NO FREE PAYMENT FALLBACK CLAIMED.


## D23 — Identity/KYC, age and document verification, e-signatures, account takeover and device intelligence

Research date: 2026-12-30. Provider research only. No app architecture, identity data model, onboarding flow, risk rules, SDK integration, or implementation is included.

### Identity verification / KYC / document verification

| Provider | Published free allowance / pricing | Qualification |
|---|---|---|
| Veriff Self-Serve | 15-day Premium trial, no card; includes 50 live verifications and unlimited sandbox tests. Paid Essential starts at $0.80/verification with $49 monthly minimum; Plus $1.39 and Premium $1.89, with higher minimums. | Trial only; not permanent free. Vendor lists 230+ countries and 12,500+ documents. |
| Sumsub | Sandbox is free and does not generate billing; up to 500 applicant profiles per 24 hours in sandbox. Production Basic starts at $1.35/verification with $149 minimum monthly commitment; Compliance $1.85 with $299 minimum. | Paid production, free sandbox only. |
| Persona | 60-day no-card trial; sandbox supports simulated verification. Eligible trial accounts may request up to 50 live production verifications after business review. Essential starts at $250/month on annual contract, includes 500 services, then $1.50/service. | Trial/paid; production access and live-verification eligibility require review. |
| Yoti | Free Identity Verification sandbox with mock documents and simulated outcomes; production keys/account require onboarding. | Sandbox candidate; no public permanent-free production allowance established. |

Sources: Veriff https://www.veriff.com/pricing ; Sumsub https://sumsub.com/pricing/ and sandbox https://docs.sumsub.com/docs/test-in-sandbox ; Persona https://help.withpersona.com/articles/6oZbzp7jb7AWGClF5vpY3K/ and https://help.withpersona.com/articles/6I2kGhfPvSuUjYq4z6tpmB/ ; Yoti https://developers.yoti.com/identity-verification/sandbox and https://developers.yoti.com/identity-verification/production-keys .

### Age verification and age estimation

- Persona advertises both ID-based age verification and selfie-based age estimation. Production pricing is within its paid service model; its free trial is limited and not an unlimited production service.
- Yoti provides age/identity verification sandbox tooling; production eligibility and pricing require commercial onboarding. Do not count sandbox simulations as real age checks.
- ROC age estimation advertises 100 free production API credits, but only eligible US-based businesses can activate them, a credit card is required, and billing automatically begins on the $49/month Starter package after the initial credits unless cancelled. This is not a viable no-card Philippine free-tier option.
- Age estimation is not equivalent to document-backed age verification. Accuracy, bias, legal acceptance, age thresholds, retention, and appeal process must be evaluated separately.

Sources: Persona FAQ https://withpersona.com/persona-faq/ ; Yoti sandbox https://developers.yoti.com/identity-verification/sandbox ; ROC pricing https://roc.ai/age-estimation-api/ .

### Electronic signatures and document signing

| Provider | Published free allowance / pricing | Qualification |
|---|---|---|
| DocuSeal Cloud Basic | $0/user/month; 10 signature-request emails/month, indefinite document retention, multiple signers and audit log. API/embedding is not included in Cloud Basic; production API/embedding requires Pro at $20/user/month plus $0.20 per completed document. | Useful free manual signing candidate; not free embedded/API production. |
| DocuSeal Open Source | Free self-hosted signing software; unlimited requests advertised for the open-source edition. User must provide hosting, storage, email delivery, backups, updates and security operations. | Free license, not free hosted infrastructure. |
| SignWell | Free developer account: 3 documents/month and unlimited API test usage. API production: first 25 documents/month free only with a credit card on file; usage after that starts at $0.85/document. | Not no-card production API; limited free account and paid usage. |
| Dropbox Sign | Free API test mode; paid API Essentials starts at $75/month billed annually and includes 50+ signature requests/month. | Sandbox/testing only; production API is paid. |

Sources: DocuSeal https://www.docuseal.com/pricing and https://www.docuseal.com/on-premises ; SignWell https://www.signwell.com/api-pricing/ ; Dropbox Sign https://sign.dropbox.com/products/dropbox-sign-api .

### Account takeover protection (ATO) and authentication abuse

- Cloudflare Turnstile Free supports up to 20 widgets, 10 hostnames/widget and unlimited challenges/verification requests; its documented purpose is bot/challenge mitigation. It is not a complete account-takeover detection product, identity proof, MFA service, or credential-stuffing guarantee.
- Veriff, Sumsub and Persona include identity/fraud signals within paid verification products, but KYC at account creation does not by itself prevent later credential theft, session hijacking, SIM swap, phishing, or malicious recovery.
- No separately hosted, permanent-free ATO risk engine with a verified commercial 1M-user allowance was identified in this research batch.
- hCaptcha/reCAPTCHA remain D14 candidates pending renewed commercial terms, quotas and no-card validation; do not count them as full ATO products.

Sources: Cloudflare Turnstile plans https://developers.cloudflare.com/turnstile/plans/ ; Veriff https://www.veriff.com/pricing ; Sumsub https://sumsub.com/pricing/ ; Persona https://withpersona.com/persona-faq/ .

### Device and session risk intelligence

| Provider | Published free allowance / pricing | Qualification |
|---|---|---|
| Fingerprint (hosted) | Free plan: 1,000 monthly identification API requests for Web/iOS and 500,000 for Android; identification API rate limit 5 requests/second. Server API requests are free within account limits. | Useful Android-specific trial/candidate, but web/iOS quota is very small; 500K Android calls are not unlimited and must not be confused with 500K users. |
| Fingerprint Pro Plus | Starts at $99/month; includes 20,000 Web/iOS requests and 500,000 Android requests. | Paid. |
| FingerprintJS OSS | MIT-licensed, client-side browser fingerprinting library; lower accuracy, more collisions, no server-side processing or Smart Signals. | Free software, not equivalent to hosted device intelligence or reliable identity proof. |
| Cloudflare Turnstile | Free bot challenge and ephemeral challenge signals; Enterprise offers advanced device fingerprinting/ephemeral IDs. | Complementary anti-bot tool, not a substitute for a device reputation/risk platform. |

Sources: Fingerprint pricing https://fingerprint.com/pricing/ ; billing and quotas https://docs.fingerprint.com/docs/billing ; FingerprintJS comparison https://fingerprint.com/fingerprintjs/ ; Turnstile plans https://developers.cloudflare.com/turnstile/plans/ .

### Privacy, data protection and Philippine eligibility gate

- Government ID images, selfies, face templates/biometrics, age signals, device identifiers and fraud profiles can be highly sensitive personal data. Before production selection, review the Philippine Data Privacy Act, NPC issuances, lawful basis, transparency/consent where required, purpose limitation, retention/deletion, processor contracts, international transfers, access controls, breach response, and data-subject rights.
- Do not collect/store raw ID or biometric material merely because a vendor API supports it. Confirm what the vendor stores, where it stores it, retention/deletion controls, subprocessors, encryption, and whether data is used for model training.
- Check whether a provider can verify Philippine-issued identity documents and support the actual user population, not just a broad global-country marketing statement.
- Age estimation must not be represented as conclusive identity verification. Provide appropriate fallback/manual review and appeal routes where required.
- No provider's legal/compliance certification alone establishes compliance of the customer's use case.

Reference: National Privacy Commission, Philippines https://privacy.gov.ph/ .

### Million-user and fallback verdict

- KYC/IDV, age checks and e-signatures are metered services. A small free trial or sandbox is not a permanent production fallback; cost must be modelled per completed verification/signature and per active user who actually triggers the check.
- Veriff's 15-day trial/50 live checks, Persona's limited trial/production allowance, and Sumsub's sandbox are not permanent-free production plans.
- Yoti has a sandbox but no permanent-free live production quota was established.
- ROC's 100 free production credits are US-business-only, card-required and auto-convert to a paid monthly package; exclude for this project's no-card/Philippines preference.
- DocuSeal's free Cloud Basic is not an API/embedding fallback; self-hosted open-source DocuSeal requires infrastructure and operations. SignWell production API free allowance requires a card. Dropbox Sign API is free only in test mode.
- Fingerprint's Android free quota is 500K requests/month, while Web/iOS receive 1K; this does not qualify as 1M active-user coverage. FingerprintJS OSS is not an equivalent hosted risk service.
- No two qualified permanent-free commercial hosted production fallbacks were established for KYC, age verification, e-signature API, ATO, or device intelligence.
- No real Philippine ID verification, age decision, document signature, account-takeover simulation, device-risk load test, data deletion, vendor failover, or production security assessment has been performed.

Status: SANDBOXES AND LIMITED FREE TIERS DOCUMENTED — PRODUCTION VERIFICATION IS PAID OR RESTRICTED — NO TWO VERIFIED PERMANENT-FREE PRODUCTION FALLBACKS PER CATEGORY — PRIVACY/PHILIPPINE ELIGIBILITY REVIEW REQUIRED.


## D24 — Search/indexing, chess and sports data, news feeds, geolocation, and public datasets

Research date: 2026-12-30. Scope remains provider research and documentation only. A free API key or open dataset is not automatically a free commercial production service. Each source must be reviewed for attribution, redistribution, caching, image rights, rate limits, privacy, uptime, and app-store distribution.

### Search engines and indexing

| Provider | Free offer / access | Production and commercial qualification | Fallback assessment |
|---|---|---|---|
| Algolia | Free plan advertises 10,000 search requests/month, 50,000 records, 5,000 recommendation requests and 5,000 crawls; no card required. | Hosted managed search, but quotas are far below a high-traffic 1M-user product unless usage is tightly bounded or paid capacity is approved. Confirm current plan and overage behavior before enabling billing. | Candidate hosted provider; not a 1M-user free capacity guarantee. |
| Typesense | Open-source search engine can be self-hosted without a software license fee. | Compute, storage, backups, operations, and high availability are not free. Managed Typesense Cloud is a separate paid service. | Technically independent fallback only if infrastructure is funded and operated; not a free hosted fallback. |
| Meilisearch | Open-source search engine can be self-hosted without a software license fee. | Infrastructure, monitoring, backups, replicas and operations remain costs; hosted cloud is separately priced. | Alternative engine, not a free managed production fallback. |

Algolia free plan source: https://www.algolia.com/pricing/

### Chess game, player, and tournament data

| Provider | Free access | Commercial / operational conditions | Fallback assessment |
|---|---|---|---|
| Lichess API | Public API and open documentation; access to player, game, tournament, puzzle and evaluation data. | Respect API guidance: one request at a time; after HTTP 429 wait a full minute. Limits are dynamic and not a guaranteed quota/SLA. Lichess API specification is AGPL-3.0-or-later; review code/license implications separately from API data use. | Strong free public-data candidate, but not a guaranteed high-volume production feed or SLA. |
| Chess.com PubAPI | Read-only public JSON-LD data for public player, game, club and tournament information. | Chess.com states public API use may be commercial, subject to anti-abuse and IP rules; clearly state the app is not affiliated. Do not copy Chess.com product UI, branding, or protected assets. No numeric public quota or SLA established in this research. | Useful independent source for public chess data; operational limits and permission for specific data uses need confirmation. |

Sources: https://lichess-org.github.io/api/ ; https://lichess.org/page/api-tips ; https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it

### Sports and tournament data beyond chess

| Provider | Free access | Production / app-store conditions | Fallback assessment |
|---|---|---|---|
| football-data.org | Free Forever plan: 12 competitions, delayed scores/schedules, fixtures and tables; 10 calls/minute. | Live scores and deeper data are paid. Free tier is a constrained data source; coverage and data fields are limited. | Viable limited free candidate for supported football competitions, not live-score production coverage. |
| TheSportsDB | Free API for development and testing. | Terms state app-store publication using the API requires Premium or Business subscription. Third-party image/logo rights remain separate. | Not a free production fallback for a published mobile app. |
| Sportradar | 30-day free trials; trial keys typically default to 1 QPS and 1,000 requests per rolling 30 days. | B2B commercial service; production access and limits require a contract. | Trial/sandbox only; not a permanent-free fallback. |

Sources: https://www.football-data.org/pricing ; https://docs.football-data.org/general/v4/policies.html ; https://www.thesportsdb.com/docs_terms_of_use.php ; https://sportradar.com/media-tech/data-content/sports-data-api/ ; https://developer.sportradar.com/getting-started/docs/bp-rate-limits-and-quotas

### News, headlines, and content feeds

| Provider | Free access | Production / commercial conditions | Fallback assessment |
|---|---|---|---|
| GDELT Project | Open news/event datasets and free cloud-based analysis/query services. | Open data does not guarantee a managed application SLA, fixed request quota, or rights to republish every underlying article/image. Preserve source links and respect publisher copyright. Validate query endpoint limits before production. | Strong open-data research/feed candidate; not a turnkey licensed news-content provider. |
| NewsAPI | Developer plan is $0, 100 requests/day, 24-hour article delay, and search limited to articles up to one month old. | Explicitly development/testing only; cannot be used in staging or production, including internal production use. Business starts at $449/month on the current pricing page. | Not eligible for production free tier. |
| Publisher RSS / official feeds | Many publishers provide public RSS feeds without API keys. | Each publisher's terms, copyright, attribution, caching, excerpt, image, and commercial reuse permissions differ. RSS availability does not grant a republication license. | Potential source-diverse fallback only after per-publisher rights review; not a uniform provider or SLA. |

Sources: https://gdeltproject.org/data.html ; https://newsapi.org/pricing

### Geolocation, geocoding, and regional data

| Provider | Free access | Production / commercial conditions | Fallback assessment |
|---|---|---|---|
| GeoNames | Geographic database and web services under a Creative Commons attribution license; free services support prototyping and small applications. | Provider recommends commercial services for professional/mission-critical use, with higher availability and SLA. Verify current service quotas and attribution before relying on it. | Useful open-data/geocoding candidate; free service not established as mission-critical. |
| OpenStreetMap Nominatim public service | Public geocoding endpoint available without a paid key. | Absolute maximum 1 request/second; identify app with User-Agent/Referer, attribute OSM, cache results, avoid autocomplete/bulk/systematic use, and be able to switch providers. ODbL obligations apply. | Low-volume user-triggered lookup only; not a scalable primary geocoder for a large app. |
| ip-api.com | Free endpoint requires no key and allows 45 requests/minute per IP. | Free tier is HTTP-only and non-commercial; commercial use and HTTPS require Pro (from €13.3/month on the current page). | Exclude from commercial production. |
| IPstack | Free tier: 100 requests/month, no card; location module and SSL included. | Commercial use is not included in free tier. Paid Basic starts at $12.99/month for 50,000 requests. | Development-only / very limited test fallback, not commercial production. |

Sources: https://www.geonames.org/services.html ; https://operations.osmfoundation.org/policies/nominatim/ ; https://ip-api.com/ ; https://ipstack.com/pricing/

### Philippine public datasets and official statistics

| Source | Access / license | Appropriate use and caveats |
|---|---|---|
| Open Data Philippines (data.gov.ph) | Portal terms say datasets are free and unrestricted unless a dataset specifies another license; credit the publishing government agency. | Dataset-specific metadata/license controls. The portal does not guarantee third-party agency dataset quality, freshness, or uptime. |
| Philippine Statistics Authority (PSA) OpenSTAT | Official statistical tables, indicators, classifications and time series; PSA describes the data as freely accessible and reusable. PSA website material is under CC-BY, requiring attribution and indication of changes. | Good for regional/statistical context and public-interest dashboards; not a substitute for real-time commercial geocoding or licensed user data. |
| PSA Data Archive (PSADA) | Public-use microdata and survey documentation are accessible through the PSA archive. | Review dataset-specific access, privacy, disclosure-control, and license conditions before importing or exposing records. |

Sources: https://www.data.gov.ph/index/terms-of-use ; https://openstat.psa.gov.ph/API-Documentation ; https://psa.gov.ph/terms-of-use ; https://psa.gov.ph/content/psa-philippines-ranks-3rd-asean-15th-globally-open-data

### D24 capacity, redundancy, and release assessment

- Search/indexing: Algolia has a genuine no-card hosted free allowance, but it is only 10K searches/month and 50K records. Typesense and Meilisearch are software alternatives, not free hosted fallbacks; infrastructure and operations still cost money.
- Chess data: Lichess and Chess.com provide independent public-data routes. Neither has a documented numeric capacity/SLA in the sources reviewed that proves safe operation at 1M registered users or peak concurrency. Respect each service's usage and IP rules; cache server-side and design a provider switch.
- Other sports: football-data.org's free tier is delayed and limited to 12 competitions. TheSportsDB requires paid subscription for app-store publication. Sportradar is a 30-day trial, not permanent free.
- News: GDELT is the strongest open-data candidate, but it is not a blanket content republication license. NewsAPI's free Developer plan is prohibited in staging and production. Publisher RSS feeds require source-by-source rights review.
- Geolocation: GeoNames and Nominatim are limited-use/open-data candidates with attribution and usage constraints. ip-api and IPstack free tiers are non-commercial and must not be used for a commercial CheckmaîtréX deployment.
- Philippine datasets: data.gov.ph and PSA provide valuable official public data, but the license and metadata of each dataset must be checked individually; do not assume all portal-linked data share one license.
- Fallbacks are not interchangeable: an alternate API may have different data coverage, latency, freshness, identifiers, attribution, and licensing. Provider failover must not silently substitute a dataset with incompatible rights or semantics.
- No 1M-user load test, quota burn test, sustained concurrency test, failover test, content-rights review, geocoding accuracy test, or provider SLA validation was performed in this documentation phase.

**D24 status: PROVIDER OPTIONS DOCUMENTED — SEVERAL PERMANENT-FREE OR OPEN-DATA SOURCES IDENTIFIED — IMPORTANT FREE-TIER AND LICENSE RESTRICTIONS RECORDED — TWO QUALIFIED PERMANENT-FREE PRODUCTION FALLBACKS NOT PROVEN FOR EVERY CATEGORY — 1M-USER CAPACITY NOT PROVEN.**


## D25 — Video/media delivery, database and vector stores, moderation, and contact-data validation

Research date: 2026-12-30. Provider research only. No service was connected, provisioned, or activated. Free allowances are not evidence of 1M-user readiness; capacity depends on workload, request patterns, data size, concurrent users, retention, and regional performance.

### Video hosting, encoding, and streaming

| Provider | Free allowance / pricing | Production qualification | Fallback assessment |
|---|---|---|---|
| Mux | Free plan: no credit card; 100,000 monthly delivery minutes, 100,000 Mux Robots units, up to 10 stored videos, on-demand only. | Free plan is constrained by asset count and on-demand-only capability. Live video and larger storage require usage-based paid plan. First 100K delivery minutes are free in pay-as-you-go too, but storage/delivery are metered. | Strong no-card trial-to-production candidate for a small on-demand library, not an unlimited free streaming backend. |
| Cloudflare Stream | No permanent free tier established. Current pricing: $5/month per 1,000 minutes stored; delivery $1 per 1,000 minutes. Ingress and encoding free. | Predictable usage-based service; delivery costs scale with watch time. Live and on-demand delivery are billed. | Commercial alternative, but paid; not a free fallback. |
| YouTube Data/Embed platform | Public video embeds and YouTube API have separate policies and quotas; API quota is not equivalent to a licensed white-label video hosting service. | Embedded playback remains under YouTube terms, branding/player rules, content moderation, ads/availability, and creator rights. Do not assume a free API quota means unrestricted in-app hosting or downloading. | Possible external embed option only where content and UX requirements permit; not an equivalent Mux/Stream replacement. |

Sources: https://www.mux.com/pricing ; https://www.mux.com/docs/pricing/overview ; https://developers.cloudflare.com/stream/pricing/

### General-purpose database providers

| Provider | Free allowance / limits | Production qualification | Fallback assessment |
|---|---|---|---|
| MongoDB Atlas Free | Free forever; 512 MB storage; shared RAM/CPU. Current docs cap free cluster throughput at 100 operations/second, data transfer at 10 GB in and 10 GB out per rolling seven days, and storage at 0.5 GB. | Explicitly limited shared free cluster; throttles when limits are exceeded. No production SLA or 1M-user capacity proof. | Useful development/secondary read-only experiment, not a qualified primary production database. |
| Supabase Free | Free plan is limited and projects can be paused after inactivity; quotas and limits are subject to the current plan. | A production system needs deliberate compute, backup, recovery, connection, and availability planning; do not count a free project as a disaster-recovery guarantee. | Potential development/low-volume candidate; paid capacity may be required for reliable production. |
| Neon Free | Free serverless Postgres plan with constrained compute/storage and scale-to-zero behavior. | Verify current compute-hour, storage, branch, and egress limits before use; scale-to-zero can add cold-start latency. No 1M-user SLA on the free tier. | Useful Postgres-compatible development/low-volume option, not an established production failover target. |

Sources: https://www.mongodb.com/pricing ; https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/ ; https://supabase.com/pricing ; https://neon.com/pricing

### Vector databases and semantic retrieval

| Provider | Free allowance / license | Production qualification | Fallback assessment |
|---|---|---|---|
| Pinecone Starter | Free hosted plan: up to 2 GB storage, 2M write units/month, 1M read units/month, and 1 GB/month egress; AWS us-east-1 only. Usage beyond included limits is blocked until reset or upgrade. | Free Starter is suitable for experiments and small workloads, not an unrestricted production guarantee. Standard starts at $50/month minimum; Enterprise at $500/month minimum and offers 99.95% SLA with annual commitment. | Hosted free candidate, but region and quota limits make it unsuitable as the only 1M-user retrieval layer. |
| Weaviate Free | Free forever, no card; 1 database, 100,000 objects, 1 GB memory, 10 GB disk; embeddings 2,000 requests/day and Query Agent 1,000/month. | Flex begins at $45/month; Premium is dedicated/shared paid. Free is a limited managed database, not an SLA-backed large-scale production tier. | Hosted free candidate for small corpus; not a high-volume permanent production fallback. |
| Milvus | Apache 2.0 open-source vector database; software license permits commercial use. | Self-hosting requires paid compute/storage, backups, monitoring, upgrades, and operations. Managed Zilliz Cloud is a separate service with its own pricing. | Strong technical engine alternative, but not a free hosted service. |
| pgvector | Open-source Postgres extension; no separate license fee. | Infrastructure and operational cost are inherited from the underlying PostgreSQL provider. Capacity depends on index size, memory, query pattern, and database plan. | Avoids a separate vector vendor; not an independent database failure domain if hosted in the same Postgres cluster. |

Sources: https://www.pinecone.io/pricing/ ; https://www.pinecone.io/pinecone-answers/ ; https://weaviate.io/pricing ; https://milvus.io/solutions/open-source-vector-database ; https://github.com/pgvector/pgvector

### Content moderation and safety classification

| Provider | Free allowance | Production qualification | Fallback assessment |
|---|---|---|---|
| OpenAI Moderation API | Official moderation endpoint is described as free to use; current omni-moderation-latest accepts text and images up to 20 MB. | Not a complete trust-and-safety program: it does not classify audio, does not replace human review, policy enforcement, abuse reporting, or child-safety workflows. Do not submit known or suspected CSAM to the general moderation endpoint. API availability and throughput limits must be verified before relying on it. | Strong no-charge hosted moderation candidate, but single-provider dependency and category limitations remain. |
| Stream Moderation | Pricing page advertises $100 free credits each month; text, images, video, and audio support; paid usage rates thereafter. | Credit allowance is a subsidy, not proof of unlimited permanent-free usage. At published rates, 1M text checks alone would cost $2,000 before credits; image/video/audio checks add costs. | Useful multimodal alternative, but free-credit status is not a durable free-tier guarantee. |
| Perspective API | Historically offered free text toxicity scoring. | Availability, access, and support status must be checked before new dependency; do not assume ongoing service or an SLA. | Not qualified until current access and lifecycle are confirmed. |
| Self-hosted moderation models / rules | Open-source models and deterministic keyword/rule engines may have no software license fee. | Compute, model hosting, tuning, multilingual coverage, adversarial testing, human review, and ongoing safety operations are not free. A keyword list alone is not an adequate moderation system. | Possible independent fallback after evaluation; not a turnkey hosted provider. |

Sources: https://developers.openai.com/api/docs/guides/moderation ; https://getstream.io/moderation/pricing/

### Email and phone data validation

| Provider | Free allowance | Commercial / production qualification | Fallback assessment |
|---|---|---|---|
| Abstract API | Pricing page advertises 100 email validation requests at signup without a card; phone validation free tier includes 100 requests and 3 requests/second. | Free quotas are tiny relative to account registration or recurring validation at scale. Commercial-license terms and exact feature coverage must be checked for the chosen plan; do not infer a production license from a test quota. | Development and integration-test candidate, not production-scale free validation. |
| ZeroBounce | Pricing comparison on Abstract's page lists 100 free email credits/month. | Verify directly with ZeroBounce current official pricing and terms before adoption; free credits are not equivalent to a permanent high-volume free plan. | Candidate only; direct vendor confirmation required. |
| Bouncer | Pricing comparison lists 100 one-time credits. | One-time credits are a test allowance, not a monthly production tier. | Testing-only candidate. |
| Carrier/operator lookup | Mobile network operator portability and number allocation can make prefix-only carrier inference inaccurate. | Avoid treating number validation or carrier lookup as proof of identity, ownership, or deliverability. OTP/SMS delivery is a separate paid telecom service. | No free validation provider can replace OTP delivery or verified ownership. |

Source: https://www.abstractapi.com/pricing

### D25 capacity, redundancy, and release assessment

- Video: Mux has a no-card free tier, but the 10-video cap and on-demand-only scope constrain it. Cloudflare Stream is usage-priced, not a permanent free alternative. YouTube embedding has distinct platform and content rules and is not equivalent to managed private media hosting.
- Database: MongoDB Atlas Free is explicitly constrained to 0.5 GB and 100 operations/second, with transfer throttling. It cannot be treated as a 1M-user primary database or hot standby. Supabase/Neon free tiers also require workload and availability qualification.
- Vector search: Pinecone and Weaviate offer hosted free allowances, but strict quotas and limited service commitments. Milvus and pgvector are software-license-free, not infrastructure-free.
- Moderation: OpenAI's moderation endpoint is currently described as free, but it does not support audio and is not a full moderation operations system. Stream's monthly credits are finite relative to published per-unit rates. A second independent permanent-free hosted provider is not established.
- Email/phone validation: available free allowances are only tens or hundreds of requests, not enough for a large production registration base. Phone validation is not identity verification or OTP delivery.
- Do not count one provider's separate products as independent fallbacks if they share the same account, billing, region, infrastructure, or failure domain.
- No provider accounts were created, API keys obtained, service integrations performed, billing enabled, or external requests load-tested.
- No 1M-user capacity, peak concurrency, media egress, DB failover, restore, moderation false-positive/negative, multilingual moderation, or provider-switch test was performed.

**D25 status: FREE AND OPEN-SOURCE OPTIONS DOCUMENTED — FREE QUOTAS AND COMMERCIAL LIMITATIONS RECORDED — NO 1M-USER CAPACITY PROVEN — TWO QUALIFIED PERMANENT-FREE HOSTED PRODUCTION FALLBACKS NOT ESTABLISHED FOR THESE CATEGORIES.**


## D26 — Hosted AI inference, speech APIs, and embedding services

Research date: 2026-12-30. Providers-only research. Free quotas are account-level shared limits, not per-end-user entitlements. They can change by model, region, account age, and provider policy. A signup credit or trial is not a permanent-free production fallback.

### Hosted LLM and general AI inference

| Provider | Free access / allowance | Commercial and production qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare Workers AI | Workers Free includes 10,000 Neurons/day across AI inference; daily reset at 00:00 UTC. More usage requires Workers Paid and is billed at $0.011 per 1,000 Neurons above the free allocation. | Generally Available, with model-specific rate limits and some models requiring paid billing. Exceeding the free allowance on Workers Free causes requests to fail rather than transparently continue. | Strong no-card hosted free candidate for bounded workloads; quota is not enough to claim 1M-user capacity. |
| GroqCloud | Free tier has per-model RPM/RPD/TPM/TPD and audio limits. Exact limits vary by model and organization and must be read from the live account Limits page. | Developer tier raises limits but requires a valid payment method and usage billing. Free tier is subject to throttling and capacity restrictions; do not treat model availability as an SLA. | Useful free inference fallback for low-volume tasks; cannot promise continuous capacity at large scale. |
| Hugging Face Inference Providers | Current pricing documentation says Free users receive no monthly inference credits; users must purchase credits or upgrade to PRO. | Routed requests are pay-as-you-go after credits; custom provider keys bill directly to the underlying provider. | Not a free hosted fallback under current pricing documentation. |
| Model self-hosting (open weights) | Some models have permissive commercial licenses and no per-token API fee. | GPU/CPU compute, storage, power, monitoring, scaling, and operations are still paid costs. Model licenses vary; research/non-commercial models must not be deployed commercially without permission. | Potential technical independence only with funded infrastructure; not zero-cost hosted inference. |

Sources: https://developers.cloudflare.com/workers-ai/platform/pricing/ ; https://developers.cloudflare.com/workers-ai/platform/limits/ ; https://console.groq.com/docs/rate-limits ; https://console.groq.com/docs/billing-faqs ; https://huggingface.co/docs/inference-providers/pricing

### Speech-to-text (STT), text-to-speech (TTS), and voice APIs

| Provider | Free allowance / entry offer | Commercial and production qualification | Fallback assessment |
|---|---|---|---|
| Azure AI Speech | F0: 5 audio hours/month for real-time speech-to-text (shared Standard/Custom; batch excluded); 0.5 million neural TTS characters/month; 5 audio hours/month speech translation. | Quotas and concurrency are capped by F0; verify region/model availability and current account eligibility. Not a 1M-user voice-service commitment. | Genuine recurring free allowance; useful constrained fallback if regional and commercial terms are satisfied. |
| Google Cloud Text-to-Speech | First 1M WaveNet characters/month and 4M Standard characters/month are free; other voice families may have different/no free allowance. | Cloud billing account and quota policies apply. New-customer credits are temporary and must not be counted as recurring free allowance. | Recurring quota for specified voice types; no equivalent free STT allowance established by this source. |
| Amazon Polly | Standard voices: 5M characters/month; Neural: 1M/month for first 12 months; Long-Form: 500K and Generative: 100K for first 12 months. | AWS free-tier eligibility and account age matter; paid per-character rates apply after allowance. Do not assume every voice family remains free indefinitely. | Standard TTS allowance is a useful candidate; other voice tiers are time-limited. |
| Deepgram | Pay-as-you-go signup includes $200 credit, no card and no stated expiration; credit covers approximately 43,000 minutes of Nova-3 transcription at listed promo pricing. | It is a finite credit balance, not a monthly free quota. After depletion, usage is billed. Published streaming concurrency is capped (up to 150 on pay-as-you-go); no enterprise SLA is included in the free credit offer. | Excellent no-card evaluation credit; not a permanent-free production fallback. |
| Cartesia | Free plan lists 20,000 monthly credits across STT/TTS; concurrency is limited. | Free plan is for testing; commercial license starts on a paid plan. | Exclude from commercial production on free plan. |
| 60db | Free plan: 3,000 credits/month, no card. | Explicitly testing/personal use only; generated audio cannot be monetized or used commercially. | Exclude from commercial production on free plan. |

Sources: https://azure.microsoft.com/en-us/pricing/details/speech/ ; https://cloud.google.com/text-to-speech/pricing ; https://aws.amazon.com/polly/pricing/ ; https://deepgram.com/pricing ; https://www.cartesia.ai/learn/free-text-to-speech-api ; https://60db.ai/pricing

### Text and multimodal embedding APIs

| Provider | Free access / limits | License and production qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare Workers AI embeddings | Workers Free daily allowance is shared across Workers AI; text-embedding task type has documented request-rate limits. | Daily neuron quota is shared with all other Workers AI workloads. Model-specific throughput and commercial license should be checked. | Hosted no-card candidate, but not an independent unlimited embeddings service. |
| Jina AI Embeddings API | Free API keys: 100 requests/minute and 100K tokens/minute, subject to HTTP 429 and backoff. | Important model distinction: jina-embeddings-v4 uses Qwen Research License and is explicitly not suitable for production/commercial use. Commercial use through hosted API is covered for the commercially licensed model families under service terms; v5 commercial licensing differs from self-hosted model weights. | Free API quota exists, but do not use the free v4 model commercially. Confirm exact model and hosted-service license before production. |
| Hugging Face Inference Providers | Current Free-user credit allowance is $0; inference requires purchased credits or a paid plan. | Hosted inference becomes pay-as-you-go; model license still applies to self-hosted weights. | Not a free hosted fallback. |
| pgvector / local embedding model | Software/model options may have no license fee when the chosen model is commercially permissive. | Compute and database costs remain. Model weights and tokenizer licenses must be reviewed independently; some popular embedding models have non-commercial terms. | Infrastructure-dependent alternative, not free managed API capacity. |

Sources: https://developers.cloudflare.com/workers-ai/platform/pricing/ ; https://developers.cloudflare.com/workers-ai/platform/limits/ ; https://jina.ai/embeddings ; https://huggingface.co/docs/inference-providers/pricing ; https://github.com/pgvector/pgvector

### D26 capacity, redundancy, and release assessment

- Hosted LLM inference: Cloudflare Workers AI has a recurring 10K-Neuron daily free allocation; Groq has model-specific free limits. Both can be used as low-volume or degraded-mode candidates, but their quotas are shared at account/organization level and neither proves 1M-user capacity or guaranteed availability. Keep provider routing, timeouts, retries, and per-provider budgets separate.
- Do not treat Hugging Face Inference Providers as free for Free accounts under its current pricing page: the current documentation lists no Free-user monthly credits.
- STT/TTS: Azure Speech and Google Cloud TTS have recurring monthly allowances for specified features. AWS Polly includes time-limited allowances for some voice families. Deepgram's $200 is a finite no-card credit, not a permanent-free tier. Cartesia and 60db free plans have non-commercial restrictions.
- Embeddings: Cloudflare and Jina have free API access under limits, but Jina model licensing must be checked by exact model. Specifically, do not use Jina Embeddings v4 commercially; its research license is non-commercial and the provider says it is not suitable for production.
- Free quotas are not additive across end users; they are shared by the service account or organization. A multi-key strategy must comply with provider terms and must not be used to evade rate limits, account limits, or billing.
- A fallback is only qualified if it supports the same modality, language, structured output needs, context size, latency envelope, privacy requirements, and commercial license. A different LLM can change outputs; never silently fail over on high-impact decisions without validation.
- No 1M-user request-volume model, prompt/token cost forecast, concurrency benchmark, regional latency test from the Philippines, STT accent/language benchmark, TTS quality evaluation, model-license legal review, data-retention review, or failover test was performed.
- No API keys or provider accounts were created, and no paid billing or AI service was activated.

**D26 status: HOSTED AI AND VOICE PROVIDERS DOCUMENTED — PERMANENT-FREE QUOTAS DISTINGUISHED FROM TRIAL CREDITS — MODEL LICENSE AND COMMERCIAL-USE RESTRICTIONS RECORDED — 1M-USER CAPACITY AND TWO QUALIFIED PRODUCTION FALLBACKS PER SUBCATEGORY NOT PROVEN.**


## D27 — Transactional email, push messaging, and object storage refresh

Research date: 2026-12-30. This addendum refreshes selected communications and object-storage providers using current vendor pricing/limits. Providers-only research; no accounts, credentials, integrations, or billing changes.

### Transactional email and SMTP delivery

| Provider | Free allowance | Commercial / operational qualification | Fallback assessment |
|---|---|---|---|
| Resend | $0 plan: 3,000 emails/month, 100/day, 3 domains, 3 inboxes, 30-day data retention. | Vendor pricing lists a Free plan; paid Pro starts at $20/month for 50K/month and removes daily limit. Free quota is too low for large user lifecycle, password reset, or notification volume. Confirm domain verification and acceptable-use approval before launch. | No-cost hosted candidate for low-volume transactional production, subject to account approval and quota. |
| Brevo | Free forever, no card, no time limit; 300 email sends/day and up to 100,000 stored contacts. Includes transactional email and SMS as paid/add-on usage. | Daily sends do not roll over. The 100K contact allowance is storage, not a 100K-email/day entitlement. At 300/day, 1M-user lifecycle mail is not covered. | Strong second hosted candidate for low-volume email; not a high-volume free fallback. |
| Mailjet | Free: 6,000 emails/month, 200/day, 1,000 contacts; API, SMTP relay and webhooks; no card at signup. | At 1,000 stored contacts, account may be put on sending hold if contact limit exceeded. Daily excess is queued temporarily (up to 3 days), while monthly quota remains hard limit. | Candidate for limited campaigns and test traffic; constrained transactional fallback. |
| SMTP2GO | Free plan: 1,000 emails/month, 200/day, no time limit. | Vendor describes free plan as suitable for trials and low volume; after monthly quota sending stops. Verified sender required; unverified sender is further limited to 25/hour. | Low-volume backup only; not production-scale capacity. |
| Amazon SES | Current AWS free tier: up to 3,000 message charges/month for the first 12 months for eligible accounts; standard outbound rate $0.10/1,000 emails. | This is time-limited, not permanent-free. Data, attachments, inbound processing and add-ons may be billed. SES production access/sandbox exit and AWS billing setup are separate controls. | Low-cost paid fallback after free period, not a permanent-free option. |

Sources: https://resend.com/pricing ; https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans ; https://www.mailjet.com/pricing/ ; https://documentation.mailjet.com/hc/en-us/articles/19154256993051-Understanding-Mailjet-Free-Plan-Limits ; https://support.smtp2go.com/hc/en-gb/articles/223087947-Free-Plan ; https://aws.amazon.com/ses/pricing/

### Push notifications and in-app messaging

| Provider | Free allowance | Commercial / operational qualification | Fallback assessment |
|---|---|---|---|
| Firebase Cloud Messaging (FCM) | Firebase identifies Cloud Messaging as a no-cost product, usable in production apps, including apps with several million users. | No per-message fee does not mean unlimited throughput or guaranteed delivery. Respect FCM project quotas, downstream message rate limits, device token lifecycle, Android background restrictions, and platform delivery behavior. | Primary no-cost push transport candidate; strong fit for Android, but not a delivery SLA or guaranteed instant delivery. |
| OneSignal | Free: unlimited mobile push sends for up to 1,000 monthly active users; email 10,000/month; web push up to 10,000 subscribers per send. | Mobile MAU beyond 1,000 requires Growth at $0.012/MAU, with $19 platform minimum. The free tier does not cover 1M mobile MAU. | Useful low-MAU managed push/engagement alternative; paid above the free MAU cap. |
| AWS SNS | No upfront fee; pay per published message, delivery and API calls. Eligible AWS free-tier credits/allowances are time-limited/account-dependent. | Not a permanent-free, unlimited push service. SMS has separate destination-specific pricing and carrier constraints. | Paid/usage-based alternative, not a free equivalent of FCM. |

Sources: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans ; https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas ; https://onesignal.com/pricing ; https://docs.aws.amazon.com/sns/latest/dg/welcome.html

### Object storage refresh: R2 and Storj

| Provider | Free allowance / offer | Commercial / operational qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare R2 Standard | 10 GB-month storage, 1M Class A operations/month, 10M Class B operations/month; Internet egress free. | Beyond free usage, storage and operations are billed. Infrequent Access has separate retrieval charges and is not covered by the Standard free tier. R2 free allowance is not a full backup/restore SLA. Confirm account payment-method requirements before enablement. | Strong low-egress object-storage candidate; free allowance is limited and not sufficient for large media/backup footprints. |
| Storj Object Storage | $0 trial for 30 days, no credit card. | After trial, Standard is $7/TB storage plus $7/TB egress with $5/month minimum. Trial is temporary, not a permanent free tier. | Trial/testing candidate only; paid after 30 days. |
| Backblaze B2 | Pricing is usage-based; free storage/egress allowances and current conditions must be checked against the current official pricing page at onboarding. | Do not treat historic free allowances or partner egress arrangements as guaranteed permanent-free production backup. | Candidate for low-cost paid backup; permanent-free production qualification not established in this refresh. |

Sources: https://developers.cloudflare.com/r2/pricing/ ; https://www.storj.io/pricing/ ; https://www.backblaze.com/cloud-storage/pricing

### D27 capacity, redundancy, and release assessment

- Email: Resend, Brevo, Mailjet, and SMTP2GO have recurring free allowances, but daily/monthly limits are far below what 1M registered users could require. At 1M users, even a single password reset or verification email per user would exceed all free quotas. Email providers should be treated as low-volume bootstrap options, not a free 1M-user delivery solution.
- A provider switch requires verified sender domains, SPF, DKIM, DMARC, bounce/complaint handling, suppression-list synchronization, template compatibility, and deliverability warm-up. Two API keys alone do not create a production-ready fallback.
- Push: FCM is the strongest no-cost push transport in this review; Firebase classifies FCM as no-cost even for production apps with several million users. This still does not guarantee push delivery or eliminate throughput/abuse quotas. OneSignal's free mobile push tier is explicitly capped at 1,000 MAU.
- Storage: R2's free Standard tier includes 10 GB-month, 1M Class A and 10M Class B operations with no egress fee. Large user uploads, media delivery, and retained backups will exceed this allowance. Storj is a 30-day trial and then has a $5 monthly minimum.
- Never use the same storage account, credentials, or failure domain as both primary storage and its only backup. A backup is not proven until independent restore tests, retention checks, object-integrity verification, and access-control tests succeed.
- No email deliverability test, domain authentication test, bounce/complaint simulation, FCM load test, push delivery measurement, R2 payment eligibility check, storage egress benchmark, backup restore, or 1M-user workload test was performed.
- No API keys were created, paid billing enabled, provider accounts activated, or staging/production resources modified.

**D27 status: COMMUNICATIONS AND STORAGE FREE TIERS REFRESHED — FCM IDENTIFIED AS A NO-COST PUSH TRANSPORT WITH QUOTA/DELIVERY CAVEATS — EMAIL FREE QUOTAS NOT SUFFICIENT FOR 1M USERS — STORAGE FREE ALLOWANCES LIMITED — TWO QUALIFIED PERMANENT-FREE PRODUCTION FALLBACKS NOT PROVEN FOR EMAIL OR OBJECT STORAGE.**


## D28 — Uptime monitoring, observability, error tracking, and deployment platforms

Research date: 2026-12-30. Provider-only research. Current public vendor pricing was reviewed; no provider account, integration, credentials, billing, or deployment was changed. Free-for-personal plans are not automatically eligible for a commercial app.

### Uptime monitoring and external health checks

| Provider | Free allowance | Commercial / production qualification | Fallback assessment |
|---|---|---|---|
| UptimeRobot | Free $0 plan; no credit card; 50 monitors, 5-minute intervals, HTTP/port/ping/keyword/API/UDP/DNS/SSL/domain-expiry checks, basic status pages; commercial projects allowed. | Free tier has no login seats, no notification seats and only 5 integrations. A 5-minute check interval is not sufficient for rapid incident detection. | Strong permanent-free commercial candidate for basic independent uptime checks. |
| Better Stack | Free observability for personal projects: 10 monitors, 10 heartbeats, 1 status page; 3-minute checks, no card. | Pricing page labels observability free for personal use. Do not assume commercial production eligibility without written confirmation. Incident/on-call SMS and advanced uptime features are paid. | Useful personal/testing candidate; not yet qualified as commercial production fallback. |
| HetrixTools | Free plan includes a limited number of uptime monitors and monitoring frequency; current plan terms and commercial use need confirmation. | This research did not verify a complete current primary-source quota/terms record adequate for a production qualification. | Unqualified candidate pending direct terms/limits verification. |

Sources: https://uptimerobot.com/pricing/ ; https://betterstack.com/pricing ; https://betterstack.com/docs/uptime/monitoring-start/ ; https://hetrixtools.com/

### Error monitoring and application observability

| Provider | Free allowance | Commercial / production qualification | Fallback assessment |
|---|---|---|---|
| Sentry Developer | Free plan, one user; 5,000 errors, 5M spans, 50 session replays, 5 GB logs, 1 GB attachments; unlimited projects. | 14-day trial automatically moves to Developer unless upgraded. Developer has no extra usage beyond included volume and lacks third-party integrations; not a team operations plan. | Permanent-free individual developer option; strict quotas and single-user limit. |
| Better Stack Observability | Free for personal use: 100,000 exceptions/month, 5,000 session replays, 3 GB logs retained 3 days, 3 GB traces retained 3 days, 30 GB metrics and 3 GB web events retained 3 days. | Personal-use wording is a commercial eligibility restriction unless provider confirms otherwise. | High free quota for personal testing; not qualified for commercial CheckmaîtréX production. |
| Datadog Error Tracking | Public pricing lists 50K errors at $25/month (annual) or $36 on demand; free trial is offered. | No permanent-free error-tracking allowance established in the current public pricing result. | Paid/trial only for this use; not a free fallback. |
| OpenTelemetry | Open-source instrumentation and standard; no license fee for SDKs/collector. | A telemetry standard is not a hosted storage, alerting or incident-response service. Backend collector, retention, dashboards and operations need infrastructure. | Vendor-neutral portability layer, not a hosted provider or independent operational fallback. |

Sources: https://sentry.io/pricing/ ; https://betterstack.com/pricing ; https://www.datadoghq.com/pricing/ ; https://opentelemetry.io/

### Deployment and edge application hosting

| Provider | Free allowance | Commercial / production qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare Workers Free | 100,000 requests/day across all Worker scripts, 10 ms CPU/request, up to 100 Worker scripts; 100K KV reads/day, 1K KV writes/deletes/lists/day, 1 GB KV storage. | Workers Free requests are shared at account level. Paid Workers starts at $5/month and includes 10M requests/month. Free daily quota is not a 1M-user capacity guarantee. | Strong no-card developer/low-volume deployment candidate; enforce quotas and degrade safely. |
| Vercel Hobby | $0/month, automatic CI/CD, CDN, WAF, DDoS mitigation, traffic/performance insights and deployments. | Hobby is for personal/non-commercial use under Vercel's fair-use and plan terms; commercial production should use an eligible paid plan. | Exclude as a free commercial production host; useful personal preview only. |
| GitHub Pages | Static site hosting for public repositories, with published usage limits and no server-side runtime. | Not a backend/API host. Terms restrict use as free hosting for online business/e-commerce/SaaS and prohibit certain high-bandwidth/abusive use. | Static documentation/demo hosting only; not a backend production fallback. |
| Render | Free web services may spin down after inactivity and have monthly free instance-hour limits; free databases are temporary and not backed up for production. | Free services are for exploration/hobby use, not production workloads; verify current account-specific quota before use. | Not qualified as a reliable commercial production backend fallback. |

Sources: https://www.cloudflare.com/plans/developer-platform-pricing/ ; https://vercel.com/pricing ; https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages ; https://render.com/docs/free

### D28 capacity, redundancy, and release assessment

- Uptime checks: UptimeRobot currently has a no-card free plan with 50 monitors and commercial-project eligibility. Its 5-minute interval and lack of login/notify seats limit incident operations. Better Stack offers a richer personal free plan, but commercial use is not established by its pricing page; do not count it as an approved commercial fallback.
- Error monitoring: Sentry Developer has a permanent-free individual tier, but only one user and limited included volume. Better Stack's free observability is explicitly for personal projects. Neither supports a claim of production team operations at 1M users. Datadog is paid for error tracking at the public listed entry price.
- Deployment: Cloudflare Workers Free is a real no-card recurring allowance but shared 100K requests/day and 10 ms CPU/request are restrictive. Vercel Hobby and Render Free must not be counted as free commercial production capacity; GitHub Pages is static hosting only.
- OpenTelemetry can reduce vendor lock-in by standardizing instrumentation and export, but it does not provide storage, retention, dashboards, alerting, or an SLA.
- A true independent uptime monitor should be outside the primary hosting provider and account. Monitor externally reachable health endpoints from at least two regions; avoid exposing sensitive internal health details.
- Error telemetry must redact passwords, auth tokens, email/phone, private messages, chess game private data, and identity documents. Apply sampling, retention, access controls, and deletion procedures before sending production events.
- Deployment fallback is not just a second host: build reproducibility, DNS/TLS control, secrets portability, database compatibility, data migration/replication, rollback, and tested recovery objectives are required.
- No production endpoints were monitored, no load or outage simulation was performed, no commercial-use approvals obtained, no deployment or failover was tested, and no 1M-user capacity was proven.
- No provider accounts were created, credentials added, paid billing enabled, or staging/production resources modified.

**D28 status: UPTIME AND OBSERVABILITY FREE TIERS DOCUMENTED — COMMERCIAL ELIGIBILITY DISTINGUISHED FROM PERSONAL-USE TIERS — CLOUDFLARE WORKERS AND VERCEL/RENDER RESTRICTIONS RECORDED — 1M-USER CAPACITY AND TWO QUALIFIED PERMANENT-FREE COMMERCIAL FALLBACKS PER SUBCATEGORY NOT PROVEN.**


## D29 — Source-code security, dependency scanning, secrets detection, SBOM, and vulnerability intelligence

Research date: 2026-12-30. Providers/tools-only research. This addendum distinguishes free open-source software and public-repository benefits from hosted commercial services. No repository settings, security features, credentials, workflows, or integrations were changed.

### Static application security testing (SAST)

| Provider/tool | Free allowance / licensing | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| Semgrep Community Edition | Open-source engine under LGPL-2.1; local/CI scanning and community rules. | CE has narrower analysis than the hosted platform. Semgrep Free Edition separately advertises up to 10 repositories and 10 contributors; paid tiers apply beyond/for additional platform features. Review rule licenses individually. | Good no-license-fee local scanner; hosted free plan is capped and not a second unlimited service. |
| GitHub CodeQL / code scanning | GitHub documents code scanning as free for public repositories. | Private/internal repositories require eligible paid GitHub Code Security licensing for the advanced features. Public-repository free eligibility must not be generalized to private repos. | Strong candidate when repository visibility and current plan qualify; otherwise licensing gap. |
| Trivy | Apache-2.0 open-source scanner for vulnerabilities and misconfigurations across repositories, artifacts, images, and Kubernetes. | Scanner is software, not a hosted scanning service. Execution requires CI/compute and vulnerability database updates. | Strong self-run complementary scanner; not an independent hosted fallback. |

Sources: https://semgrep.dev/pricing/ ; https://docs.semgrep.dev/semgrep-pro-vs-oss ; https://docs.semgrep.dev/licensing ; https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security ; https://trivy.dev/

### Software composition analysis (SCA) and dependency vulnerability scanning

| Provider/tool | Free allowance / licensing | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| OSV-Scanner / OSV.dev | OSV-Scanner is Apache-2.0; OSV.dev publishes an open vulnerability database and API. | Scanner/API are not a managed remediation or SLA service. Package names, versions, ecosystems, and hashes may be queried; offline database mode is available. | Strong free scanner/database candidate; availability and freshness still need monitoring. |
| Trivy | Apache-2.0; scans dependencies, OS packages, containers, and other artifacts. | Local/CI execution and database refresh are operator responsibilities. | Strong complementary scanner; same underlying ecosystem data may overlap with OSV. |
| GitHub Dependabot alerts/updates | Dependency graph and Dependabot alerts/security updates are included on GitHub plans; some Advanced Security capabilities are separately licensed. | Exact private-repository feature eligibility depends on current GitHub plan and repository visibility. Do not assume all premium dependency review/auto-triage is free. | Useful native baseline; not a fully independent vulnerability database. |
| Semgrep Supply Chain | Semgrep Free Edition advertises Supply Chain at $0 with limits of 10 repositories and 10 contributors. | Larger usage and additional capabilities require paid plans; hosted platform is a distinct service from open-source Semgrep CE. | Limited hosted free candidate, not qualified for unrestricted organization-wide production coverage. |

Sources: https://github.com/google/osv-scanner ; https://google.github.io/osv.dev/faq/ ; https://trivy.dev/ ; https://github.com/security/plans ; https://semgrep.dev/pricing/

### Secrets detection and repository leak prevention

| Provider/tool | Free allowance / licensing | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| GitHub secret scanning | Automatically available free for public repositories; user secret-scanning alerts can be enabled for public repositories. | Organization-owned private/internal repositories require GitHub Secret Protection on eligible Team/Enterprise plans for full secret scanning. Push protection and advanced controls have plan/feature qualifications. | Strong native option for eligible public repositories; not a guaranteed free private-org solution. |
| Gitleaks | Open-source secret scanner for Git repositories, files, and directories. Official Gitleaks Action says personal-account repositories need no license key; organization repositories require a free organization license request. | Organization license is free but requires request/approval. Current project notice says Gitleaks is feature-complete and future releases are security patches only, with development focus moving to Betterleaks. | Good free scanner subject to organization-license process and maintenance roadmap; do not rely on it as the only control. |
| TruffleHog | Open-source secret-scanning tool is a candidate for local/CI use; product and hosted platform features must be distinguished. | This addendum does not qualify any hosted TruffleHog service or commercial entitlement as permanent-free. Verify exact license and current feature terms before adoption. | Candidate for further review only; not counted as a qualified hosted fallback. |

Sources: https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enable-secret-scanning ; https://github.com/security/plans ; https://gitleaks.io/ ; https://github.com/gitleaks/gitleaks

### SBOM generation, container/image scanning, and supply-chain inventory

| Provider/tool | Free allowance / licensing | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| Syft | Open-source SBOM generation tool; supports common package ecosystems and container images. | Local/CI software, not hosted inventory or continuous monitoring. Review current repository license and release integrity when adopting. | Candidate for no-license-fee SBOM generation; not a managed service. |
| Grype | Open-source vulnerability scanner for container images and filesystems; can consume SBOMs. | Local/CI execution; database freshness and scan scheduling remain operator responsibilities. | Complementary scanner; overlaps with Trivy and OSV data. |
| Trivy | Generates/scans SBOMs and scans images, filesystems, and repositories under Apache-2.0. | One tool can cover multiple stages, but a single scanner is not independent verification. | Broad free scanner candidate; pair with a second tool and review discrepancies. |
| OWASP Dependency-Track | Open-source component-analysis platform for consuming SBOMs and tracking component risk. | Self-hosting requires compute, database, upgrades, backups, and operations; no free hosted production capacity is established here. | Software-license-free option, but infrastructure is not free. |

### Vulnerability intelligence and advisory databases

| Provider | Free access / data | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| OSV.dev | Open vulnerability database/API with downloadable database; OSV format supports machine-readable affected-version ranges. | API/data service is open; consumers must manage rate, freshness, and offline synchronization. | Primary open data candidate for open-source package ecosystems. |
| NIST National Vulnerability Database (NVD) | Public CVE vulnerability database and API; API key affects rate limits. | API availability and rate limits can change; use incremental synchronization and respect current NVD API guidance. | Independent government vulnerability-data source; complementary rather than complete replacement for OSV. |
| GitHub Advisory Database | Publicly accessible security advisories and dependency alert ecosystem. | GitHub-native integrations/features have repository-plan restrictions; database access does not make all Advanced Security features free. | Useful additional advisory source; not a substitute for independent scanning. |

Sources: https://google.github.io/osv.dev/faq/ ; https://www.nist.gov/itl/nvd ; https://docs.github.com/en/code-security/getting-started/github-security-features ; https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security

### D29 capacity, redundancy, and release assessment

- These are primarily developer/CI security tools, not user-facing runtime providers. Their capacity is measured in repositories, commits, dependency manifests, images, scan frequency, CI minutes, and advisory-feed freshness—not registered app users or MAU.
- Open-source tools such as Trivy, OSV-Scanner, Semgrep CE, Syft, and Grype have no per-scan hosted-service quota when run locally, but they still consume compute, CI minutes, storage, and maintenance effort. “Free software” does not mean zero operational cost.
- GitHub's public-repository free security features do not automatically apply to private/internal organization repositories. Confirm repository visibility and plan eligibility before relying on them.
- Semgrep Free Edition is capped at 10 repositories and 10 contributors. Do not interpret it as unlimited free organization-wide coverage.
- Gitleaks organization use requires a free organization license request; its project also states that it is feature-complete and future releases are security patches only.
- OSV.dev, NVD, and GitHub Advisory Database overlap but are not identical datasets. Build a multi-source advisory process with deduplication, source attribution, affected-version validation, and update monitoring; do not assume two feeds are fully independent.
- A scanner result is not proof of security. Required controls include lockfile coverage, transitive dependency resolution, pinned action versions, protected CI permissions, SBOM retention, secret rotation/revocation, false-positive triage, and documented remediation SLAs.
- No scan was run against the repository in this addendum; no vulnerabilities were asserted as present or absent. No SBOM was generated, no GitHub security setting or workflow was enabled, and no CI minutes were consumed.
- No API keys, provider accounts, paid plans, or staging/production resources were created or changed.
- No 1M-user capacity benchmark applies to these tools; no repository-scale benchmark or end-to-end security pipeline validation was performed.

**D29 status: DEVELOPER SECURITY PROVIDERS AND OPEN-SOURCE TOOLS DOCUMENTED — PUBLIC VS PRIVATE REPOSITORY ENTITLEMENTS DISTINGUISHED — FREE SOFTWARE SEPARATED FROM FREE HOSTED SERVICES — SECURITY SCANNING, REPOSITORY-SCALE CAPACITY, AND TWO QUALIFIED HOSTED FALLBACKS PER SUBCATEGORY NOT PROVEN.**



## D30 — Bot defense, privacy/consent management, and backup/archive providers

Research date: 2026-12-30. Provider-only research. Public vendor documentation and product terms were reviewed. This addendum does not activate services, create accounts, change repository settings, or modify staging/production.

### CAPTCHA, bot defense, and abuse prevention

| Provider/tool | Free allowance / terms | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare Turnstile | Free plan: up to 20 widgets, unlimited challenges/verification requests, up to 10 hostnames per widget. | Vendor explicitly positions Free for most production applications and small/medium businesses. Free tier lacks some Enterprise features, including ephemeral IDs and expanded hostname management. | Strong permanent-free commercial candidate for challenge verification; not full fraud scoring or account-takeover detection. |
| hCaptcha Basic | $0 Basic plan, advertised as bot protection; vendor pricing distinguishes Basic from Pro/Enterprise. | Basic is free; Pro's passive mode, analytics and advanced features are paid. A 14-day Pro trial is not a permanent free allowance. Current plan pages show different quota descriptions (10,000 requests/month on plans page vs no explicit Basic quota on pricing page); treat Basic quota as unverified and confirm account dashboard/contract before sizing. | Second free CAPTCHA candidate, but exact free request cap and commercial deployment details require confirmation; not yet a qualified 1M-scale fallback. |
| Friendly Captcha | Free plan is limited to non-commercial/open-source projects and 1,000 requests/month on one protected domain; 30-day trial for other use. | Free tier is not suitable for commercial CheckmaîtréX production; paid plans required. | Not a qualified commercial-free fallback. |
| reCAPTCHA | Google offers free standard service with usage limits; higher-volume/advanced capabilities have separate pricing and current Google Cloud terms. | Confirm current monthly quota, billing-account requirements, regional availability, data processing and commercial terms before selection. This review does not qualify it as a no-card unlimited fallback. | Conditional candidate only; not counted as qualified until current terms and no-card requirements are verified. |

Sources: https://developers.cloudflare.com/turnstile/plans/ ; https://www.hcaptcha.com/pricing ; https://www.hcaptcha.com/plans ; https://friendlycaptcha.com/insights/recaptcha-vs-turnstile/ ; https://cloud.google.com/recaptcha/pricing

### Fraud signals, device intelligence, and account-abuse tooling

| Provider/tool | Free allowance / terms | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| FingerprintJS OSS | Open-source browser fingerprinting library; free software can be self-run in the client. | Client-side OSS is not equivalent to hosted Fingerprint Pro device intelligence, server-side signals, or fraud scoring. Fingerprinting has privacy and consent implications and may be restricted by applicable law/platform policy. | Software candidate for limited risk signals only; not a hosted ATO/fraud fallback. |
| Fingerprint Pro | Hosted free plan has published monthly identification allowances that differ by platform (Web/iOS vs Android); paid plans apply above free limits. | Not an unlimited free production fraud platform. Avoid treating Android allowance as interchangeable with Web/iOS allowance. Review privacy, consent, retention and regional terms. | Limited hosted candidate; not qualified for 1M-user fraud prevention. |
| hCaptcha Enterprise | Risk scores, bot categorization and advanced abuse/fraud prevention are Enterprise capabilities. | Enterprise pricing is sales-quoted; Pro is paid. These are not free Basic features. | Not a free fallback for transaction fraud or ATO. |
| Cloudflare Bot Management / Enterprise features | Advanced bot management, device signals and enterprise controls are plan-dependent. | Turnstile Free should not be represented as the full Bot Management product. | Paid/enterprise capability; exclude from permanent-free fallback count. |

Sources: https://github.com/fingerprintjs/fingerprintjs ; https://fingerprint.com/pricing/ ; https://www.hcaptcha.com/pricing ; https://developers.cloudflare.com/turnstile/plans/

### Consent management and privacy preference tooling

| Provider/tool | Free allowance / license | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| Conzent OCI (self-hosted) | Self-hosted edition advertises Apache-2.0 licensing and a free consent-management platform, including consent logs, scanner, REST API and SDK. | Self-hosting requires compute, database, updates, backups and scanner operations. IAB TCF participation may require separate IAB registration/fees; software alone does not confer certification or legal compliance. | Candidate for self-managed consent workflows if license/version and infrastructure cost are confirmed; not a free hosted service. |
| Conzent Cloud | Free cloud plan advertised for one domain; paid plans begin after the free scope, and the trial for paid plans requires a card. | Managed service terms, data location, retention, DPA and commercial scope must be reviewed. Do not infer that the cloud free plan has the same features as OCI. | Conditional managed candidate; verify exact current free plan and card requirement before adoption. |
| Open Pryv.io | BSD-3-Clause open-source personal-data management and consent tooling; marketplace template is free software. | Marketplace listing/deployment infrastructure is separately charged by the hosting provider. Requires operational and legal review; not a hosted free service. | Open-source self-managed candidate; infrastructure is not free. |
| Consiva.ai | AWS Marketplace listing advertises a no-time-limit free self-hosted tier, one domain, up to 1,000 cookie consents and 50 form consents/month. | Runs in the customer's AWS account; AWS infrastructure charges, regional availability, DPDP-specific scope, and vendor terms apply. DPDP India focus does not establish Philippine legal suitability. | Conditional self-hosted candidate; not zero-cost infrastructure and not a Philippines compliance determination. |
| First-party consent ledger | No external provider/license fee if implemented as application-owned functionality. | Requires engineering, secure persistence, versioned notices, audit trails, consent withdrawal, retention/deletion and legal validation. | Provider-independent option, but not a third-party service or zero-effort solution. |

Sources: https://getconzent.com/oci/ ; https://getconzent.com/blog/oci-launch/ ; https://www.exoscale.com/marketplace/listing/open-pryv-io/ ; https://aws.amazon.com/marketplace/pp/prodview-fve3la7t45ncs?applicationId=AWSMPContessa

### Backup, archival, and disaster-recovery storage

| Provider/tool | Free allowance / terms | Commercial and operational qualification | Fallback assessment |
|---|---|---|---|
| Cloudflare R2 Standard | 10 GB-month storage, 1M Class A operations/month, 10M Class B operations/month; Internet egress free. | Usage above allowance is billed. Verify payment-method requirements and account billing controls before any activation. Same Cloudflare account is not an independent provider failure domain. | Existing primary object-storage candidate; not an independent backup when used in same account. |
| Amazon S3 | AWS Free Tier currently advertises request allowances including 20K GET and 2K PUT requests; free-tier eligibility, storage allowance, account age and current AWS Free Tier terms are account-dependent. | AWS account billing is required; free tier is not a permanent no-card guarantee. Storage, requests, retrieval and transfer can incur charges after allowances. | Not qualified as a permanent-free/no-card backup target. |
| Backblaze B2 | Published pricing starts at $6.95/TB/month; free egress up to 3x average stored data and free transactions are listed. | Storage itself is paid; free egress is not free storage. | Low-cost paid recovery target, not permanent-free. |
| Storj | 30-day free trial; published Standard pricing applies after trial with a monthly minimum. | Trial expires; not permanent-free. | Testing-only free trial, not qualified backup. |
| Self-managed encrypted export to an independent free storage account | Software formats and encryption tools can be free/open source. | No qualifying independent permanent-free hosted storage destination has been verified in this research. A second bucket in the same account does not provide account/provider independence. | Unresolved requirement; do not claim disaster recovery is solved. |

Sources: https://developers.cloudflare.com/r2/pricing/ ; https://aws.amazon.com/free/storage/s3/ ; https://www.backblaze.com/cloud-storage/pricing ; https://www.storj.io/pricing/

### D30 capacity, redundancy, and release assessment

- Turnstile is the strongest documented permanent-free commercial CAPTCHA candidate in this review: unlimited challenge requests on the Free plan, subject to 20 widgets and 10 hostnames/widget. It is challenge verification, not a complete fraud, ATO, or content-moderation platform.
- hCaptcha Basic is a second free bot-protection candidate, but public plan pages do not consistently state the same free request allowance. Treat its exact quota and suitability for sustained commercial production as unverified until confirmed in the account/contract. Do not claim two fully qualified fallbacks for high-volume production.
- Friendly Captcha's free tier is restricted to non-commercial/open-source projects and 1,000 requests/month; exclude it from CheckmaîtréX commercial-free fallback count.
- FingerprintJS OSS is not equivalent to Fingerprint Pro. Hosted device-intelligence allowances are limited and platform-specific; neither establishes 1M-user ATO/fraud coverage.
- Consent-management software can be license-free when self-hosted, but hosting, backups, updates, scanners, database and security operations still cost resources. Consent software does not itself establish legal compliance in the Philippines.
- Conzent's OCI, Open Pryv.io and Consiva.ai are candidates for further license, deployment, privacy and operational review. Consiva's published free tier is tied to AWS infrastructure and India DPDP context; it must not be treated as a Philippine compliance determination.
- R2 is a limited free object-storage allowance, not a complete backup strategy. S3 is account/eligibility-dependent and billable after allowances; Backblaze B2 and Storj are paid after applicable free offers.
- A production backup requires independent account/provider failure domains, encryption/key recovery, immutable retention where appropriate, scheduled exports, integrity checks, tested restores, RPO/RTO targets and access-control verification. No restore test was performed.
- No 1M-user bot/fraud traffic test, CAPTCHA accessibility test, device-intelligence privacy assessment, consent legal review, data-subject-rights workflow test, backup export, or disaster-recovery restore was performed.
- No accounts, API keys, payment methods, billing settings, repository settings, CI workflows, staging resources or production resources were created or modified.

**D30 status: BOT/CAPTCHA, FRAUD SIGNALS, CONSENT MANAGEMENT AND BACKUP PROVIDERS DOCUMENTED — PERMANENT-FREE VS TRIAL/PAID/SELF-HOSTED COSTS DISTINGUISHED — TWO FULLY QUALIFIED COMMERCIAL FREE FALLBACKS AND INDEPENDENT FREE DISASTER-RECOVERY STORAGE NOT PROVEN.**

## D31 — Philippine-specific providers: SMS/OTP, telecom routing, identity verification and local payments

**Research date: 2026-12-30. Scope: provider eligibility, pricing, Philippine operating rules and evidence gaps only. This addendum does not select an application architecture, create provider accounts, or activate integrations.**

### SMS and OTP delivery in the Philippines

| Provider | Philippine evidence and published terms | Cost / free-tier classification | Qualification |
|---|---|---|---|
| Semaphore | Philippine SMS API advertises Globe, Smart, Sun and DITO coverage. FAQ states ₱0.56 per 160-byte credit inclusive of VAT; first sender name is free, additional sender names cost 200 credits/month or 2,000 credits/year. Sender-name approval can take up to five business days. Dedicated OTP route costs 2 credits per 160-character SMS. | Paid per message; free account signup / first sender name is not free SMS delivery. | Strong local candidate for PH-first OTP testing. Ordinary messages may be delayed during high traffic; OTP route is separately priced and is not a delivery SLA. Validate throughput, DLR accuracy, route performance across carriers, sender-name approval and account eligibility. |
| PhilSMS | Advertises rates starting at ₱0.35/SMS, no minimum top-up, two-way messaging and official routes through Smart, DITO and Globe. | Paid per message; no recurring free production quota established. | Local price/route candidate. Public claims do not establish independently measured delivery, OTP-specific routing, concurrency ceiling, contractual SLA or 1M-user capacity. Obtain written quote and run carrier-by-carrier tests. |
| Globe Labs / Globe Business m360 | Globe Labs documentation describes SMS APIs for Globe/TM subscribers with subscriber-consent and access-token workflow. Globe Business lists m360 SMS API for branded messages, OTPs and notifications. | No permanent-free production SMS allowance or current public unit price verified. | Direct-network / enterprise candidate, not a confirmed free fallback. Confirm current API access, consent workflow, onboarding and price with Globe. |
| Twilio | PH pricing page (November 2026) lists outbound SMS at US$0.241 per segment for mobile and alphanumeric sender ID; international customers may pay higher rates and carrier fees may apply. PH guidelines say unregistered sender IDs are blocked from 7 April 2025 and branded alphanumeric IDs must be registered. | No-card start is advertised, but SMS is usage-priced; not free production messaging. | International fallback candidate only after PH sender-ID registration, route availability, account eligibility and total delivered-message cost are confirmed. |
| Sinch / Vonage / Telnyx | Sinch says PH alphanumeric sender-ID registration requires indemnity documentation, review up to one month and another 4–6 weeks for registration; its PH guidance limits short-code use cases. Vonage and Telnyx also document sender-ID pre-registration requirements and PH-specific restrictions. | No recurring free production SMS quota verified. | Additional commercial alternatives, but not automatically interchangeable: sender-ID rules, carrier routing and use-case restrictions differ. Obtain written confirmation for OTP traffic. |

**PH SMS compliance and deliverability notes**
- Treat branded alphanumeric sender-ID registration as a launch prerequisite. Twilio says unregistered sender IDs are blocked; Vonage and Telnyx also document pre-registration. Exact processes and evidence differ by provider and network.
- Use an approved brand sender ID; do not assume generic labels such as “OTP”, “INFO” or “SMS” will be accepted. Avoid shortened URLs in authentication messages; Vonage reports carrier blocking of some URL shorteners.
- Promotional/broadcast traffic requires prior opt-in and opt-out handling. Keep authentication OTP traffic distinct from marketing/broadcast messaging and follow each provider's current acceptable-use rules.
- A provider's route claim is not a substitute for live delivery tests on Globe, Smart and DITO SIMs, including ported numbers, delayed delivery, retries, duplicate messages, expired codes and peak-hour conditions.
- No vendor's published free-tier claim establishes a permanent-free commercial PH production SMS/OTP quota.

### Philippine telecom network coverage and carrier dependencies

- Relevant national mobile network operators include Globe, Smart and DITO. Semaphore advertises access to all three; PhilSMS advertises routes through Globe, Smart and DITO.
- Globe Business lists m360 SMS API and voice API for business notifications and OTP use cases. Globe Labs developer documentation describes SMS integration subject to subscriber consent/access-token workflows.
- DITO's public site provides an area-coverage checker, but a nationwide marketing claim is not evidence of reliable indoor or outdoor signal at a particular address.
- **Local Aklan/Lezo qualification remains unknown:** no site survey, SIM-based signal test, carrier-specific delivery test or provider SLA verification was performed. Do not assume equivalent coverage or service quality across the networks.
- Measure delivery success and latency separately by originating carrier, recipient carrier, region, ported-number status and time-of-day. A carrier outage is distinct from an SMS aggregator outage.

### National ID / PhilSys identity verification

- PhilSys National ID eVerify supports public viewing of information, but integration/authentication is not equivalent to unrestricted public API access.
- eVerify Terms of Use distinguish general-public users from authorized representatives. Authorized representatives from private entities and other organizations can create accounts, submit organizational onboarding as a PhilSys relying party, manage subscriptions to authentication services and access relying-party functions.
- PhilSys FAQ states government agencies and private-sector entities cannot store the National ID Number itself in their databases; they may store specific tokens that establish uniqueness and support authorized cross-checking, subject to consent or legal authority.
- Treat PhilSys as a **restricted onboarding / relying-party candidate**, not a free public verification API. Eligibility, documentary requirements, approval, service subscription, technical access, data-processing terms and fees must be confirmed with PSA/eVerify.
- Public sources identify private-sector relying-party contact channels, but this research does not establish that CheckmaîtréX is approved, eligible, onboarded or entitled to production integration.
- Existing D23 commercial identity vendors (Veriff, Sumsub, Persona and Yoti) remain possible alternatives subject to Philippine document coverage, biometric/face-match performance, pricing, data residency, DPA obligations and vendor approval. Sandbox/trial allowances are not permanent-free production checks.

### Local payment infrastructure and published fees

| Provider / rail | Philippine capability and public price evidence | Cost / qualification |
|---|---|---|
| PayMongo | Current pricing lists QR Ph at 1.34% (2.23% with instant settlement on request), GCash 2.23%, Maya wallet 1.79%, cards 3.125% + ₱13.39 and other local rails. Standard access advertises no setup fee or monthly fee. | No monthly platform fee does not mean free processing. Transaction fees apply; merchant onboarding and approval required. |
| Maya Business | Current pricing lists QR Ph and Maya QR from 1.0% MDR; GCash 2%; cards from 3.50% MDR + ₱10 for Checkout; other methods vary. Maya describes QR Ph acceptance through Checkout, plugins, invoices, payment links and in-store QR products. | Paid per transaction; no free processing. Confirm current product, contract rate, settlement terms and API eligibility. Older PayMaya Enterprise pages show historical rates and should not override current Maya Business pricing. |
| Xendit | PH pricing lists QRPH at 1.50% (minimum ₱15) plus ₱11 Xendit processing fee; domestic cards at 3.50% plus ₱11; several local wallets, bank debits and over-the-counter methods are also listed. Its QRPH guide states dynamic QR only, PHP 1–50,000, 15-minute expiry and T+1 business-day settlement. | Paid per successful transaction / applicable API attempt. A separate Xendit fee article updated December 2026 describes a USD 50 monthly minimum fee in applicable billing circumstances, except the first transacting month; verify applicability in the actual PH contract before onboarding. |
| GCash for Business | Current help page lists 3.2% MDR for cards and 1.0% for QRPH; no setup/monthly MDR fee unless the merchant contract says otherwise. | Merchant MDR applies to successful transactions. Confirm direct integration availability to the merchant account; a consumer GCash account does not establish gateway/API access. |
| QR Ph | BSP-supervised interoperable QR standard allows payments from participating banks and e-wallets. PayMongo, Maya and Xendit publish QR Ph acceptance options. | QR Ph is a payment rail, not a free gateway or standalone provider fallback. Merchant acquirer/gateway fees and settlement rules still apply. |

**Payment-provider findings**
- PayMongo, Maya and Xendit provide meaningful local payment-method coverage, but all are paid transaction processors. No zero-fee commercial payment-processing provider or two permanent-free payment gateway fallbacks were verified.
- No-monthly-fee does not mean free: MDR, fixed processing charges, payout fees, refund fees, chargebacks, VAT and settlement conditions can still apply.
- A second gateway is not a complete payment failover until merchant approval, credentials, webhook verification, reconciliation, refund handling, idempotency and settlement have been independently tested. Do not assume a transaction can safely be retried on another gateway without checking the first gateway's final state.
- QR Ph interoperability broadens customer payment choice but does not remove gateway concentration, bank/e-wallet outages or settlement dependencies.

### D31 capacity, fallback and qualification assessment

- **SMS/OTP:** Semaphore and PhilSMS are plausible PH-oriented candidates; Globe Business/m360, Twilio, Sinch, Vonage and Telnyx are additional commercial candidates. None is qualified here as a permanent-free commercial production service. A two-provider candidate shortlist exists, but independent route performance and failover have not been tested.
- **Telecom coverage:** Multi-carrier routing is a provider claim, not proof of equal coverage or delivery. Local Lezo/Aklan coverage and end-to-end OTP performance remain unverified.
- **Identity:** PhilSys eVerify is a controlled relying-party pathway, not an open free API. No free, unrestricted, production-grade Philippine government identity verification API was verified.
- **Payments:** PayMongo, Maya and Xendit are local gateway candidates with transaction fees. GCash for Business and QR Ph are rails / merchant offerings, not zero-cost substitutes. No two free payment gateways exist in the verified evidence.
- **One million users:** no public free allowance or vendor marketing statement demonstrates capacity for 1M registered users, 1M MAU, peak DAU, OTP bursts, payment concurrency or 1M simultaneous sessions. Obtain contractual throughput, TPS, queueing, rate limits, SLA, support escalation and volume pricing; conduct load and carrier tests before any scale claim.
- No provider accounts were created, no API keys or payment methods were entered, no SMS was sent, no identity check or payment was processed, and no staging or production system was touched.

**D31 status: PH SMS/OTP, TELCO, PHILSYS IDENTITY AND LOCAL PAYMENT PROVIDERS DOCUMENTED — FREE VS PAID DISTINCTIONS AND PH SENDER-ID / RELYING-PARTY REQUIREMENTS RECORDED — NO PERMANENT-FREE PRODUCTION SMS, IDENTITY OR PAYMENT FALLBACK PAIR VERIFIED — LOCAL COVERAGE, CONTRACTUAL SLA, PROVIDER FAILOVER AND 1M-USER CAPACITY NOT PROVEN.**

**D31 primary references**
- Semaphore pricing, sender-name rules and OTP API: https://semaphore.co/faq ; https://semaphore.co/ ; https://api.semaphore.co/docs
- PhilSMS PH SMS API and pricing: https://www.philsms.com/
- Globe Labs API documentation: https://github.com/globelabs/gl-docs
- Globe Business m360 SMS API: https://www.globe.com.ph/business/business-applications/marketing-technology/api
- Twilio PH SMS pricing and sender-ID rules: https://www.twilio.com/en-us/sms/pricing/ph ; https://www.twilio.com/en-us/guidelines/ph/sms
- Sinch PH sending requirements: https://support.app.sinch.com/hc/en-us/articles/13995288504847-Philippines-Sending-requirements
- Vonage PH SMS restrictions: https://api.support.vonage.com/hc/en-us/articles/204017413-Philippines-SMS-Features-and-Restrictions
- Telnyx PH SMS guidelines: https://support-v2.telnyx.com/en/articles/6531682-philippines-sms-guidelines
- PhilSys FAQ and eVerify terms: https://philsys.gov.ph/faq-frequently-asked-questions/ ; https://everify.gov.ph/terms-of-use
- PayMongo pricing: https://www.paymongo.com/en/pricing
- Maya Business pricing and QR Ph: https://www.maya.ph/business/pricing ; https://www.maya.ph/business/qr-ph
- Xendit PH pricing and QRPH rules: https://www.xendit.co/en/pricing/ ; https://help.xendit.co/hc/en-us/articles/39906724319769-What-is-QRPH
- Xendit fee application: https://docs.xendit.co/transaction-fees
- GCash for Business MDR: https://help.gcash.com/hc/en-us/articles/55684605325593-Merchant-Discount-Rate-MDR
- DITO public coverage checker: https://dito.ph/

## D32 — Philippine email, domain/DNS, hosting and data-residency providers

**Research date: 2026-12-30. Scope: PH availability, regional infrastructure, recurring-free limits, local provider options and data-transfer obligations. Providers only; no app architecture or integration activation.**

### Transactional email and domain email

| Provider | Published free allowance / price | Philippine and production qualification |
|---|---|---|
| Brevo | Free forever, no card and no time limit according to its current plan help page; 300 emails/day, up to 100,000 stored contacts, transactional email included. | Strong free candidate for low-volume transactional email, but 300/day is a hard daily ceiling, not 100K-contact sending capacity. Free allowance is not enough for 1M users' verification, security or notification traffic. |
| Resend | Free forever: 3,000 emails/month, 100/day, up to 3 sending domains and 10,000 automation runs. | Good developer API candidate for low-volume transactional messages. The 100/day cap is very small. Pricing page lists major credit cards as accepted payment methods but does not conclusively state whether a card is required to activate free use; verify at signup. |
| SMTP2GO | Free plan: 1,000 emails/month and 200/day; no time limit. Free plan permits up to five verified sender domains/single senders. Unverified sender domain causes 25/hour limit. | Useful secondary candidate for small volumes. Once monthly quota is exhausted, new messages are rejected rather than queued for next month. Support, retention and webhook features are restricted. |
| Mailjet | Free plan: 6,000 emails/month, 200/day, up to 1,000 stored contacts. Above daily limit queues temporarily; queued messages are retained up to three days. | Candidate for small-scale transactional and campaign email. 1,000-contact ceiling and daily/monthly limits make it unsuitable as a 1M-user delivery plan. |
| Cloudflare Email Routing / Email Service | Email Routing: free inbound forwarding. Cloudflare Email Service pricing says sending to arbitrary recipients is unavailable on Workers Free; Workers Paid includes 3,000 outbound emails/month, then $0.35/1,000. Sending to verified destination addresses is free. | Do not classify free Email Routing as a general transactional outbound SMTP/API provider. Arbitrary-recipient sending requires a paid Workers plan. |

**Email qualification**
- Brevo, Resend, SMTP2GO and Mailjet provide more than one candidate for a low-volume free tier, but their quotas are not equivalent and do not establish independent failover. Keep at least two separate accounts/domains/providers only after sender verification, DNS authentication, reputation warm-up, bounce/complaint webhooks, suppression synchronization and delivery tests.
- A 1M registered-user count does not mean 1M emails/month, but even a small fraction of users receiving OTP, password reset, security alerts and product notices can exceed the free daily caps. Model email demand from DAU, events/user/day, retries and peak bursts; do not extrapolate a free quota to 1M.
- SPF, DKIM and DMARC alignment, reverse DNS where applicable, bounce handling, complaint monitoring, unsubscribe compliance for marketing and separate transactional vs promotional streams must be validated. DNS records alone do not guarantee inbox placement.
- Free quotas may be adjusted, accounts reviewed or sending suspended for reputation/abuse. A second provider is not a failover until both sender identities are independently verified and tested.

### Philippine domain registration and DNS

| Provider | Public PH domain terms | Classification |
|---|---|---|
| dotPH | Official FAQ lists .PH registration/renewal at US$48 for one year, US$90 for two years, US$225 for five years and US$450 for ten years. Free web forwarding is included; private registration is listed at US$10/year. | Paid domain registration; no permanent-free .PH domain. Confirm renewal, tax, payment and registrant requirements at checkout. |
| GoDaddy Philippines | Advertises .ph at ₱969 for the first year, but requires a two-year purchase and lists the second year at ₱5,829. | Introductory promotion, not a low recurring renewal rate. Compare total two-year cost and renewal before purchase. |
| LYNT IT Solutions | Publishes .ph/.com.ph/.net.ph/.org.ph at ₱3,280/year VAT-inclusive; generic .com/.net/.org at ₱1,820/year. | Local paid registrar/hosting candidate; not free. |
| Hanep Hosting | Publishes .ph/.com.ph at ₱1,890/year for domain forwarding and .com at ₱990/year. | Local paid candidate; confirm whether domain registration requires associated services and compare renewal terms. |

- A domain name is not a hosting plan, email mailbox, DNS hosting guarantee or data-residency promise. Keep registrar account ownership, renewal billing, DNS control and hosting account access distinct and recoverable.
- For generic DNS hosting, Cloudflare DNS is already covered in D21. DNS proxy/edge presence in Manila or Tarlac is not evidence that origin data, application databases, logs or backups are stored in the Philippines.
- No permanent-free .PH registration provider was verified. Free DNS hosting does not make the domain itself free.

### Philippine compute and data-center availability

| Provider / location | Verified infrastructure evidence | Free / residency qualification |
|---|---|---|
| AWS Manila Local Zone | AWS lists Manila Local Zone 'ap-southeast-1-mnl-1a', attached to parent region Singapore ('ap-southeast-1'). AWS Local Zone services have location-specific pricing, including compute and data transfer. | This is a Local Zone, not a full independent AWS Region. It is paid infrastructure, not an always-free PH cloud region. Verify which exact AWS services are supported in the Manila Local Zone before relying on it for databases, backups or managed services. |
| Cloudflare network | Cloudflare's official network/location pages list Manila and Tarlac City, Philippines; Cloudflare Status also lists Manila, Cebu, Cagayan de Oro and Clark/Tarlac network locations. | These are edge/network points of presence, not proof that Cloudflare Workers, databases, object storage, logs or customer data are pinned to a Philippine data center. Edge proximity must not be described as Philippine data residency. |
| Google Cloud | Current official global-location directory lists 43 cloud regions; the directory must be checked for current regional product availability. No Philippine region is established in the retrieved official directory evidence; Singapore is a nearby regional option. | $300 introductory credits are time-limited credits, not permanent-free production compute. Do not claim Philippine data residency from Manila network edge connectivity. |
| Microsoft Azure | Current official geography page lists regions and regional data-residency options, but the reviewed current region page did not establish a generally available Philippines Azure region. | Azure free trial is a limited trial, not permanent free compute. Verify actual region availability and service-specific residency before selection. |
| Oracle Cloud Infrastructure | Official commercial-region directory lists Singapore ('ap-singapore-1' and 'ap-singapore-2') among nearby Asia-Pacific regions; no Manila commercial region appears in the retrieved region table. | OCI Always Free is not Philippine residency. Do not treat Singapore regions as in-country storage. |
| Beeinfotech PH / The HIVE | Provider advertises a Manila/Pasig Tier III-designed data-center facility, 20 MW+ capacity and colocation/compute/connectivity services. | Local physical data-center candidate, not a free public cloud. Obtain a commercial quote, certification scope, SLA, physical security, connectivity, cross-connect, backup and disaster-recovery terms. |
| CTO Cloud | Provider states its first in-country cloud launched in Clark, Pampanga in 2020 and describes a second Manila cloud as soon-to-open; its page describes separate Clark/Manila environments and optional DR/backup rather than automatic replication. | Local paid cloud candidate. Do not assume the Manila environment is already generally available or that data is replicated; confirm current status, actual facility, service catalogue, pricing and DR contract in writing. |
| LYNT IT Solutions / Tigernethost | Local hosting vendors publish paid shared hosting/domain/email plans and Philippine market pricing. | Shared hosting is not equivalent to a managed high-availability application cloud. Verify exact data-center location, CPU/RAM limits, backups, database support, SLA, abuse policy and exit/export process. |

**Data residency and Philippine privacy obligations**
- Republic Act 10173 (Data Privacy Act) does not impose a blanket private-sector requirement that all personal data remain physically inside the Philippines. However, Section 21 makes the personal information controller accountable for personal data under its control/custody, including data transferred to third parties domestically or internationally; contractual or other reasonable safeguards must provide a comparable level of protection.
- Section 20 requires reasonable and appropriate organizational, physical and technical safeguards. Vendor selection therefore requires due diligence on subprocessors, security controls, breach response, retention/deletion, access controls, encryption, audit evidence and data-subject rights.
- A recently published NPC public-consultation draft on cross-border transfers describes comparable-protection safeguards and contractual mechanisms. It is a **draft for public consultation**, not a final binding circular; do not treat proposed text as effective law until NPC issues a final version.
- Data residency is a contractual/technical property of each service and data class, not a country-level marketing label. Confirm separately where primary data, replicas, backups, logs, support tickets, telemetry, email metadata and subprocessors process/store data.
- If strict in-country residency is later required by contract, regulator or risk decision, a Manila/Clark data-center provider may be a candidate, but the customer must verify actual deployment location, backup geography and service boundaries. A local colocation facility does not by itself provide a managed, redundant cloud platform.

### D32 fallback and one-million-user assessment

- **Transactional email:** Four free-tier candidates (Brevo, Resend, SMTP2GO, Mailjet) are documented. Brevo offers the largest daily allowance among the reviewed options (300/day); Mailjet and SMTP2GO each allow 200/day; Resend allows 100/day. None is a qualified 1M-user commercial email service or a guaranteed delivery fallback.
- **Domain:** .PH domains are paid. dotPH, GoDaddy PH, LYNT and Hanep are registrar candidates, but renewal pricing and account recovery are more important than introductory discounts. No free permanent .PH registration was verified.
- **DNS/CDN:** Cloudflare's Manila/Tarlac edge presence improves network proximity but does not prove data residency or replace an origin hosting provider. D21 remains the DNS provider registry.
- **Hosting/data residency:** AWS Manila is a Local Zone under Singapore, not a full Manila Region. Cloudflare edge locations are not storage regions. Nearby full cloud regions include Singapore; local PH data-center/hosting candidates are commercial and require contract and service verification.
- **1M users:** no free hosting, email, domain or edge allowance in this research demonstrates capacity for 1M registered users, MAU, DAU, peak concurrency or 1M simultaneous sessions. Require workload-specific capacity commitments, service quotas, SLA, regional failover, backup/restore proof and tested exit paths.
- No domain was purchased, DNS record changed, mailbox or provider account created, email sent, hosting provisioned, data migrated or staging/production system touched.

**D32 status: PH EMAIL, DOMAIN, DNS, HOSTING AND DATA-RESIDENCY PROVIDERS DOCUMENTED — FREE QUOTAS SEPARATED FROM TRIALS/PAID SERVICES — FOUR SMALL-VOLUME EMAIL FREE-TIER CANDIDATES IDENTIFIED — NO FREE PH DOMAIN OR PH CLOUD REGION VERIFIED — LOCAL DATA-CENTER OPTIONS ARE COMMERCIAL — 1M-USER CAPACITY AND PROVIDER FAILOVER NOT PROVEN.**

**D32 primary references**
- Brevo free plan and limits: https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans
- SMTP2GO free plan and pricing: https://support.smtp2go.com/hc/en-gb/articles/223087947-Free-Plan ; https://www.smtp2go.com/pricing/
- Resend pricing: https://resend.com/pricing
- Mailjet free plan limits: https://documentation.mailjet.com/hc/en-us/articles/19154256993051-Understanding-Mailjet-Free-Plan-Limits
- Cloudflare Email Service pricing and routing: https://developers.cloudflare.com/email-service/platform/pricing/ ; https://www.cloudflare.com/products/email-routing/
- dotPH FAQ/pricing: https://www.dot.ph/faqs
- GoDaddy PH domain pricing: https://www.godaddy.com/en-ph/tlds/ph-domain
- LYNT PH domains and hosting: https://lynt.ph/web-hosting/
- Hanep Hosting domains: https://www.hanephosting.com/domains.php
- Tigernethost hosting/domain pricing: https://tigernethost.com/hosting
- AWS Manila Local Zone locations and pricing: https://aws.amazon.com/about-aws/global-infrastructure/localzones/locations/ ; https://aws.amazon.com/about-aws/global-infrastructure/localzones/pricing/
- Cloudflare network and status locations: https://www.cloudflare.com/en-gb/network/ ; https://www.cloudflarestatus.com/locations
- Google Cloud global locations: https://cloud.google.com/about/locations
- Microsoft Azure geographies: https://azure.microsoft.com/en-us/explore/global-infrastructure/geographies
- Oracle OCI regions: https://docs.oracle.com/en-us/iaas/Content/General/Concepts/regions.htm
- Beeinfotech PH data center: https://www.beeinfotech.ph/
- CTO Cloud locations: https://www.cto.com.ph/locations
- Philippine Data Privacy Act, NPC: https://privacy.gov.ph/data-privacy-act/
- Official Gazette RA 10173: https://officialgazette.gov.ph/2012/15/republic-act-no-10173/
- NPC cross-border transfer draft consultation (draft, not final law): https://privacy.gov.ph/wp-content/uploads/2026/12/For-Public-Consultation-Circular-Guidelines-on-Cross-Border-Transfers-of-Personal-Data-and-Recognized-Transfer-Mechnisms.pdf

## D33 — API gateway, API management, load balancing and traffic routing providers

**Research date: 2026-12-30. Scope: gateway products, traffic controls, managed-service free tiers, open-source licenses, limits and redundancy. Providers only; no app architecture or integration activation.**

### Managed API gateway and API management

| Provider | Free / paid terms verified | Qualification |
|---|---|---|
| Amazon API Gateway | New AWS customers' free tier includes 1M REST API calls/month, 1M HTTP API calls/month, and 1M WebSocket messages plus 750,000 connection minutes/month for up to 12 months. After the free period or quota, standard usage charges apply. | Time-limited new-customer allowance, not permanent-free. The 1M monthly request allowance is a quota, not 1M users or a concurrency guarantee. |
| Kong Konnect | API Management Plus and AI Management Plus advertise a 30-day no-card trial. API Management Plus includes 1M API requests/month, with additional request volume charged; page lists a maximum 10M requests/month on Plus. Serverless API gateway control planes cost $25/month each and have no SLA. Dedicated cloud gateway control planes cost $500/month plus bandwidth. | Trial is not permanent-free. Published Plus request ceiling and no-SLA serverless control plane make it unsuitable as a presumed 1M-user free production gateway. |
| Tyk Cloud / Tyk Gateway | Tyk Cloud free trial is 48 hours; self-managed trial 14 days. Tyk Gateway Community and Tyk Pump are open source and free to run; paid Core starts at $2,000/month billed annually. | Tyk Community is a genuine license-free self-managed gateway candidate, but hosting, control-plane operations, monitoring, upgrades and support remain the operator's cost. |
| Google Apigee | Evaluation is free for 60 days. Pay-as-you-go pricing starts at $20 per 1M API calls, plus environment charges starting at $365/month per region and proxy deployment charges. | Trial/evaluation only, not a permanent-free production API gateway. |
| Azure API Management / API Center | API Center has a 90-day free plan for non-production evaluation (up to 200 API registrations). Azure APIM Developer tier is explicitly not suitable for production because it has no SLA. | Do not mistake API Center inventory free/trial features for a production API gateway allowance. Developer tier is non-production. |
| Cloudflare Workers as an API edge | Workers Free includes 100,000 requests/day and 10 ms CPU per invocation. Workers Paid starts at $5/month and includes 10M requests/month, then $0.30 per additional million requests; usage/CPU charges may apply. | This is a programmable edge runtime, not a full managed API-management product with unlimited capacity. Free requests are a daily cap, and 100K/day is not 1M-user qualification. |

### Self-managed and open-source API gateway candidates

| Provider | License / gateway capabilities | Operating-cost and scale caveat |
|---|---|---|
| Apache APISIX | Apache 2.0 open-source API and AI gateway; 100+ plugins advertised. Includes authentication, routing, traffic control, observability, load-balancing algorithms, health checks and circuit breakers. Rate-limit plugins support leaky-bucket and fixed/sliding-window policies. | No per-request vendor license charge for the OSS project. Requires compute, storage/configuration dependencies, patching, security operations and skilled administration. Redis-backed shared rate limits introduce a separate dependency; local counters on each node multiply effective quotas by node count. |
| Kong Gateway OSS | Kong Gateway repository license is Apache 2.0. Gateway OSS can route and secure API traffic; Konnect commercial control-plane/trial features are separate from the OSS data plane. | License-free gateway software, not free managed hosting, analytics, enterprise support or high availability. Check plugin and edition boundaries before assuming every Konnect feature is available in OSS. |
| Tyk Gateway Community | Tyk pricing page identifies Tyk Gateway Community and Tyk Pump as open source (MPL 2.0), self-managed and free. | No per-request license charge for Community, but infrastructure, operations, support and any enterprise dashboard/governance features are separate. |
| Traefik Proxy | Open-source reverse proxy with token-bucket rate-limit middleware; can route traffic and apply rate limits. Supports Redis-backed distributed rate limiting. | Useful proxy/routing candidate, but not a complete API product-management suite by itself. Distributed enforcement depends on correctly operated Redis and shared configuration. |
| Envoy Proxy | Open-source high-performance proxy with traffic-management, health checking and load-balancing primitives; commonly used as an infrastructure data plane. | Building a full API gateway requires configuration/control plane, authn/authz, rate-limit service, observability and operations. Not a turnkey managed API management service. |
| HAProxy Community | Open-source load balancer/proxy with health checks, routing and traffic management. | Primarily a proxy/load-balancer building block; API consumer lifecycle, developer portal, API product analytics and centralized quota management require additional components. |

**Distributed rate-limit warning**
- Local rate-limit counters on each gateway replica do not enforce one global quota. Apache APISIX explicitly notes that local counters are independent per node; Redis-backed policies share quotas across nodes.
- Shared Redis becomes a critical dependency and must itself be redundant, capacity-tested and monitored. Network round trips and Redis saturation can affect gateway latency and availability.
- IP-based throttling is not equivalent to per-user quotas: mobile carrier NAT and shared Wi-Fi can group unrelated users behind one public IP. Authenticated quotas should use stable verified consumer identities, with coarse IP limits as an additional defense.
- A 429 response and Retry-After behavior should be tested, and clients must use bounded exponential backoff with jitter. Retry storms can make a traffic incident worse.

### Load balancing, health checks and DNS traffic routing

| Provider | Published terms / feature evidence | Qualification |
|---|---|---|
| Cloudflare Load Balancing | Managed pools, health monitors, endpoint failover and latency/geographic routing. Product is an add-on; pricing is exposed in dashboard, and documentation describes metered usage. Cloudflare billing documentation says load-balanced hostname DNS queries have the first 500K included, then are metered. | Not a free default-plan load balancer. Distinguish ordinary free authoritative DNS from paid Load Balancing. |
| AWS Elastic Load Balancing | Application Load Balancer, Network Load Balancer and other options are billed by hours/capacity/data processing. New AWS customer Free Tier provides 750 shared hours/month for Classic/Application Load Balancers, 15GB Classic processing and 15 ALB LCUs; new-customer Free Plan is time-limited and credits expire. | Trial/free-tier allowance, not permanent-free high-availability load balancing. Public IPv4 and data transfer can add cost. |
| Google Cloud Load Balancing | Global forwarding rules: first five cost $0.025/hour; each additional rule $0.01/hour; regional processing and data transfer may add charges. | Paid service; no permanent-free load-balancer allowance verified. |
| Traefik / Envoy / HAProxy | Self-managed reverse proxy and load-balancing software; health checks and routing can be operated on infrastructure the customer controls. | No vendor license fee for OSS, but compute, networking, monitoring, failover design and operations are not free. A single proxy instance remains a single point of failure. |

### Cloudflare free security controls are not a complete API gateway

- Cloudflare Free rate-limiting rules allow one rule, path/verified-bot fields, IP counting and a 10-second mitigation timeout. This is useful as a narrow coarse protection layer, not a complete per-user quota manager or advanced API gateway.
- Cloudflare API Shield is described as an Enterprise-only paid add-on for most features. The Free plan's schema profile allowance is limited (100 saved endpoints, 5 uploaded schemas, 200 KiB combined enabled schema size and Block-only action), but this does not make the full API Shield product free.
- Cloudflare Load Balancing is a separately priced add-on. Free DNS and edge network presence do not imply free origin health-check failover or multi-origin load balancing.
- Cloudflare Workers Free has 100K requests/day and 10ms CPU/invocation; that limit must be assessed independently from WAF rule limits, API Shield entitlement and load-balancer billing.

### D33 fallback, commercial-use and 1M-user assessment

- **License-free gateway candidates:** Apache APISIX, Kong Gateway OSS, Tyk Gateway Community, Traefik, Envoy and HAProxy. These are software-license candidates, not free hosted providers. Their actual commercial-use rights must be checked against each exact component, plugin and dependency license; APISIX is Apache 2.0, Kong repo is Apache 2.0, and Tyk Community is described as MPL 2.0.
- **Managed API gateway:** AWS API Gateway has a new-customer 12-month allowance; Kong Konnect is a 30-day no-card trial; Tyk Cloud is 48-hour trial; Apigee is 60-day evaluation; Azure API Center is 90-day non-production. None is a permanent-free managed production API gateway fallback.
- **Traffic edge:** Cloudflare Free provides only a limited rate-limiting rule and Workers request allowance. Full API Shield and Load Balancing are paid/entitlement-restricted products.
- **Load balancing:** AWS and Google Cloud load balancers are usage-priced after applicable temporary allowances; Cloudflare Load Balancing is a paid add-on. OSS proxies can avoid vendor license charges but not infrastructure/operations costs.
- **1M users:** 1M users is not a useful gateway sizing input by itself. Required measurements include average and peak RPS, burst size, payload sizes, WebSocket concurrency, TLS handshakes, regional distribution, authenticated identity cardinality, upstream fan-out, retries, cache hit ratio and backend saturation. None of the reviewed free tiers proves 1M registered users, 1M MAU, 1M DAU or 1M concurrent sessions.
- No gateway was deployed, no DNS or routing record was changed, no rate limit was configured, no account or key was created, no load test was run, and no staging or production system was touched.

**D33 status: MANAGED API GATEWAYS, OPEN-SOURCE GATEWAYS, RATE LIMITING, LOAD BALANCING AND TRAFFIC ROUTING DOCUMENTED — PERMANENT-FREE SELF-MANAGED SOFTWARE OPTIONS IDENTIFIED — MANAGED FREE OFFERS CLASSIFIED AS LIMITED/TRIAL/TIME-BOUND — NO FREE MANAGED 1M-USER GATEWAY OR LOAD-BALANCER CAPACITY VERIFIED — DISTRIBUTED RATE LIMITS, HA AND FAILOVER NOT TESTED.**

**D33 primary references**
- AWS API Gateway pricing/free-tier: https://aws.amazon.com/api-gateway/pricing/
- AWS API Gateway throttling: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
- AWS API Gateway quotas: https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html
- Kong Konnect pricing: https://konghq.com/pricing
- Kong Gateway OSS license: https://github.com/Kong/kong/blob/master/LICENSE
- Tyk pricing and Community edition: https://tyk.io/pricing/
- Apache APISIX project: https://apisix.apache.org/
- APISIX limit-req plugin: https://apisix.apache.org/docs/apisix/plugins/limit-req/
- APISIX limit-count plugin: https://apisix.apache.org/docs/apisix/plugins/limit-count/
- APISIX rate-limit design: https://apisix.apache.org/learning-center/api-gateway-rate-limiting/
- Traefik rate-limit middleware: https://doc.traefik.io/traefik/reference/routing-configuration/http/middlewares/ratelimit/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare rate-limiting rules and plan limits: https://developers.cloudflare.com/waf/rate-limiting-rules/
- Cloudflare API Shield plans: https://developers.cloudflare.com/api-shield/plans/
- Cloudflare Load Balancing: https://developers.cloudflare.com/load-balancing/
- Cloudflare billing/load-balanced DNS queries: https://developers.cloudflare.com/billing/understand/how-charges-accrue/
- AWS Elastic Load Balancing pricing: https://aws.amazon.com/elasticloadbalancing/pricing/
- Google Cloud Load Balancing pricing: https://cloud.google.com/load-balancing/pricing
- Google Apigee pricing: https://cloud.google.com/apigee/pricing
- Azure API Management pricing: https://azure.microsoft.com/en-us/pricing/details/api-management/



## D34 — Database connection pooling, database proxies and caching providers

**Scope:** Provider research only. This addendum records hosted poolers, open-source PostgreSQL poolers, managed cache services and cache software. It does not select a production stack or change application code, database configuration, secrets, staging or production.

### PostgreSQL connection pooling and managed database poolers

- **Supabase Supavisor shared pooler** — Supabase documents the shared pooler as multi-tenant and available on every project; it is intended for applications whose clients create many short-lived connections, including serverless and horizontally scaled workloads. The dedicated PgBouncer pooler is available on Pro and above, so it is not a permanent-free fallback. Supabase distinguishes *client connections* accepted by the pooler from *backend connections* opened to Postgres; the latter are governed by the configured pool size and database compute limits. Do not interpret a large client-connection ceiling as equivalent database query capacity. Exact effective limits must be checked against the selected plan and compute size.
- **Neon built-in PgBouncer pooler** — Neon provides a pooled endpoint using PgBouncer in transaction mode. Current Neon documentation states up to 10,000 client connections to the pooler, while backend connections remain bounded by the compute's Postgres `max_connections`; the default pool size is 90% of that limit per user/database pool. The pooler queues when backend capacity is exhausted. Transaction pooling does not support all session-bound PostgreSQL features, including session-level `SET`, `LISTEN/NOTIFY`, persistent temporary tables, SQL-level prepared statements and session advisory locks. Free-plan compute, storage, scale-to-zero and usage limits remain separate from the pooler's client ceiling.
- **AWS RDS Proxy** — Commercial managed proxy for supported RDS/Aurora engines. Pricing is based on underlying provisioned vCPU-hours or Aurora Serverless ACU-hours; additional interface endpoints can add charges. It is not a free-tier production fallback.
- **Google Cloud SQL Auth Proxy** — Useful secure connection/authentication transport, but it is not itself a general-purpose connection pooler. Do not list it as a PgBouncer-equivalent substitute; pair it with application-side pooling or a separate pooler where needed.

### Self-managed PostgreSQL pooler and proxy candidates

- **PgBouncer** — Open-source PostgreSQL connection pooler. Supports session, transaction and statement pooling. Transaction pooling can multiply client concurrency over a smaller server-connection pool, but it breaks or constrains session-scoped features; validate driver/ORM behavior, prepared statements, temporary tables, advisory locks and session settings before use.
- **PgCat** — MIT-licensed open-source PostgreSQL pooler/proxy. Project documentation describes transaction and session pooling, read-query balancing across replicas, health checks, failover routing, sharding and Prometheus statistics. These capabilities require an appropriately designed and operated database cluster; a proxy cannot create replica capacity or repair a single undersized primary by itself.
- **Odyssey** — BSD-3-Clause open-source, multi-threaded PostgreSQL connection pooler and request router. Supports transaction/session pooling, per-user/database pool rules, TLS and authentication integrations. It is a self-managed software candidate, not a hosted free service.
- These software options have no provider-imposed SaaS quota, but their actual limits are determined by host CPU/RAM/network, file descriptors, TLS/auth overhead, pool configuration and the database's own connection/query limits. Self-management also creates patching, monitoring, redundancy and on-call obligations.

### Managed Redis-compatible cache providers

- **Upstash Redis Free** — Official pricing/docs currently list $0/month, no credit card required, one database, 250 MB data, 500,000 commands/month, 10 GB monthly bandwidth and a published maximum of 10,000 commands/second. This is a useful development or tightly bounded low-volume service, not evidence of capacity for 1M users. Crossing free limits requires a paid plan; budget/rate-limit behavior on paid PAYG is a separate billing control, not a free-tier guarantee.
- **Redis Cloud Essentials Free** — Redis currently advertises an always-free shared database up to 30 MB. The subscription documentation lists 30 concurrent connections for the free tier. Redis describes it as suitable for learning and prototypes; paid tiers add larger memory, backups and availability features. Do not qualify this as a production fallback for a large public application.
- **Cloudflare Workers KV** — Free Workers usage currently includes 100,000 reads/day, 1,000 writes/day, 1,000 deletes/day and 1 GB stored data. A single key is limited to one write per second; KV is eventually consistent and designed for globally distributed reads, not strongly consistent mutable session state or a general Redis replacement. Exceeding a free daily operation limit causes further operations of that type to fail. Paid plan operations are metered.
- **Cloudflare Cache API / CDN cache** — Treat as an HTTP response/object caching layer with cache-control and edge behavior, not a durable Redis database or authoritative session store. Cache eviction and revalidation mean the origin must remain correct when an object is absent or stale.
- No claim is made that these providers' free tiers offer guaranteed SLA, multi-region HA, unlimited concurrency, or a permanent-free 1M-user service. Region availability, data residency, data processing terms and plan changes must be reconfirmed before procurement.

### Self-managed cache software candidates

- **Redis Open Source / Valkey** — Redis-compatible in-memory data structures suitable for cache, counters, rate limits, ephemeral coordination and selected queue patterns. Valkey is an open-source Redis-compatible alternative under the Linux Foundation. Self-managed deployments require capacity planning, authentication/TLS, network isolation, persistence policy, backups, replication/sentinel or cluster operations, upgrades and failover drills. Software license cost does not make compute, storage or operations free.
- **Memcached** — Open-source distributed in-memory object cache. Servers are independent: the system does not provide built-in replication or cross-node synchronization. It uses expiration and LRU-style eviction, so cache misses and evictions are normal and the database/origin must be able to serve them. It is appropriate for disposable cached query/render results, not durable state.
- **Dragonfly** — Redis/Memcached-compatible in-memory data store software candidate. Treat self-hosted operation as infrastructure with memory, persistence, replication and recovery costs; no permanent-free hosted production quota is assumed in this registry without a verified offer.

### Cache semantics and failure behavior that must be evaluated

- **TTL and eviction:** define maximum staleness and TTL per data class; test memory-pressure eviction and cold-cache behavior. Never treat a cache as the sole copy of account, game, rating, payment or security-critical records.
- **Consistency and invalidation:** specify write-through, write-around or cache-aside behavior; invalidate or version keys after authoritative writes. Eventual consistency can return stale values. Use short TTLs or versioned keys for frequently changing rankings and profiles.
- **Persistence and recovery:** Redis-compatible persistence is configuration/provider/plan-specific. Confirm snapshots/AOF, restore points, backup retention, replication mode, RPO/RTO and failover behavior. Memcached is intentionally disposable and has no built-in replication.
- **Security:** require TLS in transit where supported, private networking or strict IP allowlists, least-privilege credentials, secret rotation, encryption-at-rest confirmation, and no direct public exposure. Cache keys must not leak sensitive user data.
- **Stampede and outage control:** use request coalescing, jittered TTLs, bounded retries, circuit breakers and origin protection. A cache outage must degrade safely rather than trigger a thundering herd against Postgres.
- **Multi-tenant isolation:** include tenant/user namespace boundaries in keys, avoid cross-user cache leakage, and test authorization after cache hits—not only on cache misses.

### D34 fallback, commercial-use and 1M-user assessment

- **Database pooling candidate count:** at least two credible open-source alternatives exist (PgBouncer and PgCat; Odyssey is an additional candidate). Hosted pooler choices include Supabase Supavisor and Neon PgBouncer, but their free database compute/connection quotas remain binding. AWS RDS Proxy is paid.
- **Cache candidate count:** multiple software candidates exist (Valkey/Redis, Memcached, Dragonfly) and multiple managed free tiers exist (Upstash Redis Free, Redis Cloud Essentials Free, Cloudflare Workers KV). They are not interchangeable: Redis-compatible command semantics, KV consistency, cache persistence, region and operation limits differ.
- **Free-tier qualification:** Upstash and Redis Cloud provide useful permanent-free entry points but their published caps are far below evidence needed to qualify as the primary cache for 1M users. Cloudflare KV free daily limits are similarly unsuitable as a high-write shared cache. Open-source software is license-free but needs paid or donated compute and operations; it is not a hosted free fallback.
- **1M-user model:** registered users do not equal concurrent DB connections or cache operations. Qualification requires measured DAU/MAU, peak authenticated sessions, peak API RPS, read/write mix, cacheable-request ratio, commands per request, object size, key cardinality, hot-key distribution, TTL/eviction rate, p95/p99 latency, database pool wait time, replica lag and cold-cache origin load. Load-test at forecast peak plus headroom and test cache/database provider failure.
- **Capacity conclusion:** no permanent-free managed pooler/cache combination is verified here as production-qualified for 1M registered users. A pooler reduces connection churn; it does not increase database CPU, IOPS, storage, query throughput or transaction capacity. A cache reduces selected origin reads only when hit ratio and invalidation behavior are proven. 1M-user support remains **UNVERIFIED** until workload assumptions, measured tests, paid-cost envelope and recovery objectives are approved.

**D34 primary references**
- Supabase pooling and limits: https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits
- Neon connection pooling: https://neon.com/docs/connect/connection-pooling
- Neon pooled vs direct connection guidance: https://neon.com/docs/connect/choose-connection
- PgBouncer pooling modes and compatibility: https://www.pgbouncer.org/features
- PgCat project and license/features: https://github.com/postgresml/pgcat
- Odyssey project and license/features: https://github.com/yandex/odyssey
- AWS RDS Proxy pricing: https://aws.amazon.com/rds/proxy/pricing/
- Upstash Redis billing and free limits: https://upstash.com/docs/redis/overall/billing
- Upstash Redis pricing: https://upstash.com/pricing/redis
- Redis Cloud pricing: https://redis.io/pricing/
- Redis Cloud subscription limits: https://redis.io/docs/latest/operate/rc/subscriptions/
- Cloudflare Workers KV limits: https://developers.cloudflare.com/kv/platform/limits/
- Cloudflare Workers KV pricing: https://developers.cloudflare.com/kv/platform/pricing/
- Memcached overview: https://docs.memcached.org/
- Memcached cache invalidation: https://docs.memcached.org/userguide/
- PgCat project details: https://pgcat.org/
- Odyssey documentation: https://pg-odyssey.tech/

**D34 status: RESEARCHED AND DOCUMENTED. No application code, accounts, credentials, billing, staging or production resources changed.**


## D35 — Object storage, file uploads, image hosting and media delivery providers

**Scope:** Provider research only. This addendum covers binary/object storage, application file storage, image/video transformation and delivery, and backup/archive candidates. It does not select a production vendor or modify application code, storage buckets, accounts, credentials, billing, staging or production.

### S3-compatible and general-purpose object storage

- **Cloudflare R2** — S3-compatible object storage with no internet egress charge. Current Standard free allowance: 10 GB-month storage, 1 million Class A operations and 10 million Class B operations monthly; deletes, bucket deletes and multipart aborts are listed as free operations. Standard paid pricing currently lists $0.015/GB-month through Dec 31, 2026 for existing/new subscriptions before the announced change; new subscriptions on/after Jan 1, 2027 use $0.0185/GB-month. Class A is $4.50/million and Class B $0.36/million; egress remains free. Infrequent Access has separate retrieval/minimum-duration charges and is not covered by the Standard free allowance. R2 is a strong free-quota candidate for low-volume object storage, but its free allowance is not 1M-user capacity proof. Confirm payment-method requirements for account activation and billing safeguards before treating it as a no-card option.
- **Backblaze B2** — S3-compatible object storage. First 10 GB stored is always free; pay-as-you-go pricing starts at $6.95/TB/month. Egress up to 3x average monthly storage is free; beyond that, standard overage is $0.01/GB, while many CDN/compute partner paths may qualify for free egress. Class A/B/C API calls are free for PAYG; Class D has a small charge after the daily allowance. Useful second object-store candidate and backup target; it is not an unlimited free service. Region-specific prices and partner egress terms must be checked.
- **Google Cloud Storage** — Always Free allowance is 5 GB-month Standard storage, 5,000 Class A operations and 50,000 Class B operations per month, plus 100 GB/month outbound transfer from selected North American regions only. The free storage allowance applies only to US-WEST1, US-CENTRAL1 and US-EAST1; it is not a Manila/Asia free-region allocation. Billing account and overage exposure make it unsuitable for a strict no-card requirement unless eligibility and billing controls are independently confirmed.
- **Amazon S3** — Mature object-storage service with lifecycle tiers, versioning, replication and extensive integrations. Free-tier eligibility is time/offer-dependent for new customers and must not be treated as permanent free storage. Requests, retrieval, transfer, replication and minimum-duration rules vary by storage class. Keep as commercial production candidate, not a no-card permanent-free fallback.
- **Bunny Storage** — Pay-as-you-go, not free: Standard HDD starts at $0.01/GB per region, with a $1 monthly minimum; traffic from storage to Bunny CDN and API egress are advertised free, but CDN public delivery bandwidth is charged separately. Replication to multiple regions multiplies storage cost. Candidate for predictable low-cost delivery, not free tier.
- **Wasabi Hot Cloud Storage** — APAC published price is $7.99/TB/month, with no separate egress/API fees subject to policy. However, PAYG has a 1 TB monthly minimum and a 90-day minimum storage duration; deleted objects inside the retention period can still be billed. Not economical for tiny volumes and not a free fallback.

### Application-integrated file storage and backend platforms

- **Supabase Storage** — Free plan includes 1 GB object storage; global upload file-size limit on Free is capped at 50 MB. Pro/Team list 100 GB included storage, with overage at $0.0213/GB-month. Image transformations incur separate charges. Storage bandwidth/egress quotas are separate from stored GB and must be checked for the chosen plan. Useful integrated option for small files and authenticated app assets, but a 1 GB free quota is not a production media library for 1M users.
- **Firebase Cloud Storage** — Important plan change: Firebase Storage requires the pay-as-you-go Blaze plan, including for newly created default buckets; no-cost GCS usage may still apply within eligible limits, but Spark projects cannot access Storage buckets. Therefore it does not satisfy a strict no-billing-profile/no-card requirement even when actual usage is within a no-cost allowance.
- **Google Cloud Storage Always Free** — Can be used directly as object storage, but only the listed US regions receive the Always Free storage/operation allowance. It is a separate evaluation from Firebase Storage; Firebase's Blaze requirement still applies to Firebase Storage access.
- **Supabase and Firebase are application-integrated storage products, not independent backup copies by default.** A provider outage, project suspension or account issue can affect both app APIs and file delivery if the same project is used for everything. Independent object-store backups and restore tests remain separate requirements.

### Image transformation, video processing and media delivery

- **ImageKit Forever Free** — Official plan lists 20 GB monthly bandwidth, 3 GB DAM storage, 500 video units/month, 650 extension units/month, two users and 500 cache purge requests/month. If a monthly allowance is exhausted, the related free functionality stops until reset; paid Lite starts at $9/month plus usage, with bandwidth/storage overage. Strong low-traffic image/media optimization candidate, but 20 GB bandwidth and 3 GB storage are far below a 1M-user guarantee.
- **Cloudinary Free** — $0 forever, no credit card required; current pricing page lists 25 monthly credits, 3 users/one account, image and video APIs, transformations, transcoding/adaptive streaming and CDN delivery. One credit can be used as 1 GB managed storage, 1 GB image bandwidth or 1,000 transformations (video delivery has a different credit ratio). The monthly credit pool is shared across services, so it is not 25 GB of storage plus 25 GB bandwidth plus transformations. Appropriate for evaluation/small workloads, not a 1M-user media plan.
- **Bunny CDN + Bunny Storage** — Paid usage-based combination; Storage-to-CDN origin traffic is advertised free, but end-user CDN bandwidth is billed by region. Standard Asia/Oceania CDN pricing is currently $0.03/GB and account monthly minimum is $1. Useful commercial candidate where delivery costs can be forecast.
- **Cloudflare R2 + Cloudflare CDN/Workers** — R2 egress is free, but transformation/compute, cache behavior, Workers usage and image-processing features have separate plan/usage rules. R2 alone does not resize, transcode, moderate or optimize uploaded media; treat processing as a separate provider/workload.
- **Cloudinary and ImageKit are media management/transformation platforms, not substitutes for a generic immutable backup service.** Confirm original-file retention, version history, export options, asset deletion recovery, transformation limits and delivery behavior before relying on them as the only copy.

### Upload workflow, security and operational controls

- Prefer direct-to-object-storage uploads using short-lived signed upload URLs or scoped upload tokens. Keep permanent service credentials server-side; never embed account-wide S3 keys in Android/web clients.
- Validate authorization before issuing an upload token. Enforce per-user and per-tenant quotas, file count, byte size, MIME allowlists, extension/content-type consistency, and generated object keys. Do not trust client filenames or declared MIME types.
- Use multipart/resumable uploads for large or unstable mobile connections; test pause/resume, duplicate completion, expired signatures, abandoned multipart cleanup and checksum verification.
- Quarantine untrusted uploads until malware/content inspection completes. Use image decoding/re-encoding and metadata stripping where appropriate; reject malformed files and decompression bombs. Keep original files private until moderation and authorization are complete.
- Separate public assets from private user documents. Private downloads should use authenticated access or short-lived signed URLs; test object-level authorization and cross-tenant isolation.
- Configure lifecycle/retention policies, versioning or object lock where required, deletion policies, encryption, access logs, audit trails, key rotation, CORS and CDN cache invalidation. A lifecycle rule is not a backup.
- Define recovery objectives: RPO/RTO, retention window, immutable/off-account backup, restore frequency, checksum verification and recovery ownership. Cross-provider copies should not share the same account credentials or deletion blast radius.
- Confirm region, replication topology, data residency, contractual data-processing terms and cross-border transfer implications before storing personal documents or identity-related uploads.

### D35 fallback, commercial-use and 1M-user assessment

- **Object-storage candidates:** Cloudflare R2, Backblaze B2, Google Cloud Storage and Amazon S3 are credible object-storage services; Bunny Storage and Wasabi are additional low-cost commercial candidates. R2 and B2 each publish a small permanent/free allowance, but payment method, account eligibility, region and quota conditions must be verified. Google free storage is region-limited and S3 free offers are time-limited/eligibility-bound.
- **Application file storage candidates:** Supabase Storage and Firebase Storage are integrated alternatives, but Supabase Free is only 1 GB and Firebase now requires Blaze billing. Neither proves a no-card 1M-user storage path.
- **Media transformation candidates:** ImageKit and Cloudinary publish permanent free entry tiers, but their bandwidth/credit limits are low. Bunny is a paid delivery candidate. Do not count the same provider's storage and CDN bandwidth as separate free allowances unless the pricing explicitly says so.
- **Fallback independence:** two brand names do not guarantee independent recovery. A primary and fallback should use separate credentials, separate account/project boundaries, documented object replication or backup jobs, checksum reconciliation, and a tested restore path. CDN cache is not a backup; cross-region replication within one provider is not a cross-provider backup.
- **1M-user model:** registered users do not define storage demand. Model active uploaders/day, files/user, average and p95 file size, daily upload GB, retained GB, read/download GB, request count, image variants per upload, video minutes/transcodes, cache hit ratio, hot-object skew, geographic distribution, deletion/retention and backup multiplier. Calculate both monthly storage and delivery egress. A profile-avatar-heavy app and a video-heavy app have radically different costs.
- **Capacity conclusion:** no provider free tier listed here is proven to cover production storage and delivery for 1M users. R2's egress-free model and B2's first-10-GB/free-3x-egress offer are useful low-cost candidates, not proof of unlimited throughput or free scale. 1M-user qualification remains **UNVERIFIED** until representative upload/download load tests, region/latency checks, backup/restore drills, quota-exhaustion tests and a monthly cost envelope are completed.

**D35 primary references**
- Cloudflare R2 pricing, free tier and announced 2027 price change: https://developers.cloudflare.com/r2/pricing/
- Cloudflare R2 limits: https://developers.cloudflare.com/r2/platform/limits/
- Backblaze B2 pricing, 10 GB free and 3x egress: https://www.backblaze.com/cloud-storage/pricing
- Supabase Storage pricing: https://supabase.com/docs/guides/storage/pricing
- Supabase upload limits: https://supabase.com/docs/guides/storage/uploads/file-limits
- Supabase bandwidth and egress: https://supabase.com/docs/guides/storage/serving/bandwidth-and-storage
- Google Cloud Storage pricing and Always Free regional limits: https://cloud.google.com/storage/pricing
- Firebase Storage Blaze requirement: https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
- Bunny Storage pricing: https://bunny.net/pricing/storage/
- Bunny CDN regional pricing: https://bunny.net/pricing/cdn/
- Wasabi pricing and APAC minimums: https://wasabi.com/pricing/faq
- ImageKit Forever Free limits and plans: https://imagekit.io/plans/
- ImageKit free-plan quota exhaustion behavior: https://imagekit.io/docs/how-pricing-works
- Cloudinary free plan and monthly credits: https://cloudinary.com/pricing
- Amazon S3 pricing: https://aws.amazon.com/s3/pricing/

**D35 status: RESEARCHED AND DOCUMENTED. No application code, accounts, credentials, billing, staging or production resources changed.**


## D36 — Background jobs, task queues, scheduled jobs, workflow engines and event streaming

**Scope:** Provider research only. This addendum separates simple asynchronous message delivery, durable background execution, scheduled triggers, multi-step workflow orchestration and high-volume event streaming. These are related but not interchangeable categories. No application code, queue, account, billing, staging or production resource is changed.

### Managed message queues and asynchronous delivery

- **Cloudflare Queues** — Workers Free currently includes 10,000 queue operations/day, 10,000 queues/account and 24-hour message retention. Paid Workers includes 1 million operations/month, then $0.40 per additional million; default retention is 4 days and can be configured up to 14 days. A normal message lifecycle generally costs three operations (write, read, delete); retries add reads, and dead-letter writes add operations. Message size is 128 KB, max retry count 100, max consumer batch 100, max per-queue throughput 5,000 messages/second, max backlog 25 GB and up to 250 concurrent push consumer invocations. These technical ceilings do not mean the free allowance covers sustained production load. A message can expire and be deleted when retention is reached; free retention is particularly short.
- **Upstash QStash** — Managed HTTP message delivery, schedules, retries, topics and DLQ. Free plan lists 1,000 messages/day, 50 GB/month bandwidth, 1 MB max message, 10 active schedules, 10 queues and max parallelism 10. Each delivery attempt is billed as a message, so retries and topic fan-out multiply consumption. Free maximum delay is 7 days and DLQ retention is 3 days. PAYG is $1/100K messages, has unlimited daily message quota, up to 1-year delay and 7-day DLQ retention, but this is paid usage—not a permanent-free scale tier. QStash accepts requests and smooths delivery using parallelism; downstream delivery can be delayed rather than immediately executed.
- **Amazon SQS** — Commercial managed queue with Standard and FIFO semantics, visibility timeout, redrive/DLQ and retention configurable up to 14 days. AWS Free Tier eligibility and allowances are account/offer/time dependent; do not treat SQS as a permanent-free no-card service. Standard queues provide at-least-once delivery and may deliver duplicates or out of order; FIFO queues add ordering/deduplication constraints and throughput/pricing considerations. Consumers must still be idempotent.
- **Google Cloud Pub/Sub** — Managed messaging/event delivery with subscription models and at-least-once delivery by default; exactly-once delivery is an optional feature with regional/operational constraints, not a general guarantee for arbitrary downstream side effects. Free usage/credits and billing-account requirements are subject to current Google Cloud terms; not qualified here as a permanent no-card production queue.
- **RabbitMQ** — Self-managed broker software, core server licensed MPL-2.0 (with some components under other licenses). Supports work queues, acknowledgements, routing exchanges, dead-letter exchanges, TTL, priorities and quorum queues. No hosted provider quota is implied by the software license; compute, disk, replication, monitoring and operations are paid/managed separately.
- **NATS JetStream** — Self-managed event/messaging system; NATS server is Apache 2.0. JetStream adds persistence, replay, consumer acknowledgements, retention policies and replication. Core NATS pub/sub and JetStream persistence are distinct behaviors. A single-node setup is not HA; clustered replicas need independent nodes and durable storage.

### Managed durable background-job and workflow platforms

- **Inngest Cloud Free** — No credit card required; currently 50,000 executions/month, 500,000 events/month, 5 concurrent steps, queue depth 100,000, maximum event size 256 KiB, up to 3 workers and 24-hour trace/log history. A function run plus each step counts as an execution; multi-step workflows therefore consume more than one execution per run. Free maximum run length is 30 days including sleeps/waits. Free tier is a useful starting allowance, but five concurrent steps and 50k executions/month are not a 1M-user workload qualification.
- **Trigger.dev Cloud Free** — No credit card required; $5/month free compute credits, 20 concurrent runs, up to 10 schedules, unlimited task definitions, five team members, development and production environments, and one-day log/query retention. Execution is charged by compute time and run invocation; when the $5 credit is exhausted, Free tasks stop until upgrade. API limit is 1,500 requests/minute across plans in current pricing docs. The platform is Apache 2.0 open source and can be self-hosted, but self-hosting transfers infrastructure, database, queue, deployment, observability and on-call costs to the operator.
- **Upstash Workflow** — Durable serverless workflows built on QStash. Free plan currently includes 1,000 steps/day, max 10 concurrent steps, 1 MB max message, 50 GB monthly bandwidth, up to 7-day sleep and 3-day DLQ retention. Each executed step counts; retries and parallel steps can increase consumption. When the daily limit is reached, step execution errors/retries may occur and runs can ultimately fail into DLQ. It is not equivalent to a high-throughput general-purpose queue.
- **Cloudflare Workflows** — Available on Workers Free and Paid, with billing for steps and storage applying from August 10, 2026. Free plan lists 3,000 steps/day, 1 GB-month workflow state storage, 100,000 requests/day shared with Workers and 10 ms CPU per invocation; default state retention is 3 days. Paid includes 500,000 steps/month then $0.80 per additional 100,000, 1 GB-month storage included then $0.20/GB-month, and 10 million requests/month shared with Workers. Steps can wait without consuming CPU while idle, but state storage, invocations, CPU and steps are separate dimensions. Free state storage exhaustion causes new state writes to fail.
- **Temporal Cloud** — Durable workflow orchestration with workflow history, worker management and SLA options. Current offer advertises $150 credits for 90 days plus $5 usage credit monthly; this is a time-limited initial credit, not a permanent free tier. PAYG starts at $50 per million actions, plus active/retained storage charges. Self-hosted Temporal Server is a separate open-source software option; operators must supply persistent database, visibility store, workers, upgrades, HA and monitoring.
- **AWS Step Functions** — Managed state-machine orchestration with Standard and Express workflow classes. Paid usage model (state transitions or request/duration depending on workflow type); AWS free allowances are eligibility/offer-specific. It is a commercial candidate, not a permanent-free fallback. Standard and Express differ in execution duration, history and delivery semantics; validate workflow class against audit/history requirements.

### Scheduled jobs and cron-style providers

- **Cloudflare Cron Triggers** — Scheduler for Workers. Free Workers invocations are subject to the shared 100,000 requests/day allowance and cron invocation wall time up to 15 minutes. Schedules trigger an event; they are not a durable queue or workflow engine. If a job must survive a long process, use a durable queue/workflow or persist a run record and make the handler resumable.
- **Upstash QStash schedules** — Free plan includes up to 10 active schedules, and scheduled triggers count as messages/delivery attempts. Free schedule quota and daily message quota are separate constraints; retries and repeated schedules consume message allowance.
- **Upstash Workflow schedules** — Free plan includes up to 1,000 active schedules and 1,000 steps/day; schedule triggers still produce workflow work and do not remove step limits.
- **Trigger.dev schedules** — Free plan includes 10 schedules and $5 monthly compute credits; schedule count does not represent unlimited free execution.
- **Inngest cron/event triggers** — Scheduling consumes function executions and concurrency/queue capacity under the selected plan. Evaluate executions/month and event ingestion, not only the number of cron expressions.
- **Self-managed cron** — Linux cron/systemd timers and application scheduler libraries have no SaaS quota, but a single host scheduler is not HA. Add persistent run state, distributed locking/leases, missed-run recovery, timezone/DST policy, jitter, overlap prevention and alerting. Never assume an ephemeral web instance will remain alive to execute a schedule.

### Event streaming and durable log candidates

- **Apache Kafka** — Apache 2.0 licensed distributed event streaming platform. Topics, partitions, consumer groups, offsets and retention provide replayable ordered logs within a partition. Requires broker storage, replication, controller quorum, capacity planning, monitoring, upgrades and operational expertise. Kafka is not a simple task queue replacement: consumer lag, partition ordering, retention and replay semantics need explicit design.
- **Redpanda Community Edition** — Current Community Edition is free for internal business use, including production, up to 50 aggregate cores across all clusters/environments/regions in the legal entity. It is governed by Redpanda Community Edition License, not OSI-approved open source; it prohibits offering Redpanda as a competing commercial streaming/queuing service and has no support/SLA. Enterprise features and >50 cores require paid subscription or trial. Do not confuse historical BSL documentation with the current license terms.
- **Confluent Cloud** — Managed Kafka service. New signup credits are time-limited and should be treated as trial/introductory credits, not permanent free. Apache Kafka remains Apache 2.0, but some Confluent Platform components use the source-available Confluent Community License and enterprise terms. Review each component's license before embedding it in a commercial SaaS.
- **NATS JetStream** — Lightweight alternative for persistent streams and messaging where its retention, consumer and replication model fits. Apache 2.0 server; self-managed infrastructure and HA operations still required.
- **Amazon Kinesis Data Streams** — Managed event-stream service with shard-based capacity and retention/pricing. Treat as paid commercial infrastructure; AWS free-tier availability is offer-dependent and does not establish a permanent free event-stream service.
- **Redpanda Cloud / managed Kafka providers** — Managed operations reduce broker administration but are paid or credit/trial-based. Free trial capacity must not be recorded as permanent-free fallback.

### Delivery guarantees, retries and failure controls

- **At-least-once is the safe default assumption.** A worker may complete a side effect and crash before acknowledging the message, causing redelivery. Every job handler must be idempotent, use a stable job/event ID, and protect side effects with unique constraints or idempotency keys.
- **Exactly-once claims are bounded.** Broker-level deduplication or transactional processing does not automatically make external HTTP calls, email sends, payment actions or database writes exactly once. Define the transactional boundary and reconcile external side effects.
- **Visibility timeout / acknowledgement:** queue visibility or lease duration must exceed normal processing duration or be renewed. Acknowledgement happens only after durable side effects; poison messages move to DLQ after bounded retries.
- **Retry policy:** exponential backoff with jitter, max attempts, retryable/non-retryable classification, circuit breaking and a DLQ replay procedure. Do not create infinite retry storms.
- **Ordering:** Standard queues and parallel consumers may reorder work. FIFO/partition ordering reduces parallelism and requires partition/group-key design. Ordering is usually scoped to a group/partition, not global.
- **Backpressure:** define max concurrency, batch size, queue depth alerts, producer throttling and downstream DB/API budgets. Queue throughput is not the same as completed business transactions per second.
- **Durability:** verify message persistence, replication factor, acknowledgement mode, retention, backup/export and restore. In-memory queues alone are not durable job ledgers.
- **Scheduling correctness:** define timezone, DST behavior, duplicate/missed run handling, overlap prevention, late execution tolerance and recovery after scheduler outage.
- **Observability:** measure queue age, oldest message, enqueue/dequeue rates, retry/DLQ count, worker saturation, processing duration p50/p95/p99, execution failures, schedule lag and event consumer lag. Keep correlation IDs across event, job, workflow and user request.

### D36 fallback, commercial-use and 1M-user assessment

- **Managed queue candidates:** Cloudflare Queues and Upstash QStash offer permanent-free entry tiers with published daily limits; AWS SQS and Google Pub/Sub are mature paid candidates with account/offer-specific no-cost allowances. No two free managed queues here are qualified as independent production fallbacks for sustained 1M-user load. A provider fallback also requires compatible message formats, replay state, DLQ handling, idempotency and tested failover—not simply a second account.
- **Workflow candidates:** Inngest and Trigger.dev provide no-card free entry tiers with low concurrency/credits; Upstash Workflow and Cloudflare Workflows have daily step/state limits. Temporal Cloud credits are time-limited. Self-hosted Temporal and Trigger.dev are software choices but not zero-cost hosted operations.
- **Streaming candidates:** Apache Kafka and NATS JetStream are Apache-licensed software; Redpanda Community Edition has a 50-core cap and use restrictions. Managed Confluent/AWS services are commercial candidates. Software license-free does not mean free compute, durable disks, network, backups or 24/7 operations.
- **1M-user workload model:** users are not queue messages. Model events/user/day, jobs/user/day, steps/job, fan-out endpoints, retries, average/p95 payload bytes, peak enqueue rate, worker service time, concurrency, max backlog, retention, DLQ volume, schedule count, stream partition count, retention GB/day and consumer groups. A single user action can create multiple jobs, steps and events.
- **Capacity conclusion:** free allowances are suitable for prototypes, low-volume auxiliary tasks and bounded experiments. They are not evidence that a 1M-user production system can operate free. Qualification requires burst and sustained load tests, queue backlog drain tests, provider outage/failover drills, DLQ replay, duplicate delivery tests, schedule recovery tests, regional latency measurements and a paid-cost model. 1M-user readiness remains **UNVERIFIED**.

**D36 primary references**
- Cloudflare Queues pricing: https://developers.cloudflare.com/queues/platform/pricing/
- Cloudflare Queues limits: https://developers.cloudflare.com/queues/platform/limits/
- Cloudflare Workflows pricing: https://developers.cloudflare.com/workflows/reference/pricing/
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/
- Upstash QStash pricing: https://upstash.com/pricing/qstash
- Upstash Workflow pricing: https://upstash.com/pricing/workflow
- Upstash Workflow semantics: https://upstash.com/workflow
- Inngest pricing: https://www.inngest.com/pricing
- Inngest durable execution limits: https://www.inngest.com/docs/durable-execution/limits
- Trigger.dev pricing: https://trigger.dev/pricing/
- Temporal Cloud pricing: https://temporal.io/pricing
- Temporal open-source server: https://github.com/temporalio/temporal
- Amazon SQS pricing: https://aws.amazon.com/sqs/pricing/
- Google Cloud Pub/Sub pricing: https://cloud.google.com/pubsub/pricing
- RabbitMQ license: https://github.com/rabbitmq/rabbitmq-server/blob/main/LICENSE
- NATS server dependencies/licenses: https://github.com/nats-io/nats-server/blob/main/DEPENDENCIES.md
- Apache Kafka license: https://github.com/apache/kafka/blob/trunk/LICENSE
- Redpanda Community Edition license and limits: https://docs.redpanda.com/streaming/current/get-started/licensing/overview/
- Redpanda Community Edition license terms: https://docs.redpanda.com/streaming/current/get-started/licensing/redpanda-community-edition-license/
- Confluent Community License FAQ: https://www.confluent.io/confluent-community-license-faq/
- Amazon Kinesis Data Streams pricing: https://aws.amazon.com/kinesis/data-streams/pricing/

**D36 status: RESEARCHED AND DOCUMENTED. No application code, accounts, credentials, billing, staging or production resources changed.**


## D37 — Authentication, identity, OAuth/OIDC, passkeys, MFA and session providers

**Scope:** Provider research only. This addendum compares hosted identity platforms and self-managed identity software. It distinguishes MAU from MRU/DAU, user-pool pricing from SMS/SSO/API costs, and authentication from authorization. No identity provider is selected or integrated; no user accounts, credentials, secrets, staging or production settings are changed.

### Hosted authentication and customer identity platforms

- **WorkOS AuthKit** — Current official pricing advertises the first 1,000,000 monthly active users (MAUs) free, then $2,500/month per additional million. AuthKit includes email/password, passkeys, social login, passwordless email codes, session management, organizations, role-based permissions and MFA. Enterprise SSO and Directory Sync are billed separately per connection; custom domains and certain features may also be paid. This is the only reviewed managed offer with a published 1M-MAU free allowance, but it is not proof of unlimited authentication throughput, no-card eligibility, free enterprise SSO, or a free full application stack. Hosted AuthKit passkeys currently work through its hosted UI; WorkOS docs note no self-service passkey management screen for end users. Built-in hosted MFA uses TOTP, not SMS; SMS MFA is a separate API and currently US-phone-only. Confirm Philippines-specific phone/MFA needs before qualification.
- **Supabase Auth** — Free plan includes 50,000 MAUs, 50,000 third-party MAUs, social OAuth, email/password, OTP, OAuth 2.1 server, custom SMTP configuration and basic MFA (TOTP). Free projects pause after one week of inactivity; free plan excludes SAML SSO, advanced phone MFA, leaked-password protection, single-session enforcement and session timeout controls. Pro starts at $25/month and includes 100,000 MAUs, then $0.00325 per additional MAU. Advanced phone MFA is a separate add-on. Passkeys are documented as **experimental** as of December 2026, require recent client SDK versions and explicit opt-in; do not treat experimental support as a production-stable fallback. Supabase Auth uses JWTs and can integrate with Postgres Row Level Security.
- **Clerk Hobby** — Free plan includes 50,000 monthly retained users (MRUs) per application, not 50,000 MAUs. Clerk counts a retained user when they return at least 24 hours after signup; this metric is not directly comparable with MAU. Free includes social connections and core authentication/user-management features, but branding removal and production features such as MFA/enterprise SSO are plan-dependent. Pro starts at $20/month billed annually or $25 monthly and includes 50,000 MRUs, with published overage pricing. Verify the exact feature matrix for passkeys, MFA, organizations and custom domains before selection; do not infer feature entitlement from the user quota.
- **Auth0 Free** — Official FAQ lists up to 25,000 MAUs at $0 with no credit card required to create an account. Auth0 supports social and enterprise identity integrations; feature entitlement for MFA, passkeys, custom domains, organizations, Actions, attack protection and SSO differs by plan. Do not assume the free tier includes all production security features. Paid B2C Essentials pricing starts at $35/month at the listed entry tier; B2B pricing differs and higher volumes can require sales.
- **Amazon Cognito Lite / Essentials** — Current official pricing states a permanent free allowance of 10,000 direct/social MAUs per month per AWS account or organization for both Lite and Essentials. SAML/OIDC-federated users have a separate 50-MAU free allowance. Beyond the direct/social free allowance, Lite is tiered at $0.0055/MAU for the first paid band and $0.0046/MAU for the next band; Essentials is $0.015/MAU. Cognito Essentials supports passkeys, email OTP and refresh-token rotation; Lite has a more basic feature set. SMS for registration, recovery and MFA is billed separately through SNS; email is separately billed through SES. Plus has no free MAU allowance and costs $0.02/MAU at the published entry rate. The free MAU allowance is indefinite, but AWS account/billing setup and separate services mean this is not a strict no-card/no-billing guarantee.
- **Firebase Authentication / Identity Platform** — Firebase Spark (no-cost, no payment method required) currently limits most sign-in providers to 3,000 daily active users (DAUs); SAML/OIDC is limited to 2 DAUs. To use Identity Platform MAU pricing, the project must be on Blaze pay-as-you-go: up to 50,000 MAUs are no-cost, then graduated per-MAU charges; SAML/OIDC has 50 no-cost MAUs then $0.015/MAU. Phone Auth SMS is billed per SMS. Therefore the often-quoted 50K free MAUs does **not** mean a no-card Spark project can serve 50K DAUs—Blaze requires billing configuration.
- **ZITADEL Cloud Free** — Official pricing lists 100 DAUs, three external identity providers, one instance, 5,000 management API requests, unlimited stored users and EU/US/Switzerland/Australia data-residency choices. Pro starts at $100/month and includes 25,000 DAUs, a custom domain and a 99.5% uptime guarantee; higher SLA is an add-on. Stored user count is not the free active-user quota. ZITADEL also offers self-hosted software; self-hosting transfers infrastructure, database, upgrades, backups, HA and security operations to the operator.
- **Stytch** — Public pricing pages and current plan details should be checked at procurement time. Third-party comparisons report an always-free 10,000-MAU offer and five SSO/SCIM connections, but this registry does not treat those figures as verified until confirmed on the live first-party pricing page and plan terms. Keep as a **candidate requiring verification**, not a qualified fallback.
- **Logto Cloud** — Candidate managed identity service with MAU/token metering and a published free entry tier; exact current limits, token quotas, MFA/passkey entitlements, card requirements and commercial terms must be confirmed from current first-party pricing before qualification. Logto open-source self-hosting is a separate operational choice.

### Open-source and self-managed identity platforms

- **Keycloak** — Apache 2.0 licensed identity and access management software supporting OIDC, OAuth 2.0, SAML, identity brokering, user federation, WebAuthn/passkeys, TOTP and administrative controls. No SaaS MAU quota when self-hosted, but real capacity is bounded by CPU, memory, database, cache, network, token/signature operations and concurrent login bursts. Production HA requires multiple nodes, a supported database, distributed cache configuration, TLS, secure admin access, backups, patching, monitoring and tested recovery.
- **ZITADEL OSS** — Open-source identity platform with OIDC/OAuth, SAML and organization/user management capabilities. Cloud Free's 100 DAU cap does not apply to self-hosted software, but self-hosted operation requires persistent storage, deployment, upgrades, monitoring, backup and HA engineering. Confirm exact license and feature boundaries for the release being evaluated.
- **Ory Kratos / Hydra** — Open-source identity and OAuth2/OIDC building blocks. Kratos provides identity/account flows; Hydra provides OAuth2/OIDC authorization server functionality. They are composable infrastructure, not a turnkey managed identity SaaS. Additional components, UI, policy, session management, MFA, recovery, deployment and operations must be assembled and maintained. Verify each component's current license and commercial-use terms before adoption.
- **Authentik** — Open-source identity provider focused on SSO and identity access for applications; can act as OIDC/SAML provider. It is a self-managed candidate, not a free hosted customer-authentication quota. Confirm current license, feature boundaries and resource requirements before production evaluation.
- Open-source license cost does not include servers, database, egress, email/SMS, backups, incident response, security patching or on-call coverage. Self-hosted identity is not a zero-cost 24/7 service.

### Authentication protocols, credentials and account-security controls

- **OAuth 2.0 / OpenID Connect (OIDC):** OAuth is an authorization framework; OIDC adds an identity layer. Use Authorization Code Flow with PKCE for native/mobile and browser public clients. Avoid implicit flow and never embed client secrets in Android apps. Validate issuer, audience, signature, expiry, nonce/state, redirect URI and token type. Use provider discovery/JWKS rotation correctly.
- **Passkeys / WebAuthn / FIDO2:** phishing-resistant public-key credentials bound to a relying-party ID and origin. Require HTTPS, correct RP ID/origin configuration, challenge freshness, user verification policy and credential lifecycle/recovery. Passkeys can sync across a user's devices via platform credential managers; this is not the same as server-side replication. A passkey is not automatically a complete account recovery strategy.
- **MFA:** prefer passkeys or authenticator-app TOTP over SMS as the primary strong factor. SMS has carrier delivery, SIM-swap, cost and regional coverage risks; OTP SMS is a separately billed provider workload. Store recovery codes securely and ensure they are single-use. Avoid making phone-number possession the sole recovery proof.
- **Password security:** use a modern password hashing scheme (Argon2id or provider-managed equivalent), breached-password screening where available, rate limits, progressive delays, credential-stuffing defense and secure password reset. Never log passwords, OTP values, recovery codes, full access tokens or refresh tokens.
- **Session lifecycle:** distinguish short-lived access tokens from refresh tokens and server sessions. Define absolute and idle expiry, refresh rotation/reuse detection, logout/revocation, device/session listing, account disablement and incident invalidation. JWTs already issued may remain valid until expiry unless revocation/introspection or short expiry is used.
- **Account linking:** do not automatically merge accounts solely because email strings match unless the provider has verified the address and the linking flow proves control of both identities. Preserve stable internal user IDs independent of provider subject IDs; store provider issuer + subject pair. Document unlinking and recovery rules.
- **Authorization:** authentication only establishes identity. Enforce resource/tenant/game ownership on the server and database (e.g. RLS), not by trusting client roles or unsigned profile claims. Use least privilege and deny-by-default policy.
- **Abuse controls:** rate-limit sign-up, sign-in, password reset, OTP send/verify, token refresh and account recovery independently. Add bot protection, breached-credential detection, anomaly alerts and lockout policies that do not enable trivial denial-of-service against victims.

### Provider limits, fallback and migration requirements

- **MAU vs MRU vs DAU:** MAU counts unique users active in a billing month; MRU counts users meeting Clerk's retained definition; DAU counts distinct users active per day. A 100-DAU allowance is not equivalent to 3,000 MAU, and 50,000 MRU is not directly comparable with 50,000 MAU. Also track peak sign-in RPS, token refresh RPS, concurrent sessions, password-reset/OTP traffic, OAuth callback bursts and API rate limits.
- **A provider quota is not an API throughput guarantee.** Request limits, burst quotas, tenant/user-pool limits, email/SMS delivery and identity directory size are separate. Obtain explicit regional/API quotas and support/SLA commitments before a production scale claim.
- **Fallback is not active-active identity by default.** Two independent identity providers can issue different subject IDs, sessions, MFA enrollment states and recovery flows. Automatic failover can create duplicate accounts or split-brain identity. A safe migration requires stable internal user IDs, verified identity linking, credential/passkey portability assessment, provider-to-provider mapping, token issuer/audience strategy, session invalidation, audit continuity and tested rollback.
- **Email and phone channels are dependencies, not included auth capacity.** Email OTP/password reset requires a reliable transactional email provider; SMS OTP costs money and needs country-specific route, sender-ID and anti-fraud checks. The Philippines-specific SMS research in D31 remains applicable.
- **Commercial use and no-card status:** no-card is explicitly documented for Auth0 Free; Firebase Spark has no payment method requirement but the 3,000 DAU limit applies; Supabase/WorkOS/Clerk/ZITADEL exact payment-method and billing-account onboarding conditions should be confirmed directly before claiming no-card eligibility. A $0 usage allowance may still require billing setup or incur charges from linked email, SMS, domain, database or cloud services.

### D37 fallback, commercial-use and 1M-user assessment

- **Hosted candidates:** WorkOS AuthKit (published 1M MAU free allowance), Supabase Auth (50K MAU Free), Clerk (50K MRU Free), Auth0 (25K MAU Free), Cognito (10K direct/social MAU Free) and ZITADEL Cloud (100 DAU Free) provide multiple provider candidates with materially different pricing units and feature boundaries.
- **No-card/free qualification:** Auth0 explicitly says no credit card for Free; Firebase Spark requires no payment method but caps most providers at 3,000 DAU. WorkOS's first-million offer is financially attractive but does not by itself prove no-card onboarding, Philippines phone support, enterprise SSO inclusion or 1M sign-in RPS. Supabase and Clerk free tiers are substantially below 1M active users. Cognito's MAU free allowance is permanent but AWS billing setup and SMS/email costs remain separate.
- **Self-managed alternatives:** Keycloak, ZITADEL OSS, Ory and Authentik provide software alternatives, but they are not hosted free fallbacks and require a staffed, secured, redundant runtime. At least two independent software candidates exist; this does not meet the requirement for two qualified no-cost managed production fallbacks.
- **1M-user capacity:** distinguish 1M registered accounts from 1M MAUs, 1M DAUs, concurrent sessions and peak authentication requests. Calculate MAU/DAU distribution, peak login and refresh RPS, token signing/verification throughput, user directory size, DB writes, MFA challenges, email/SMS OTP sends, fraud/bot traffic, regional latency, recovery traffic and provider API rate limits. WorkOS's 1M MAU pricing allowance is not a guarantee of 1M simultaneous sign-ins or a free 1M-user application infrastructure.
- **Capacity conclusion:** WorkOS is a notable published 1M-MAU price candidate, but production qualification is **UNVERIFIED** pending contract/terms, no-card check, API limits, PH availability, latency, security review, SLA and load tests. No two independent permanent-free managed identity providers are verified here as full production fallbacks for 1M users. Authentication fallback requires identity continuity and migration drills, not just a second vendor account.

**D37 primary references**
- WorkOS AuthKit pricing and 1M MAU offer: https://workos.com/authkit
- WorkOS AuthKit overview: https://workos.com/docs/authkit/overview
- WorkOS passkeys: https://workos.com/docs/authkit/passkeys
- WorkOS MFA: https://workos.com/docs/authkit/mfa
- Supabase pricing and Auth plan limits: https://supabase.com/pricing
- Supabase MAU billing: https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users
- Supabase third-party MAU billing: https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users-third-party
- Supabase passkeys (experimental): https://supabase.com/docs/guides/auth/passkeys
- Supabase Auth overview: https://supabase.com/docs/guides/auth
- Clerk pricing and MRU definition: https://clerk.com/pricing
- Auth0 Free plan FAQ: https://auth0.com/faq
- Amazon Cognito pricing and free-tier details: https://aws.amazon.com/cognito/pricing/
- Amazon Cognito MAU definition and SMS pricing notes: https://aws.amazon.com/cognito/faqs/
- Firebase Authentication DAU/MAU limits: https://firebase.google.com/docs/auth
- Firebase pricing and Identity Platform no-cost tier: https://firebase.google.com/pricing
- ZITADEL Cloud pricing and DAU limits: https://zitadel.com/pricing
- ZITADEL pricing detail: https://zitadel.com/pricing/detail
- Keycloak project and license: https://www.keycloak.org/
- Keycloak Server Administration Guide: https://www.keycloak.org/docs/latest/server_admin/
- Ory Kratos: https://www.ory.sh/kratos/
- Ory Hydra: https://www.ory.sh/hydra/
- Authentik documentation: https://docs.goauthentik.io/
- WebAuthn / Web Authentication API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API
- OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700

**D37 status: RESEARCHED AND DOCUMENTED. No application code, accounts, credentials, billing, staging or production resources changed.**


---

## D38 — Authorization, permissions, roles, policy engines, ReBAC and fine-grained access providers

**Scope:** provider research only. This addendum compares authorization engines, policy languages, managed authorization services and open-source alternatives. It does not design or implement the application architecture, create policies, connect providers, or authorize deployment.

### 1. Authentication versus authorization

Authentication (AuthN) establishes the identity of a human or service. Authorization (AuthZ) decides whether that principal may perform a particular action on a particular resource under current policy and context. An identity provider such as those assessed in D37 is not automatically a complete fine-grained authorization system.

Core models:
- **ACL:** explicit permissions attached to a resource or subject.
- **RBAC:** permissions derived from assigned roles; supports role hierarchy and tenant/domain-scoped roles in suitable engines.
- **ABAC:** decisions depend on attributes of the principal, resource, action and environment (for example, ownership, account status, classification, time or risk).
- **ReBAC:** decisions derive from relationships among principals and resources (for example, user is member of organization, organization owns project, project contains document).
- **PBAC:** policy rules evaluate contextual facts and produce allow/deny decisions. This is an umbrella approach rather than one universally standardized data model.
- **Zanzibar-style authorization:** relationship tuples and a model define how permissions propagate through a graph of users, groups, organizations and objects.

A production request must be enforced server-side. Hiding a button in the client, trusting a role label supplied by the browser, or checking only that a JWT is valid is not sufficient object-level authorization.

### 2. Fine-grained relationship authorization systems

**OpenFGA**
- Open-source, Apache-2.0 project; CNCF incubating project. Inspired by Google Zanzibar.
- Supports relationship-based authorization and can express common RBAC patterns and some ABAC scenarios through contextual and conditional relationship tuples.
- Provides HTTP/gRPC APIs, SDKs, model tests, CLI, OpenTelemetry integration and production datastore options including PostgreSQL and MySQL; in-memory datastore is for non-production use.
- Self-hosted software has no per-check license charge, but the operator pays for compute, database, networking, backups, monitoring, upgrades and HA.
- Do not assume a free managed OpenFGA cloud quota or SLA: managed-provider availability, regional placement, current pricing, card requirements and contractual limits need separate verification before selection.
- Best fit candidate when permissions are inherently graph-shaped: organization/project/resource membership, sharing, inherited access and delegated roles.

**SpiceDB / AuthZed**
- SpiceDB is the open-source authorization database from AuthZed; AuthZed lists its open-source edition as free, self-hosted and Apache-2.0.
- AuthZed Cloud is a separately managed service with resource-based, pay-as-you-grow pricing. Its pricing page advertises deployment from $2/hour; treat this as a paid starting point, not a permanent free tier.
- Dedicated cloud and enterprise/self-managed support are commercial offerings; multi-region and private dedicated infrastructure are plan/contract dependent.
- Candidate for complex Zanzibar-style relationships and centralized permission checks. Validate datastore topology, consistency mode, tuple-write throughput, query complexity, availability, backup/restore and regional latency with workload tests.

**Permify**
- Open-source Zanzibar-inspired authorization service with RBAC, ReBAC, ABAC and policy modeling, using its own authorization API and configurable datastore.
- Permify announced it joined FusionAuth in November 2025. Treat it as an acquired product/project within the FusionAuth ecosystem, not an independent vendor with assumed unchanged roadmap or commercial terms.
- Open-source software can be evaluated as a self-managed candidate; no current permanent-free managed production quota is established by this research.
- Before adoption, verify current maintenance cadence, license, support ownership, compatibility, migration/export path and roadmap under FusionAuth.

### 3. Policy decision engines and policy-as-code

**Open Policy Agent (OPA)**
- CNCF graduated, open-source general-purpose policy engine; Apache-2.0.
- Uses Rego and evaluates structured input against policy and data. It is a Policy Decision Point (PDP); the application/API/service remains the Policy Enforcement Point (PEP).
- Designed for distributed deployments close to enforcement points. Policy/data can be distributed using bundles; bundle distribution is eventually consistent. OPA does not itself provide a complete hosted control plane by default.
- OPA's documentation notes in-memory data, CPU/memory sensitivity and single-threaded policy evaluation per evaluation; server deployments can process concurrent requests. Raw JSON loaded into memory can use materially more RAM than serialized source data. Use representative benchmarks rather than extrapolating generic throughput.
- Good fit for contextual rules, platform/API policy, infrastructure and cross-service policy-as-code. It is not by itself a Zanzibar relationship graph or hosted identity system.

**Cedar**
- Open-source policy language and evaluation engine, Apache-2.0.
- Supports fine-grained RBAC and ABAC-style policies, with schema validation and a design focused on analyzability and bounded-latency evaluation.
- Amazon Verified Permissions is a managed service that stores and evaluates Cedar policies. Cedar itself is not the managed service and does not imply free cloud execution.
- Consider Cedar where policy correctness, validation and a well-defined principal/action/resource model matter; separately assess managed-service lock-in, policy administration and audit requirements.

**Amazon Verified Permissions**
- Managed fine-grained authorization service using Cedar; pay-per-request, no upfront or minimum request fee.
- Published single authorization request price: $0.000005 per API request (approximately $5 per one million single-check API calls at that listed rate).
- Published batch authorization pricing: first 40 million batch API requests/month at $0.00015 per API request, next 60 million at $0.000075, and above 100 million at $0.00004. The unit is the batch API request, not each individual authorization inside that batch; batch size and application call pattern therefore materially affect effective cost.
- The pricing page states the same listed request pricing across Regions. This is not a free tier. Additional AWS networking, logging, data transfer and surrounding service charges may apply.
- Before use, verify supported region, service quotas, request size, policy/store limits, token integration, throughput quota, availability/SLA and data residency. Pricing alone is not a capacity guarantee.

### 4. Contextual RBAC/PBAC engines and libraries

**Cerbos PDP / Cerbos Hub**
- Cerbos PDP is an open-source Apache-2.0 policy decision point. It uses human-readable YAML policies, supports RBAC/ABAC/PBAC patterns, is stateless, and can run self-hosted, as a sidecar or in serverless environments.
- Cerbos states its open-source PDP is free forever with no limit on checks or environments; infrastructure, policy distribution, testing and audit operations still need to be operated or separately paid for.
- Cerbos Hub pricing currently lists:
  - Open source: free forever, self-managed PDP and community support.
  - Proof of Concept: $0/month, up to 100 monthly active principals, one workspace, two developers, two simultaneous PDPs, up to five custom tenants and limited audit retention/features.
  - Development: from $25/month, first 100 monthly active principals included; published page lists a three-month free trial.
  - Production: from $933/month, first 5,000 monthly active principals included, with higher operational limits and SLA.
- The PoC tier is not a production fallback and the three-month trial is not permanent free. The open-source PDP can still serve as a self-managed option, but does not include the managed control-plane experience.
- The vendor describes sub-millisecond policy evaluation for its stateless PDP; this is a product claim, not a guaranteed end-to-end authorization latency under our workload. Independently benchmark full request path, data enrichment and policy distribution.

**Apache Casbin**
- Open-source authorization library with multiple language implementations and model-driven enforcement.
- Supports ACL, RBAC, domain/tenant-scoped RBAC, ABAC, PBAC and relationship patterns. Policies can be stored in memory, files or external database adapters.
- Casbin is a library, not a hosted authorization service: it does not authenticate users and does not automatically maintain the complete user/role directory. Application code and storage adapters remain the operator's responsibility.
- Strong candidate for application-local or service-local policy evaluation when a graph authorization database is unnecessary. Assess adapter consistency, policy reload, distributed cache invalidation and concurrency behavior.

### 5. Provider classification and fallback reality

| Candidate | Type | Permanent free path | Hosted/managed cost status | Role |
|---|---|---|---|---|
| OpenFGA | ReBAC authorization service | Open-source self-hosted | Managed pricing/quota not qualified here | Relationship graph |
| SpiceDB | ReBAC authorization database | Open-source self-hosted | AuthZed Cloud paid usage-based; published from $2/hour | Relationship graph |
| Permify | ReBAC authorization service | Open-source self-hosted candidate | Current managed terms not qualified | Relationship graph |
| OPA | General policy engine | Open-source self-hosted | No default hosted control plane | ABAC/PBAC and platform policy |
| Cedar | Policy language/evaluation engine | Open-source library | Managed AWS Verified Permissions is paid | RBAC/ABAC policy evaluation |
| Cerbos PDP | Contextual policy engine | Open-source self-hosted, free forever | Hub production plan paid; PoC has 100 active-principal cap | RBAC/ABAC/PBAC |
| Casbin | Authorization library | Open-source library | No hosted service implied | In-process RBAC/ABAC/PBAC |

**Fallback conclusion:** There are multiple viable open-source alternatives across both relationship authorization and policy evaluation. They are not drop-in interchangeable and do not constitute two independent permanent-free managed production providers. A self-hosted OpenFGA primary with SpiceDB as a direct failover, for example, would require model translation, data synchronization, tested consistency and migration procedures; merely having two products does not create safe automatic failover. Cerbos, OPA, Cedar and Casbin solve different policy shapes and cannot be treated as interchangeable ReBAC databases.

No two independent permanent-free managed authorization providers with verified PH production availability, contractual SLA, no-card terms and 1M-user capacity were qualified in this research.

### 6. 1M-user and high-scale capacity assessment

One million registered accounts is not a sizing metric for authorization. The relevant workload is:
- MAU/DAU and peak concurrent sessions;
- authorization checks per API request and average/peak checks per second;
- percentage of checks involving graph traversal, group membership, inheritance or contextual attributes;
- number of relationship tuples, tuple churn/write rate, graph depth/fan-out and tenant distribution;
- policy count/size, context size, batch-check size and data enrichment dependencies;
- p50/p95/p99 latency budget, availability target, regional topology and consistency requirement;
- cache hit ratio, invalidation delay, revocation propagation time and audit-log volume.

A simplistic illustration: if 100,000 users are concurrently active and each generates one API request every 10 seconds, that is 10,000 application requests/second. If each request triggers three authorization checks, the system must sustain 30,000 checks/second before retries, background work or traffic spikes. This is an illustrative load model, not a forecast or a claim that any listed free tier supports that throughput.

Scale requirements:
1. Define explicit authorization models and tenant isolation before choosing the engine.
2. Keep simple, stable decisions close to the enforcement point where safe; do not cache mutable permissions without bounded TTL and reliable invalidation/revocation behavior.
3. For graph systems, test relationship lookup depth, fan-out, tuple cardinality, write contention and read-after-write consistency. Measure p95/p99 under realistic graph shapes, not only flat synthetic tests.
4. For OPA/Cedar/Casbin/Cerbos, benchmark policy evaluation with realistic policy size, context, data and concurrency; measure policy reload/update spikes and memory pressure.
5. Use batch checks only where semantics and response handling are correct; batch request billing and batch failure behavior must be included in cost models.
6. Require fail-closed behavior for protected operations when the authorization decision cannot be obtained. Define narrowly scoped, explicitly safe degraded behavior for public/read-only endpoints only.
7. Maintain versioned policy/model definitions, automated allow/deny regression tests, migration compatibility tests and staged rollout/rollback procedures.
8. Log decision metadata and policy/model version while minimizing personal data. Protect logs from tampering and restrict access.
9. Run multi-tenant isolation tests, cross-tenant IDOR tests, privilege-escalation tests, revoked-session/role tests, and race-condition tests.
10. Do not advertise a 1M-user capacity claim until load tests, failover tests, quota confirmation and cost projections support it.

### 7. Security and operational requirements

- Every protected API operation must enforce authorization on the server; client UI controls are presentation only.
- Default deny; explicitly define allow rules and precedence. Test conflicting allow/deny cases.
- Bind principal identity to a verified authentication context. Never trust user ID, tenant ID, role, owner ID or resource scope supplied only by the client.
- Check both tenant boundary and object-level permission on every resource access. Prevent insecure direct object references and cross-tenant lookups.
- Separate platform-owner, organization-admin, project-admin, moderator, member, guest and service identities only where their privileges are explicitly modeled; avoid global administrator shortcuts.
- Apply least privilege to service-to-service identities and machine principals.
- Protect policy/model writes with privileged access, review, immutable version history and rollback. A policy author must not be able to silently bypass independent review for high-risk permission changes.
- Define consistency expectations for role revocation, membership removal, account suspension and ownership transfer. Test propagation delay and stale-cache behavior.
- Authorization outage should not silently become allow. Define timeout, circuit-breaker, retry, bulkhead and fail-closed behavior.
- Keep policy decision logs, administrative change logs and data-access audit logs distinct; define retention, redaction and access controls.
- Test policy changes against a representative corpus before distribution. Use canary rollout and rollback for incompatible model changes.
- Avoid sending secrets, full personal records or unnecessary resource contents into policy context.

### 8. D38 assessment for provider registry

- **Best ReBAC candidates for further technical evaluation:** OpenFGA, SpiceDB, Permify.
- **Best policy-as-code candidates:** OPA, Cedar, Cerbos PDP.
- **Lightweight library candidate:** Casbin.
- **Managed commercial candidate:** Amazon Verified Permissions; AuthZed Cloud and Cerbos Hub are additional paid managed/control-plane options.
- **Permanent-free route:** open-source self-managed software is available, but the compute, database, HA, operations and audit stack are not free by virtue of the license.
- **Free-tier route:** Cerbos Hub PoC is capped and non-production oriented; it is not a 1M-user free production plan.
- **Fallback status:** multiple software alternatives exist, but no two independently managed, permanent-free, production-qualified fallback providers were verified.
- **1M-user status:** NOT VERIFIED. No provider is marked capable of serving one million users from a free tier based on account count alone.

### 9. Official references

- OpenFGA overview, features and datastore options: https://openfga.dev/docs/fga
- OpenFGA project status: https://openfga.dev/project
- OpenFGA source and Apache-2.0 license: https://github.com/openfga/openfga
- AuthZed pricing and self-hosted/Cloud distinction: https://authzed.com/pricing
- SpiceDB overview: https://authzed.com/spicedb
- OPA documentation and architecture: https://www.openpolicyagent.org/docs
- OPA management APIs and distributed deployment: https://www.openpolicyagent.org/docs/management-introduction
- OPA policy bundles and eventual consistency: https://www.openpolicyagent.org/docs/management-bundles
- OPA policy performance and memory considerations: https://www.openpolicyagent.org/docs/policy-performance
- OPA deployment and PDP/PEP responsibilities: https://www.openpolicyagent.org/docs/deploy
- OPA source and Apache-2.0 license: https://github.com/open-policy-agent/opa
- Cedar policy project and Apache-2.0 license: https://github.com/cedar-policy
- Amazon Verified Permissions overview: https://docs.aws.amazon.com/verifiedpermissions/latest/userguide/what-is-avp.html
- Amazon Verified Permissions pricing: https://aws.amazon.com/verified-permissions/pricing/
- Cerbos pricing: https://www.cerbos.dev/pricing
- Cerbos PDP product details: https://www.cerbos.dev/product-cerbos-pdp
- Cerbos Hub and open-source PDP distinction: https://docs.cerbos.dev/cerbos-hub/
- Cerbos source: https://github.com/cerbos/cerbos
- Apache Casbin overview and supported models: https://casbin.apache.org/docs/overview/
- Casbin supported authorization models: https://casbin.apache.org/docs/supported-models/
- Permify project and FusionAuth acquisition notice: https://github.com/Permify/permify
- Permify/FusionAuth company announcement: https://permify.co/company/about/

**D38 status: RESEARCHED AND DOCUMENTED. Provider research only. No application code, provider account, credentials, billing, staging, production resources or external execution changed.**


---

## D39 — Full-text search, vector databases, hybrid retrieval and search providers

**Scope:** provider research only. This addendum compares hosted search services, open-source search engines, vector databases, PostgreSQL vector extensions and hybrid retrieval options. It does not select a final app architecture, create indexes, ingest user data, connect accounts or implement search.

### 1. Search workload categories

- **Full-text / lexical search:** tokenization, stemming, typo tolerance, phrase matching, filters, facets, exact identifiers and ranking. Useful for player names, FIDE IDs, game IDs, tournaments, events and news.
- **Vector / semantic search:** approximate nearest-neighbor retrieval over embeddings. Useful for meaning-based document discovery and recommendation candidate generation.
- **Hybrid search:** combines lexical relevance and vector similarity, often with rank fusion or reranking. It adds embedding, index, latency and compute costs.
- **Database-native search:** PostgreSQL full-text search and pgvector, MongoDB Search/Vector Search, or OpenSearch can reduce duplicated data systems, but index resources can compete with OLTP workloads.
- Public web search APIs are a separate category from search over the application's own content.

Exact identifiers, dates, rating ranges and structured filters should normally use indexed relational/lexical queries. Semantic retrieval is useful only where meaning-based discovery adds value; it should not be used for every lookup.

### 2. Hosted full-text search providers

**Algolia**
- Current public pricing lists a no-credit-card Free plan with 10,000 search requests/month, 50,000 records, 5,000 recommendation requests/month and 5,000 crawls/month.
- Grow pay-as-you-go lists 10,000 search requests/month and 100,000 records included, then $0.50 per additional 1,000 search requests and $0.40 per additional 1,000 records. Grow Plus adds AI/ranking features and has different request pricing.
- Free allowance is a small developer/startup allowance, not a 1M-user production entitlement. Even modest search adoption can exhaust 10k requests/month.
- Grow hosting locations listed are US, UK and EU. Do not assume Philippine or Southeast Asian data residency. Confirm exact region, SLA, indexing throughput and contractual terms.

**Meilisearch Cloud**
- Managed Cloud starts around $20/month for an XS instance (0.5 vCPU, 1 GB RAM) with 32 GiB minimum disk in the example US East region. Hourly instance billing, storage and outbound bandwidth are additional.
- Cloud offers a 14-day free trial without a credit card. This is a trial, not permanent-free production hosting.
- Community Edition is MIT/OpenLDAP licensed and supports self-hosted full-text, semantic and hybrid search with commercial usage. Enterprise Edition features such as sharding and S3-streaming snapshots are separately licensed; the project states Enterprise Edition is not permitted in production without a commercial agreement.
- Cloud lists nine regions including Asia Pacific; confirm the actual available region and data location at deployment time.

**Typesense Cloud**
- Pricing calculator lists a cluster at $0.03/hour (about $21.60/month), with the first 720 hours and 10 GB outbound bandwidth free once over the lifetime of an account.
- Official help states the free allowance is one-time and does not replenish monthly. Production users are advised to add a payment method to avoid interruption after it is exhausted.
- This is a one-time introductory allowance, not permanent free hosting.
- Self-hosting is possible; review the server license and obligations for the exact version before commercial deployment.

**Other hosted candidates**
- Elastic Cloud / Elasticsearch: commercial managed service with trial/evaluation offers; no permanent-free hosted production quota qualified here.
- Amazon OpenSearch Service / Serverless: paid metered AWS service; no general permanent-free production allowance qualified. Serverless bills compute and storage; classic collection modes have minimum capacity requirements.
- MongoDB Atlas Search / Vector Search: managed Atlas features with paid production compute and storage. Atlas Free is advertised as a 512 MB shared cluster for learning/exploration, not 1M-user search capacity. Search compute is separately priced.

### 3. Hosted vector database providers

**Pinecone**
- Starter is advertised as free with up to 2 GB storage, 2 million write units and 1 million read units/month. Official FAQ states Starter indexes are in AWS us-east-1.
- Starter is intended for trying out and small applications. Usage beyond monthly limits is blocked until reset or upgrade.
- Builder is listed at $20/month flat. Standard has a $50/month minimum and a three-week trial with $300 credits; Enterprise has a $500/month minimum and an advertised 99.95% uptime SLA with annual commitment. Standard has no uptime SLA.
- Costs depend on storage, read/write units, embedding/reranking and region. Free Starter is not a 1M-user capacity guarantee.

**Qdrant Cloud**
- Free tier: one single-node cluster, 0.5 vCPU, 1 GB RAM and 4 GB disk. Vendor estimates roughly one million 768-dimensional vectors can fit.
- A credit card is required on the billing-details screen.
- Free cluster suspends after one week of inactivity and is deleted after four weeks; no HA or multi-node redundancy.
- Not suitable as a no-card, continuously available production dependency. Useful for evaluation and small prototypes.
- Qdrant open-source server is Apache-2.0 and can be self-hosted, with infrastructure and operations costs.

**Weaviate Cloud**
- Pricing page lists an Always Free shared deployment with a 100,000-object limit, one collection, hybrid search and multi-tenancy.
- Free excludes backups and HA/replication; cloud availability is limited to two regions.
- Flex starts at $45/month and is shared/pay-as-you-go; paid tiers add backups and other capabilities.
- Free tier is bounded development/evaluation, not a verified 1M-user production service.

**Other vector candidates**
- Chroma Cloud: managed offering; current usage and pricing terms need verification before selection. Chroma open-source can be self-hosted.
- Milvus / Zilliz Cloud: Milvus is open-source; Zilliz is its managed cloud service. Assess the two separately. No permanent-free managed 1M-user allowance established here.
- LanceDB: embedded/open-source and cloud options; assess hosted pricing separately.
- Vespa: open-source search and vector retrieval platform with advanced ranking; managed Vespa Cloud is commercial.
- pgvector: PostgreSQL extension for vector similarity search, not a separate hosted provider when installed in an existing Postgres database.

### 4. Database-native and open-source search

**PostgreSQL full-text search + pgvector**
- PostgreSQL includes full-text search; pgvector adds vector types, exact and approximate nearest-neighbor indexes and distance operators.
- pgvector is open source under the PostgreSQL license. The extension has no per-query service fee; database compute, disk, backups, replicas and operations still cost money.
- Supabase Free lists 500 MB database size, 5 GB egress, 1 GB file storage, 50,000 MAU and shared compute (500 MB RAM). Free projects pause after one week inactive and are limited to two active projects. The 500 MB database cap is shared by application data, search indexes and vectors.
- Supabase Pro starts at $25/month and lists 8 GB database size and 250 GB egress included, with overages. Paid production starting point, not free.
- Neon provides managed Postgres with a free tier and scale-to-zero behavior; verify exact current compute, storage and egress quotas before sizing. A free project that sleeps or reaches quota is not a production HA fallback.
- Database-native search can simplify consistency, but large vector indexes compete with OLTP for CPU, memory, disk and cache. Benchmark before combining them.

**OpenSearch**
- OpenSearch is an open-source Apache-2.0 search and analytics suite supporting lexical and vector search.
- Self-managed OpenSearch avoids a software license fee, not infrastructure, replication, snapshot, monitoring, security and on-call costs.
- Amazon OpenSearch Service and Serverless are paid managed offerings. Serverless compute and storage are separately metered; classic collections have minimum capacity requirements, and vector collections may have separate capacity behavior.
- Suitable for large-scale full-text + vector search where operational expertise and budget exist; no free managed production tier assumed.

**Other open-source full-text engines**
- Apache Lucene is a search library rather than a turnkey managed database.
- Apache Solr is an open-source search platform with distributed capabilities.
- Meilisearch Community Edition and Typesense offer developer-friendly APIs and typo tolerance; review exact license/edition terms for the deployed version.
- Elasticsearch source/distribution licensing is not equivalent to Apache-2.0; review Elastic's current license and feature distribution before commercial self-hosting.

### 5. Free-tier and fallback comparison

| Provider | Free allowance | Card / trial / operational caveat | Classification |
|---|---|---|---|
| Algolia | 10k search requests/month, 50k records, 5k recommendation requests and crawls | No card listed; small monthly allowance | Permanent free, tightly capped |
| Meilisearch Cloud | 14-day trial | No card; paid from about $20/month | Trial only |
| Meilisearch Community Edition | Self-hosted software | Operator supplies compute, storage, backups and HA | Free software, paid operations |
| Typesense Cloud | First 720 hours and 10 GB bandwidth once | One-time lifetime allowance; payment method recommended for production | One-time allowance |
| Pinecone Starter | 2 GB storage, 2M write units and 1M read units/month | Over-quota blocked; AWS us-east-1 Starter location | Permanent free, capped |
| Qdrant Cloud | 0.5 vCPU, 1 GB RAM, 4 GB disk | Card required; suspends after 1 week idle and deletes after 4 weeks | Permanent free, but not no-card/HA |
| Weaviate Cloud Free | 100k objects, one collection | No backups or HA; limited regions | Permanent free, tightly capped |
| Supabase Free + pgvector | Shared 500 MB database, 5 GB egress | Pauses after 1 week inactive; shared DB quota | Permanent free, not production HA |
| Neon + pgvector | Free Postgres tier | Compute scales to zero; verify current quotas and availability | Permanent free, bounded |
| OpenSearch self-managed | No software license fee | Infrastructure and SRE required | Free software, paid operations |
| Amazon OpenSearch | No general free production allowance qualified | Metered managed service | Paid |
| MongoDB Atlas Free | 512 MB shared cluster for learning/exploration | Not production sizing; Search capacity billed separately | Free exploration tier |

**Fallback interpretation:** multiple independent search engines and vector databases can be self-hosted or used on bounded free plans. However, hosted free tiers have small quotas, card requirements, inactivity suspension, missing backups/HA or blocked overage. They are not two qualified permanent-free managed production fallbacks for a 1M-user application.

A fallback must have compatible index schemas, synchronized source-of-truth data, reproducible embeddings/model version, tested reindexing, deletion propagation, query equivalence, health checks and traffic cutover. Two API keys or two providers without synchronized indexes do not create a usable fallback.

### 6. 1M-user capacity and cost model

Registered users do not determine search capacity. Required inputs:
- MAU, DAU, peak concurrent users and peak search QPS;
- searches per active user per day and burst factor;
- indexed records, average document size, update/delete rate and retention;
- searchable fields, filters, facets, sort combinations and language analyzers;
- vector dimensions, vector count, metadata size, index type, recall target and query top-k;
- hybrid lexical/vector blend, reranker calls, embedding model and token usage;
- p50/p95/p99 latency target, availability/SLA, region and egress;
- index rebuild time, snapshot/restore time, replication lag and disaster recovery target.

Illustrative demand:
- 100,000 DAU × 10 searches/day = 1,000,000 searches/day, or about 30 million/month.
- At an average 10 searches/second during active periods, a 10x peak burst requires 100 requests/second. This is an example, not a forecast.
- Algolia's 10,000 monthly free requests cover only a small fraction of that illustrative demand. Pinecone's 1M monthly read units and Weaviate's 100k-object cap are not 1M-user entitlements.
- Qdrant's estimate that one million vectors fit its free cluster does not demonstrate adequate query throughput, HA or 1M-user capacity on 0.5 vCPU / 1 GB RAM.

Required load tests:
1. Generate representative lexical, vector and hybrid queries with realistic data distributions.
2. Measure indexing throughput and query p50/p95/p99 under concurrent reads and writes.
3. Include filter cardinality, tenant skew, cold-cache and high-fanout queries.
4. Measure index memory, disk growth, compaction, CPU saturation, replication lag and egress.
5. Test bulk reindexing, rolling upgrades, backup restore and provider/region outage.
6. Test data deletion through derived indexes, caches and backups under retention policy.
7. Calculate monthly cost for normal, 2x and 10x peak; include overages, replicas, backups, egress, embeddings and reranking.
8. Define quota alerts and safe degradation. If semantic search is unavailable, exact lexical/database search may remain available; do not return stale or cross-tenant results.
9. Do not claim 1M-user capacity until quotas, regional availability, load tests, recovery tests and cost projections are verified.

### 7. Security, privacy and operational controls

- Search endpoints must enforce the same tenant and object authorization as source APIs. Search indexes are not an authorization bypass.
- Apply tenant/visibility filters server-side before returning results; vector retrieval must not leak snippets or metadata from unauthorized objects.
- Treat indexed documents, extracted text, embeddings and metadata as derived copies of personal data. Define retention, deletion, export, residency and processor agreements.
- Avoid embedding secrets, tokens, private notes or sensitive records without a documented purpose and protection model.
- Restrict index admin, ingestion, query and snapshot permissions separately. Rotate API keys and keep them server-side.
- Encrypt transport and storage; validate vendor encryption, key management, audit logs, backup controls and private networking for the selected plan.
- Validate input length, query complexity, filter expressions and rate limits to prevent abuse and denial of service.
- Prevent injection into query DSLs, filter syntax, ranking rules and ingestion pipelines with strict schemas and safe SDK/API inputs.
- Maintain deterministic document IDs, idempotent upserts and a replayable source-of-truth ingestion stream.
- Version embedding models, dimensions, preprocessing and index schema. Changes can require a new index and controlled migration.
- Maintain relevance evaluation sets and regression tests; retrieval speed alone is not search quality.
- Keep audit records for privileged index changes and bulk exports; minimize retention of raw queries that may contain personal data.

### 8. D39 provider assessment

- **Hosted lexical search:** Algolia, Meilisearch Cloud, Typesense Cloud, Elastic Cloud.
- **Hosted vector:** Pinecone, Qdrant Cloud, Weaviate Cloud, Zilliz Cloud, Chroma Cloud.
- **Database-native:** PostgreSQL full-text search + pgvector, including Supabase/Neon managed Postgres subject to their plan limits.
- **Open-source self-managed:** OpenSearch, Solr, Meilisearch Community Edition, Typesense, Qdrant, Weaviate, Milvus, Vespa, pgvector.
- **Permanent-free hosted options:** Algolia, Pinecone Starter, Weaviate Free, Qdrant Free, Supabase/Neon database tiers; each has material limits and some require a card or suspend/scale to zero.
- **No-card production-grade free option:** none qualified from the reviewed offers.
- **1M-user free capacity:** NOT VERIFIED. No free tier is demonstrated to provide sufficient throughput, index size, HA, SLA and recovery for one million users.
- **Commercial-use note:** verify exact current license and edition for every self-hosted engine, especially enterprise features and dual-licensed components.

### 9. Official references

- Algolia pricing: https://www.algolia.com/pricing
- Meilisearch Cloud pricing and trial: https://www.meilisearch.com/pricing
- Meilisearch editions and licensing: https://github.com/meilisearch/meilisearch
- Typesense Cloud pricing calculator: https://cloud.typesense.org/pricing/calculator
- Typesense Cloud free-tier lifetime allowance: https://cloud-help.typesense.org/article/how-does-the-free-tier-work
- Pinecone pricing: https://www.pinecone.io/pricing/
- Pinecone Starter quotas and usage: https://www.pinecone.io/pinecone-answers/
- Qdrant Cloud free tier and card requirement: https://qdrant.tech/cloud/
- Qdrant source and license: https://github.com/qdrant/qdrant
- Weaviate Cloud pricing and limits: https://weaviate.io/pricing
- Supabase pricing and database quotas: https://supabase.com/pricing
- Neon FAQ and free-plan behavior: https://neon.com/faqs
- MongoDB Atlas pricing: https://www.mongodb.com/pricing
- Amazon OpenSearch Service pricing: https://aws.amazon.com/opensearch-service/pricing/
- pgvector source and license: https://github.com/pgvector/pgvector
- OpenSearch project and license: https://opensearch.org/
- Apache Solr: https://solr.apache.org/
- Vespa documentation: https://docs.vespa.ai/

**D39 status: RESEARCHED AND DOCUMENTED. Provider research only. No application code, provider account, credentials, billing, staging, production resources or external execution changed.**


---

## D40 — CDN, edge delivery, global traffic distribution, caching and DDoS protection providers

**Scope:** provider research only. This addendum compares content delivery networks, edge compute, global traffic management, caching and DDoS/WAF protection. It does not choose or implement the final application architecture, create accounts, configure DNS, change traffic routing, or activate paid services.

### 1. Separate the provider functions

These capabilities overlap but are not interchangeable:
- **CDN:** caches and serves eligible content near users, reducing origin bandwidth and latency.
- **Edge compute:** executes request/response logic near users. It has its own CPU, memory, runtime, request and invocation quotas; it is not unlimited CDN bandwidth.
- **DNS / global traffic management (GTM):** resolves names and routes users to origins/regions/providers. DNS failover is affected by TTL, resolver caching and health-check behavior.
- **Load balancing:** distributes requests across origins or services. CDN caching does not automatically balance uncached API traffic.
- **DDoS mitigation:** absorbs or filters volumetric/network and application-layer attacks. DDoS protection does not replace authentication, authorization, rate limits, WAF rules or secure origin configuration.
- **WAF / bot management:** evaluates HTTP requests and automated behavior. Advanced managed rules, bot scoring, API protection and enterprise response support are commonly paid.
- **Origin shielding / cache hierarchy:** reduces repeated cache misses reaching the origin; it does not replace origin capacity planning.

A high CDN cache-hit ratio can protect the application origin, but authenticated, personalized, rapidly changing API responses often cannot be shared-cacheable. Cache keys and bypass rules must prevent private data from crossing user or tenant boundaries.

### 2. Cloudflare

**Plans and core CDN**
- Cloudflare Free is $0/month and includes global CDN, static content caching, DNS, SSL and DDoS mitigation. The plan page describes it as intended for personal or hobby sites that are not business-critical.
- The application-services plan comparison lists 340 data centers globally and a Free minimum cache TTL of 2 hours. The marketing overview elsewhere refers to 200+ locations; use the detailed current product page and actual network map for the precise current footprint.
- Pro is listed at $20/month billed annually or $25/month billed monthly on the main plans page; other application-services landing pages may display different billing context. Verify checkout price and product bundle before procurement.
- Business and Contract tiers provide higher support/security capabilities; Business/Contract advertise uptime SLAs while Free does not. Do not infer a production SLA from DDoS protection.
- Cloudflare Free/Pro/Business all include unmetered DDoS protection as shown on the plans comparison, but feature scope, WAF rules, bot controls, support and SLA differ by plan.

**Edge compute**
- Cloudflare Workers Free includes 100,000 requests/day and 10 ms CPU per invocation. Paid Workers starts at $5/month with a 10 million requests/month allowance and usage-based overages; CPU, subrequests and other products may add charges.
- Workers Free limits are not the same as CDN request limits. A cache hit served by the CDN should not be modeled as a Worker invocation unless the request actually invokes Worker logic.
- Cloudflare KV, Queues, Durable Objects, R2, Workers and Load Balancing have separate product quotas and pricing; do not assume one Free plan includes unlimited use of the others.
- Load Balancing, advanced API Shield, advanced bot management and some security products are separately paid/add-on or plan restricted.

**Assessment**
- Strong permanent-free edge/CDN and baseline DDoS candidate for non-business-critical or early production experiments, but not a qualified business-critical SLA provider on Free.
- Free plan should not be assumed to provide advanced bot defense, enterprise WAF, origin failover, dedicated support or unlimited edge compute.
- Validate origin protection: restrict direct origin access to trusted CDN egress where practical, use authenticated origin pulls or equivalent, and ensure DNS does not expose a bypass path.

### 3. Amazon CloudFront / AWS edge network

**New flat-rate plans**
- Current CloudFront pricing page now lists a $0/month Free flat-rate plan with 1 million requests/month, 100 GB data transfer/month and 5 GB included S3 storage.
- Pro is listed at $15/month with 10 million requests and 50 TB transfer; Business $200/month with 125 million requests and 50 TB transfer; Premium $1,000/month with 500 million requests (configurable up to 6 billion) and 50 TB transfer (configurable up to 600 TB). Contract/custom tiers are available.
- Flat-rate plans bundle CloudFront CDN, AWS WAF, DDoS protection, bot management, analytics, Route 53 DNS, CloudWatch Logs ingestion, TLS certificate, serverless edge compute and S3 storage credits. Feature availability differs by plan; Free excludes logging and uptime SLA, while origin failover is listed for Premium and above.
- Flat-rate pricing states no overage charges; traffic beyond plan allowances can lead to traffic-delivery adjustment if excess is sustained. The FAQ says an initial spike up to 3x monthly allowance is accommodated for the month. This is not unlimited free service and must not be interpreted as a throughput guarantee.

**Separate pay-as-you-go Free Tier**
- AWS also documents a distinct always-free CloudFront pay-as-you-go allowance of 1 TB data transfer out and 10 million HTTP/HTTPS requests/month.
- This is different from the new flat-rate Free plan. The pay-as-you-go Free Tier applies to CloudFront usage only; exceeding the free allowance incurs standard metered charges, and other services such as WAF, DNS and DDoS-related services can be billed separately.
- Never add the 1 TB/10M allowance and the 100 GB/1M flat-rate allowance together. They are separate pricing models, not cumulative entitlements.

**Philippines and network**
- AWS lists Manila, Philippines as a CloudFront edge point of presence. This is useful for local viewer latency, but the CDN edge location is not an AWS compute Region and does not mean application data is stored in Manila.
- CloudFront can serve static and dynamic content, APIs and media; dynamic requests still reach the configured origin unless edge logic or caching changes that path.
- CloudFront integrates with AWS Shield, AWS WAF, Route 53, CloudFront Functions and Lambda@Edge. The exact included features depend on pricing mode and plan.

**Assessment**
- Strong candidate for Philippine edge coverage and predictable flat-rate plans.
- Flat-rate Free has a materially smaller allowance than the separate pay-as-you-go Free Tier; choose pricing mode deliberately.
- Free flat-rate plan has no uptime SLA. Premium is the listed tier that adds origin failover; do not treat CloudFront as automatic multi-origin failover on every plan.

### 4. Fastly

- Fastly pricing describes a free tier for developers to build, test and deploy on its edge cloud platform, using usage-based pricing as workloads grow. The public page does not provide a stable numeric permanent-free CDN bandwidth/request quota in the retrieved pricing information.
- Usage-based pricing and enterprise packages are available; volume discounts may apply. Exact CDN bandwidth, requests, TLS, WAF, support and contract prices depend on service/region and must be quoted or confirmed in the current account.
- Fastly's network map lists Manila as a network location and publishes global capacity metrics; POP count alone is not a substitute for route-specific latency testing.
- Fastly offers CDN, programmable edge, image optimization and security products; do not assume advanced Next-Gen WAF, bot mitigation or support is included in the free developer tier.
- Treat Fastly Free as a developer/evaluation entry point, not a verified permanent-free production fallback for 1M users.

### 5. Bunny.net CDN

- Standard Network pricing lists 119 PoPs with regional bandwidth pricing: Europe/North America $0.01/GB, South America $0.045/GB, Asia/Oceania $0.03/GB, Middle East/Africa $0.06/GB.
- Volume Network has 10 PoPs and lists $0.005/GB for the first 500 TB, then $0.004/GB from 500 TB to 1 PB and $0.002/GB from 1 PB to 2 PB; larger use requires contacting sales.
- Bunny CDN advertises a $1 monthly minimum, no request fees and bandwidth limits/overcharge protection. It is low-cost paid usage, not a permanent-free service.
- Bunny advertises a 14-day free trial without a credit card. The trial is time-limited, not a free production tier.
- Standard network is the broader coverage choice; Volume is optimized for low-cost high-bandwidth delivery with far fewer PoPs. Do not choose Volume solely on price for latency-sensitive Philippine traffic.
- Confirm the current network map for actual Philippines/nearby PoP presence and test with local ISPs. A region label of Asia/Oceania does not prove a Manila PoP.

### 6. Akamai, CDN77 and other commercial candidates

**Akamai**
- Global enterprise CDN, edge security, DDoS mitigation and application delivery provider.
- Pricing is generally sales/contract oriented; no permanent-free, no-card CDN production plan was qualified in this research.
- Candidate for high-volume/enterprise requirements, but not a zero-budget fallback. Require written price, regional coverage, traffic commitment, support/SLA, security scope and minimum term.

**CDN77**
- Commercial CDN with traffic-based pricing and enterprise options. Public comparison material suggests pay-per-GB models, but exact current rates, minimum commitments and Philippine routing should be confirmed directly.
- No permanent-free production allowance qualified.
- Candidate for commercial price comparison, not a free fallback.

**Google Cloud CDN / Media CDN**
- Managed Google Cloud delivery services with usage-based pricing and Google Cloud billing requirements. No general permanent-free production CDN allowance qualified here.
- Cloud CDN and Media CDN serve different workloads and should not be treated as interchangeable. Media CDN targets large-scale media delivery.
- Consider only after estimating cache egress, request volume, origin egress, invalidations, logging and security charges.

### 7. Provider comparison and fallback status

| Provider | Free offer | Commercial / scale path | Main caveat |
|---|---|---|---|
| Cloudflare | Free CDN, DNS, SSL, DDoS protection | Pro/Business/Contract; Workers and add-ons separately priced | Free is not business-critical SLA; edge compute and advanced security are quota/plan restricted |
| Amazon CloudFront flat-rate | $0 plan: 1M requests/month, 100 GB/month, 5 GB S3 | $15 Pro, $200 Business, $1,000 Premium; custom | Different from AWS pay-as-you-go Free Tier; no Free-plan SLA |
| Amazon CloudFront pay-as-you-go | 1 TB DTO + 10M requests/month always-free allowance | Standard usage billing after allowance | WAF/DNS/other services separate; overage billed |
| Fastly | Developer free tier; numeric permanent CDN allowance not confirmed | Usage-based and enterprise packages | Do not assume free production quota or included advanced security |
| Bunny CDN | 14-day no-card trial | $1 monthly minimum; Asia/Oceania $0.03/GB Standard | Paid after trial; Volume has only 10 PoPs |
| Akamai | No permanent-free production tier qualified | Enterprise/custom quote | Contract and minimum commitment to verify |
| CDN77 | No permanent-free tier qualified | Paid traffic-based service | Current quote/region coverage to verify |
| Google Cloud CDN / Media CDN | No general permanent-free production tier qualified | Usage-based cloud billing | Multiple billable components and origin egress |

**Fallback conclusion:** Cloudflare Free and CloudFront Free flat-rate are two independent free entry-level edge/CDN offers, but neither is proven as an unlimited or business-critical 1M-user solution. CloudFront pay-as-you-go Free Tier is another offer, but it is a separate pricing model with billable overages. Fastly and Bunny are additional candidate vendors, but their free offers are evaluation/developer trials rather than permanent-free production fallbacks.

A real multi-CDN fallback requires DNS/GTM steering, health probes, cache-compatible behavior, certificate management, origin access rules, purge propagation, cache-key parity, security policy parity and tested cutover. A second CDN account alone does not provide failover.

### 8. Philippine network and performance assessment

- AWS CloudFront and Fastly currently list Manila as a network location. This is direct evidence of local edge presence for those two networks.
- Cloudflare has a large global network; the exact currently serving PoP for a given Philippine ISP must be checked with real requests and network diagnostics. Do not assume every ISP routes to the same city.
- Bunny's published Standard network is 119 PoPs, but the retrieved pricing page does not establish a Manila PoP. Confirm its current location map and test before assuming local presence.
- An edge PoP is not a regional database or application compute region. CDN caching at Manila does not establish Philippine data residency.
- Test from multiple Philippine ISPs and mobile networks (including cellular networks) at different times. Measure DNS, TLS, TTFB, cache HIT/MISS, download throughput, packet loss and origin fetch latency.
- Lezo/Aklan users may route differently from Metro Manila. A Manila PoP on the provider map does not guarantee the last-mile path from Aklan is fast or stable.

### 9. 1M-user capacity and traffic model

A million registered users is not a CDN capacity metric. Required variables:
- MAU/DAU, peak concurrent users and requests per user;
- peak HTTP requests/second and peak data transfer/second;
- average and p95 response size, static/dynamic ratio and cacheability;
- cache-hit ratio by asset/API, TTL and purge frequency;
- geographic traffic split, ISP/ASN distribution and TLS connection reuse;
- origin request rate after cache misses, origin bandwidth and connection limits;
- upload/download mix, WebSocket/API traffic and personalized response share;
- attack traffic assumptions, WAF inspection volume, bot traffic and rate-limit policy;
- availability target, failover RTO/RPO and provider quota/contract.

Illustrative bandwidth:
- 1,000,000 users × 100 MB of monthly CDN-served content = 100 TB/month.
- At 500 MB/user/month, the same registered-user count would require 500 TB/month.
- At 100 TB/month, Bunny Standard Asia/Oceania's published $0.03/GB rate would imply roughly $3,000/month of bandwidth before any minimums, storage or other service charges (using decimal GB and assuming all traffic is in that region). Volume network's $0.005/GB rate would be much lower but has only 10 PoPs and different performance characteristics.
- These are examples, not usage forecasts. Cache hit ratio changes origin egress and load, but CDN delivery bandwidth still has a cost unless included in a plan allowance.

Required validation:
1. Measure realistic static and dynamic cacheability separately; never cache private authenticated responses by default.
2. Load test normal and burst traffic at 2x/5x/10x expected peak RPS and throughput.
3. Test cold-cache events, mass invalidation, deployment asset version changes and origin failure.
4. Test direct-origin bypass, origin shielding and rate limiting under hostile traffic.
5. Measure Philippine ISP-specific DNS/TTFB/throughput and compare at least two networks.
6. Validate CDN quotas, plan-specific DDoS/WAF coverage, support response and SLA in writing.
7. Estimate cost at normal and 10x traffic, including cache misses, logs, Workers/edge functions, WAF, bot management, DNS, origin egress and backups.
8. Run failover exercises and measure DNS propagation, cache warm-up and origin overload risk.
9. Do not claim 1M-user capacity from a CDN's global POP count or a marketing statement such as unlimited scalability.

### 10. Security, caching and origin protection controls

- Do not cache authenticated or tenant-specific API responses in a shared cache unless the cache key and authorization model have been explicitly reviewed and tested.
- Set explicit Cache-Control, surrogate cache policies and versioned immutable asset URLs. Use short TTL or no-store for sensitive and frequently changing responses.
- Avoid cache poisoning: normalize and validate host, path, query, headers and content negotiation inputs used in cache keys.
- Purge only the affected objects where possible; full-zone purges can create a cold-cache thundering herd.
- Protect origins from direct public access using provider origin-authentication mechanisms, private connectivity or strict allowlists where practical. Rotate origin secrets.
- Ensure origin rate limits remain effective even when CDN cache is bypassed.
- Configure TLS end-to-end and validate certificate renewal, origin certificate verification and supported TLS versions.
- Use WAF managed rules with monitored exceptions; overly broad allowlists or skipped rules can create bypasses.
- Distinguish DDoS protection from bot management and account abuse controls. Add application-level rate limits and abuse detection.
- Preserve request IDs and trustworthy client IP handling; only trust forwarded-IP headers from known proxy networks.
- Keep cache logs, security events and access logs protected; minimize personal data and define retention.
- Do not serve stale private or revoked content during origin failure. Stale-if-error may be appropriate only for explicitly public, non-sensitive assets.
- Define CDN outage behavior, emergency DNS changes, certificate failover and rollback ownership.

### 11. D40 assessment for provider registry

- **Best permanent-free edge candidates:** Cloudflare Free and Amazon CloudFront flat-rate Free, with significant plan limits and no general business-critical SLA on the Free plans.
- **Separate CloudFront allowance:** pay-as-you-go Free Tier has 1 TB data transfer and 10M requests/month, but overages are billed and other AWS services may cost extra. Do not confuse it with flat-rate Free.
- **Philippine PoP evidence:** CloudFront and Fastly list Manila. Other providers require current map and route verification.
- **Low-cost paid candidate:** Bunny CDN, especially for predictable bandwidth pricing; it is not free.
- **Enterprise candidates:** Akamai, Fastly, CloudFront higher plans, Cloudflare Business/Contract and Google Cloud CDN/Media CDN, all requiring cost and SLA validation.
- **Fallback status:** multiple independent CDNs exist; two no-card/free entry-level offers are available, but two permanent-free, business-critical, 1M-user managed providers are NOT verified.
- **1M-user capacity:** NOT VERIFIED. Must be based on traffic, request rate, cacheability, origin capacity, plan allowance, security limits and tested failover.

### 12. Official references

- Cloudflare plans and pricing: https://www.cloudflare.com/plans/
- Cloudflare application services plan comparison: https://www.cloudflare.com/plans/application-services/
- Cloudflare CDN and Free plan overview: https://www.cloudflare.com/lp/pg-all-plans-cdn/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare network map: https://www.cloudflare.com/network/
- Amazon CloudFront flat-rate and pay-as-you-go pricing: https://aws.amazon.com/cloudfront/pricing/
- Amazon CloudFront Free Tier distinction: https://aws.amazon.com/cloudfront/faqs/
- AWS networking Free Tier: https://aws.amazon.com/free/networking/
- CloudFront edge locations, including Manila: https://aws.amazon.com/cloudfront/features/
- AWS CloudFront network and edge documentation: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html
- Fastly pricing and free tier: https://www.fastly.com/pricing
- Fastly network map, including Manila: https://www.fastly.com/network-map
- Fastly CDN product: https://www.fastly.com/products/cdn
- Bunny CDN pricing: https://bunny.net/pricing/cdn/
- Bunny CDN network map: https://bunny.net/cdn/
- Akamai content delivery: https://www.akamai.com/solutions/content-delivery
- Google Cloud CDN pricing: https://cloud.google.com/cdn/pricing
- Google Media CDN pricing: https://cloud.google.com/media-cdn/pricing
- CDN77 pricing: https://www.cdn77.com/pricing

**D40 status: RESEARCHED AND DOCUMENTED. Provider research only. No application code, provider account, DNS, traffic routing, credentials, billing, staging, production resources or external execution changed.**


## D41 — Real-time communication, presence, collaboration, WebSocket and WebRTC providers

**Scope:** provider research only. This addendum covers realtime transport and hosted messaging/collaboration options. It does not select an application architecture or authorize integration.

### 1. Workload categories that must remain separate

- **Ephemeral Pub/Sub:** live game events, spectator updates, activity indicators and transient UI events. Messages may be dropped or recovered from a snapshot where appropriate.
- **Presence and typing:** online state, typing indicators, room membership and connection lifecycle. Presence is ephemeral and must not be the authoritative account/session record.
- **Durable chat:** message persistence, history, moderation, delivery receipts, offline synchronization and retention. A WebSocket transport alone does not provide these guarantees.
- **Collaborative state:** shared cursors, annotations, document/game-room state and conflict handling. CRDT/OT semantics and room limits are separate from basic Pub/Sub.
- **WebRTC media:** audio/video streams, SFU forwarding and TURN relay. Its bandwidth/egress profile is fundamentally different from small realtime events.
- **Push notifications:** offline wake-up/notification delivery is not a replacement for an active WebSocket connection and has separate platform/provider limits.

### 2. Managed provider findings

**Ably**
- Permanent Free, no credit card and no time limit; explicitly positioned for development, proof-of-concept and hobby use.
- Published Free limits: 500 MAUs/month, 6 million messages/month, 500 concurrent connections and 500 concurrent channels. Above-limit behavior restricts throughput/connections rather than providing unlimited free service.
- Free includes Pub/Sub, Chat, Spaces, LiveObjects and LiveSync; WebSocket edge infrastructure lists 12 regions and 750+ edge locations. Best-effort support, not a production SLA.
- Pro starts at $29/month for a 1,000-MAU annual bundle; Business starts at $349/month. Published paid plans include 99.999% SLO/SLA distinctions by tier.
- **Assessment:** feature-rich managed candidate and useful development fallback, but 500 concurrent connections makes Free unsuitable for a large live audience.

**Pusher Channels**
- Sandbox Free: 200,000 messages/day and 100 concurrent connections.
- Startup $49/month: 1 million messages/day and 500 concurrent connections; Pro $99/month: 4 million messages/day and 2,000 connections.
- Fan-out is charged as messages: one publish to 50 subscribers counts as 51 messages. Connection limits are hard caps; enterprise can quote much larger scale.
- **Assessment:** straightforward hosted WebSocket Pub/Sub, but Free is a small development tier. Message fan-out can become a major cost driver for spectator or broadcast features.

**PubNub**
- Free: 200 MAUs or 1 million transactions/month, whichever limit is reached first; 1 GB message persistence with 7-day history; no credit card.
- Connections and channels are listed as unlimited across plans, but that does not mean unlimited messages, transactions, storage or throughput.
- Paid Intro is $25/month for 500 MAUs and 1.5 million transactions; Growth $98/month for 1,000 MAUs and 3 million transactions. Pro is custom and advertises 99.999% uptime SLA.
- APAC-only storage/routing options are advertised; confirm exact regional routing and latency contractually.
- **Assessment:** useful additional managed candidate, but the free MAU/transaction cap is very small and does not qualify as a free production fallback for 1M users.

**Liveblocks**
- Free is no-card and intended for personal development, prototyping and testing; it is explicitly limited to non-commercial personal projects.
- Free allowances: 3,000 realtime collaboration minutes/month, 3M realtime data storage updates, 1 GB realtime data, 500 active rooms/month, 10 simultaneous connections per room, unlimited project connections subject to other limits, and 500 active room-hours/month.
- Pro starts at $30/month monthly or $25/month annual with $30 monthly credits; 1,000 active rooms and 10 simultaneous connections per room. Team starts at $600/month monthly or $500 annual with 100,000 active rooms and 50 simultaneous connections per room.
- **Assessment:** strong collaboration-specific option, not a generic chat backend. Free non-commercial restriction means it is not an eligible commercial production fallback.

**Stream Chat**
- Build Free: no credit card, 1,000 MAUs and 100 concurrent connections; maker offer advertises $100 monthly credit subject to fewer than five team members, less than $10k monthly revenue and availability/eligibility.
- Start paid plan: $399/month annual or $499 monthly for 10,000 MAUs and 500 concurrent connections; additional MAUs and concurrent connections are billed. Enterprise offers custom scale and advertised 99.999% SLA.
- Stream describes support for large-scale chat and media; the Free plan remains quota-limited and the Maker offer is conditional, not a guaranteed permanent general free tier.
- **Assessment:** chat-specific candidate, but not a qualified free 1M-user fallback.

**Supabase Realtime**
- Free quota: 2 million realtime messages and 200 peak concurrent connections. Pro/Team quota: 5 million messages and 500 peak connections; overages are $2.50 per million messages and $10 per 1,000 peak connections.
- Supports Broadcast, Presence and Postgres Changes. Realtime usage is billed separately from database, egress and other Supabase usage.
- Supabase Free projects pause after one week of inactivity; Pro starts at $25/month and includes higher limits.
- **Assessment:** convenient when already using Supabase, but the Free connection/message ceilings are low for a large realtime product. Do not treat unlimited API requests on the pricing page as unlimited Realtime usage.

**Firebase Realtime Database**
- Spark no-cost usage includes 1 GB stored data and 10 GB/month downloads. Blaze retains these no-cost allowances but bills usage above them.
- Documented simultaneous-connection limit is 100 on Spark and 200,000 per database on paid plans. Firebase notes that 10 million MAUs can still correspond to fewer than 200,000 simultaneous connections depending on usage.
- A single database documents approximately 100,000 simultaneous responses/second; multiple databases may be needed beyond documented limits. Monitor connection count, downloads, storage and load.
- **Assessment:** one of the more explicit published concurrency ceilings, but Spark's 100-connection cap is not production scale. Blaze is metered and requires billing configuration; no free 1M-concurrent entitlement is established.

**Cloudflare Durable Objects / WebSockets**
- Durable Objects are available on Workers Free and Paid; Free supports SQLite-backed objects. Free Durable Objects have 100,000 requests/day, 13,000 GB-seconds/day, 50 million SQL rows read/day, 100,000 rows written/day and 5 GB total storage as published product limits.
- Requests include HTTP/RPC/WebSocket message operations; exceeding any Free limit can cause further operations to fail until reset. These are not unlimited connections or guaranteed message throughput.
- Each individual Durable Object is single-threaded with a soft limit of about 1,000 requests/second; many objects can scale horizontally. Design room/session sharding to avoid one hot object becoming a bottleneck.
- WebSocket hibernation can reduce idle compute costs, but message frequency, CPU, storage and fan-out still consume quota. Free plan has no production SLA.
- **Assessment:** strong candidate for custom stateful realtime coordination within the Cloudflare ecosystem, but it is a platform primitive, not a turnkey chat/moderation/history service. Separate product limits apply.

**Cloudflare Realtime SFU / TURN**
- Published Realtime pricing lists the first 1,000 GB/month of egress free, then $0.05/GB; SFU and TURN share this allowance. Ingress is free for SFU publications.
- WebSocket adapter egress shares Realtime billing; Workers, Durable Objects and other services are billed separately.
- **Assessment:** useful WebRTC/SFU candidate, but 1 TB free egress is not equivalent to 1M users at arbitrary call duration/video quality. Calculate media minutes, participants, bitrate, relay ratio and regional routing before any selection.

### 3. Self-hosted and open-source alternatives

- **Centrifugo:** open-source realtime messaging server supporting WebSocket, SSE, HTTP streaming, WebTransport and gRPC; includes channel subscriptions, presence, history/recovery and horizontal clustering with Redis-compatible brokers, PostgreSQL or NATS. Its project site describes a one-million-WebSocket-connection benchmark on comparable modern-server hardware. Treat that as a vendor/project benchmark, not a guarantee for our workload or a free hosted service.
- **Socket.IO:** open-source realtime event library with reconnection, rooms and fallback transports. Multi-node deployment requires a compatible adapter/broker and sticky-session strategy where polling is used; Socket.IO alone is not a managed globally distributed service.
- **NATS / NATS JetStream:** open-source messaging infrastructure; useful broker/backplane for horizontally scaled realtime nodes. JetStream adds persistence/consumer semantics but requires operating, monitoring and securing the cluster.
- **Redis Pub/Sub / Valkey:** low-latency fan-out/backplane options; classic Pub/Sub is at-most-once and does not provide durable replay. Use Streams or another durable queue where persistence/recovery is required. Redis-compatible managed free tiers have their own separate quotas.
- **WebRTC SFU software:** mediasoup, LiveKit open source and Janus are candidate software projects for self-managed media forwarding. Software licensing does not remove server bandwidth, TURN egress, regional placement, monitoring, abuse protection or on-call costs.
- Self-hosted solutions may avoid per-MAU SaaS charges, but they are not zero-cost infrastructure and require HA, capacity planning, TLS, autoscaling, broker durability, observability, patching, backup and incident response.

### 4. Provider comparison and fallback qualification

| Provider | Permanent free offer | Main hard limit / caveat | Commercial production fallback status |
|---|---|---|---|
| Ably | Yes, no card | 500 MAU, 500 concurrent connections, 6M messages/month | Not qualified for 1M-user capacity |
| Pusher Channels | Yes | 100 concurrent connections, 200k messages/day | Not qualified |
| PubNub | Yes, no card | 200 MAU or 1M transactions/month | Not qualified |
| Liveblocks | Yes, no card | Non-commercial personal use; 10 connections/room | Not eligible for commercial production |
| Stream Chat Build | Yes, no card | 1,000 MAU, 100 concurrent connections | Not qualified |
| Supabase Realtime | Yes | 200 peak connections, 2M messages/month | Not qualified |
| Firebase RTDB Spark | Yes | 100 simultaneous connections, 1 GB storage, 10 GB downloads | Not qualified |
| Cloudflare Durable Objects | Yes, within Workers Free | 100k requests/day and daily compute/storage quotas | Conditional platform primitive; not turnkey realtime |
| Cloudflare Realtime SFU | 1 TB monthly egress allowance | $0.05/GB after allowance; other services separate | Conditional media candidate, not unlimited |
| Centrifugo / NATS / Socket.IO | Open-source software | Requires paid/allocated compute and operations | Potential portable fallback, infrastructure not free |

**Fallback rule:** Do not count multiple free tiers as reliable failover unless they are independent, tested, compatible and capable of receiving the same workload. A free tier with a 100–500 connection cap is a development contingency, not a production fallback for a large live event. At least two independent, permanent-free, commercial-use managed providers with verified 1M-user production capacity are **not established** by this research.

### 5. 1M-user capacity model

Registered users are not simultaneous connections. Model at least:
- registered users, MAU, DAU and peak concurrent connected devices;
- peak connection arrivals/reconnect storms per second;
- messages published/second, average payload size and fan-out recipients;
- per-user subscriptions, rooms/channels, presence updates and heartbeat frequency;
- durable vs ephemeral events, message retention and offline delivery;
- p50/p95/p99 latency by ISP and geography, packet loss and reconnect behavior;
- WebSocket egress, media egress, TURN relay ratio, bitrate and session duration;
- hot-room concentration (e.g. a major tournament final), shard count and backplane throughput;
- rate limits, abuse traffic, quotas, provider outage and failover capacity.

Illustrative event fan-out: one event published to 50,000 subscribers creates 50,000 deliveries at the transport layer, even if the publisher sent only one event. Pusher explicitly counts one publish to 50 subscribers as 51 messages. A broadcast architecture must therefore be load-tested with realistic subscriber distribution and payload sizes.

A 1M registered-user product with 1% peak concurrency means 10,000 live connections; 5% means 50,000; 20% means 200,000. These are scenarios, not forecasts. The Firebase paid-plan 200,000-connection-per-database documented limit is a useful comparison point, not a universal capacity guarantee.

### 6. Philippines and Aklan latency validation

- Ably advertises globally distributed edge regions/locations; PubNub offers APAC data-routing choices; Stream advertises a global edge network. Public marketing statements do not prove the nearest route or a specific Manila POP for every service.
- Firebase database region selection affects data path and should be explicitly checked; do not infer Philippine data residency from a global edge network.
- Cloudflare Durable Objects are globally addressable but state placement and request routing need explicit design and measurement.
- Run real WebSocket connect, publish, fan-out, reconnect and heartbeat tests from multiple Philippine networks, including mobile data and fixed broadband. Include Lezo/Aklan last-mile measurements; a Manila or Singapore region label is not a latency guarantee.
- For WebRTC, measure SFU region, TURN relay selection, packet loss, jitter, round-trip time and uplink/downlink bitrate under mobile-network conditions.

### 7. Required safeguards and acceptance tests

1. Authenticate the WebSocket handshake with short-lived credentials; never expose provider secrets in clients.
2. Authorize every room/channel subscription server-side, including tenant, tournament, private game and moderation boundaries.
3. Validate payload schema, size, rate and event type; enforce per-user, per-device, per-IP and per-room limits.
4. Make durable game results, ratings and chat history authoritative in the database, not in ephemeral presence or broadcast state.
5. Use sequence/version numbers, idempotency keys and snapshot recovery for reconnects; document delivery semantics (at-most-once, at-least-once or application-level exactly-once effect).
6. Prevent duplicate event processing and replay attacks; expire presence leases after disconnect/timeouts.
7. Isolate hot rooms, shard fan-out, bound subscriber counts and apply backpressure rather than allowing unbounded queues.
8. Test mass reconnects, regional/provider outage, broker failure, quota exhaustion, slow clients, dropped messages and cold-start behavior.
9. Measure p95/p99 latency and actual bandwidth from Philippine ISPs; do not infer performance from provider POP counts or benchmark headlines.
10. Set hard billing protections and alerts for any metered plan. Never enable paid usage or automatic overage without explicit owner approval.

### 8. D41 assessment

- **Best managed development candidates:** Ably, PubNub, Pusher, Stream Build, Supabase Realtime and Firebase Spark, each with strict limits.
- **Collaboration-specific candidate:** Liveblocks, but its Free plan is non-commercial and cannot be treated as an eligible commercial fallback.
- **Cloudflare-native candidate:** Durable Objects for custom WebSocket/session coordination; Realtime SFU/TURN for separately evaluated WebRTC media. Their quotas and billing dimensions are distinct.
- **Portable open-source candidate:** Centrifugo with NATS or Redis/Valkey backplane; requires real compute and operational budget.
- **Commercial 1M-user fallback pair:** not verified. No managed free provider pair is approved for production.
- **1M-user / 1M-concurrent capacity:** NOT VERIFIED. Must be established through a workload model, quota/contract review and repeatable load tests.

### 9. Official references

- Ably Free package and quotas: https://ably.com/docs/platform/pricing/free
- Ably plans and pricing: https://ably.com/pricing/
- Pusher Channels pricing and message counting: https://pusher.com/channels/pricing/
- PubNub pricing and free limits: https://www.pubnub.com/pricing/
- Liveblocks plans and Free restrictions: https://liveblocks.io/docs/pricing/plans
- Stream Chat pricing and limits: https://getstream.io/chat/pricing/
- Supabase Realtime pricing: https://supabase.com/docs/guides/realtime/pricing
- Supabase pricing: https://supabase.com/pricing/
- Firebase Realtime Database billing: https://firebase.google.com/docs/database/usage/billing
- Firebase Realtime Database limits: https://firebase.google.com/docs/database/usage/limits
- Cloudflare Durable Objects pricing: https://developers.cloudflare.com/durable-objects/platform/pricing/
- Cloudflare Durable Objects limits: https://developers.cloudflare.com/durable-objects/platform/limits/
- Cloudflare Realtime SFU/TURN pricing: https://developers.cloudflare.com/realtime/sfu/platform/pricing/
- Centrifugo introduction and scale model: https://centrifugal.dev/docs/getting-started/introduction
- Centrifugo project and benchmark context: https://centrifugal.dev/
- Socket.IO documentation: https://socket.io/docs/v4/
- NATS documentation: https://docs.nats.io/
- LiveKit open source: https://github.com/livekit/livekit
- mediasoup documentation: https://mediasoup.org/documentation/

**D41 status: RESEARCHED AND DOCUMENTED. Provider research only. No application code, provider account, credentials, billing, external execution, staging, production resources or deployment changed.**


## D42 — Voice, video calls, live streaming, recording and media delivery providers

**Scope:** provider research only. This addendum distinguishes interactive calls, WebRTC relay/SFU, one-to-many live streaming, video-on-demand, recording and playback. A provider's free SDK or free account does not mean free media transport at scale.

### 1. Workload categories

- **Voice/video calling:** two-way interactive media. Costs usually scale with participant minutes, media egress, TURN relay and recording.
- **SFU (Selective Forwarding Unit):** receives one or more publisher tracks and forwards selected tracks to subscribers. Required for practical group calls and interactive multi-viewer sessions; it is not the same as a CDN.
- **TURN:** relays peer-to-peer traffic when NAT/firewall traversal fails. TURN egress is a material cost and should be measured by relay ratio.
- **One-to-many live streaming:** a small number of broadcasters reach large audiences. HLS/LL-HLS is usually more economical at large audiences than a separate WebRTC connection per viewer; latency is higher.
- **Interactive low-latency streaming:** WebRTC-based broadcast supports sub-second interaction but typically has higher per-viewer transport cost.
- **Video-on-demand (VOD):** upload, encode/transcode, store, package and deliver recorded content. Storage and delivered viewing minutes are separate cost drivers.
- **Recording/transcription:** server-side recording, composition, captions and transcription create additional compute/storage and sometimes per-participant-minute costs.

### 2. Managed interactive media and WebRTC providers

**LiveKit Cloud**
- Build plan includes 5,000 WebRTC participant minutes/month and 50 GB downstream data transfer, plus 60 transcode minutes and 60 track-egress minutes. The included allowances are hard caps on Build; requests fail when an allowance is exhausted.
- Enterprise can be configured with custom limits and annual commitments. LiveKit Cloud metering includes participant minutes, downstream GB, transcoding and egress; do not model the free plan as unlimited simply because the SDK is open source.
- **Assessment:** strong developer candidate for interactive calls and programmable SFU workflows. Free allowance is a small pilot budget, not a 1M-user fallback. Confirm signup/payment requirements and current plan terms in the account before treating it as no-card.
- Official quotas: https://docs.livekit.io/deploy/admin/quotas-and-limits/

**Jitsi as a Service (JaaS)**
- JaaS advertises free service for unlimited minutes with up to 25 endpoints. This is a hosted Jitsi embedding service, not a promise of unlimited endpoints or a 1M-user capacity tier.
- Jitsi's own page says embedding meetings in a commercial app should use JaaS; the old approach of embedding meet.jit.si is no longer offered as the same supported integration path.
- **Assessment:** useful small-room hosted fallback candidate; 25 endpoint cap makes it unsuitable for large group calls or mass audience broadcast. Verify commercial terms, recording limits, account conditions and exact definition of endpoint before adoption.
- Official page: https://jitsi.org/jaas/

**Agora Video Calling / Streaming SDK**
- Pricing page advertises 10,000 free minutes. Minutes are per participant, not per room; one 10-person call lasting 60 minutes consumes 600 participant minutes.
- Published standard rates: audio-only $0.99/1,000 minutes; HD video $3.99/1,000 participant minutes; Full HD $8.99/1,000; 2K $15.99/1,000; 2K+ $35.99/1,000. Prepaid bundle pricing begins at $45.99/month for 50,000 minutes. Free-plan overuse policy is service suspension.
- **Assessment:** capable commercial SDK candidate and potentially predictable paid usage; 10k free minutes are only a trial-scale allowance. Whether payment card is required for signup is not established by the pricing page and must be checked.
- Official pricing: https://www.agora.io/en/pricing/video-calling/

**Twilio Video**
- Usage-based pricing starts at $0.004 per participant-minute for a Group Room, up to 50 participants. TURN relay is listed as unlimited within the product, but the media usage remains billable.
- Recording costs $0.004 per participant-minute; composition $0.01 per composed minute; first 10 GB media storage free then $0.00167/GB/day. Transcription is separately priced at $0.027 per room-minute.
- Initial trial credit is promotional credit, not a permanent free tier.
- **Assessment:** mature commercial candidate with participant-minute cost clarity; not a permanent-free fallback. Include recording, composition, transcription and storage in cost model.
- Official pricing: https://www.twilio.com/en-us/video/pricing

**Cloudflare Realtime SFU and TURN**
- SFU and TURN egress share a 1,000 GB/month free allowance. Beyond that, published egress is $0.05/GB. Ingress into SFU is free; TURN billing is measured on traffic sent from Cloudflare to the TURN client. STUN is free.
- TURN and SFU solve different topologies: TURN relays peer-to-peer paths through NAT/firewalls; SFU forwards media for group calls or one-to-many fan-out. The provider recommends selecting based on topology, not assuming TURN replaces SFU.
- TURN runs on Cloudflare's global network with anycast routing; nearest edge selection is not a guarantee of Aklan-to-peer latency or a local media compute region.
- Workers, Durable Objects and other components have separate quotas/billing.
- **Assessment:** strong candidate for media relay and SFU evaluation, but 1 TB egress free is a limited allowance, not 1M-user capacity. Metered egress requires explicit owner approval and hard cost controls.
- Official pricing: https://developers.cloudflare.com/realtime/sfu/platform/pricing/
- TURN FAQ: https://developers.cloudflare.com/realtime/turn/faq/

### 3. Managed live streaming and VOD providers

**Cloudflare Stream**
- Ingress and encoding are free. Storage is prepaid in $5 increments per 1,000 minutes of stored video. Delivery is post-paid at $1 per 1,000 minutes delivered; bandwidth is included in delivered-minute pricing.
- On-demand and live video use the same delivery-minute model. A viewer watching 30 minutes consumes 30 delivered minutes; 1,000 viewers watching 30 minutes consume 30,000 delivered minutes ($30 at the published rate).
- Stream Live WebRTC delivery billing began October 15, 2026; WebRTC WHEP playback is counted as delivered minutes. RTMP/SRT live and VOD playback are also delivered-minute metered.
- WebRTC broadcasts currently cannot be recorded according to the pricing documentation; RTMP/SRT live recordings consume storage.
- **Assessment:** straightforward hosted VOD and live delivery candidate, but not free. The per-viewer-minute model is critical for large audience events.
- Official pricing: https://developers.cloudflare.com/stream/pricing/

**Mux**
- Free plan: no credit card to start, 100,000 monthly delivery minutes, 10 stored videos, and on-demand videos only. It does not include live video on the Free plan.
- Pay-as-you-go includes 100,000 delivery minutes before usage charges, $20 monthly usage credit, and supports live plus VOD. Basic video delivery after the included allowance starts at $0.0008/minute; storage starts at $0.0024 per stored minute/month for up to 720p. Live input quality tiers can have separate charges.
- **Assessment:** useful VOD development candidate with a meaningful free allowance; do not count the VOD-only Free plan as a live-streaming fallback. Paid live capability is metered.
- Official pricing: https://www.mux.com/pricing

**Amazon Interactive Video Service (IVS)**
- New AWS accounts receive a time-limited first-12-month Free Tier: 5 hours basic live input, 100 hours SD output/month, 20 participant hours, 5 hours server-side composition, 13,500 messages sent and 270,000 delivered per month. This is not a permanent-free offer.
- Low-Latency Streaming bills input and viewer output separately; Real-Time Streaming bills participant hours; chat bills messages sent and delivered. Published basic input is $0.20/hour, standard $2/hour, advanced SD $0.50/hour, advanced HD $0.85/hour; viewer output varies by resolution and billing region.
- AWS explicitly includes the Philippines in its South East Asia video-output and participant-hour billing region. That identifies a pricing region, not a guarantee of a Manila media edge or low latency for every ISP.
- **Assessment:** credible commercial broadcast provider with regional pricing, but free offer is time-limited and small. Estimate both input and output before selecting.
- Official pricing: https://aws.amazon.com/ivs/pricing/

**YouTube Live**
- YouTube provides a public live platform and embed playback, with API management subject to YouTube Data API quota. Default project quota includes 10,000 units/day for most endpoints; search.list and videos.insert have separate 100/day buckets. Live API methods consume the applicable quota.
- YouTube live broadcasts support normal, low and ultra-low latency settings, with feature/quality tradeoffs. Availability, live eligibility, copyright rules, platform policies and channel restrictions apply.
- **Assessment:** practical external broadcast/embedding option for public events when YouTube is the publisher/platform. It is not a private in-app WebRTC room, not a white-label media backend, and does not provide control over platform ads, recommendation or viewer identity. API quota is not a video delivery concurrency guarantee.
- Official quota calculator: https://developers.google.com/youtube/data/determine_quota_cost
- Live broadcast API: https://developers.google.com/youtube/v3/live/docs

### 4. Open-source and self-hosted alternatives

- **LiveKit Server:** Apache-2.0 open-source WebRTC SFU stack. Self-hosting avoids LiveKit Cloud participant-minute billing, but requires compute, public UDP/TCP networking, TURN, bandwidth, autoscaling, monitoring, recording storage and on-call operations. Cloud plan quotas do not describe self-hosted capacity.
- **Jitsi Meet:** open-source video conferencing stack; can be self-hosted. Production deployment needs Jitsi Videobridge capacity, signaling, authentication, TURN, monitoring and horizontal scaling.
- **mediasoup:** open-source Node.js WebRTC SFU library; highly programmable but requires implementing signaling, room orchestration, recording and operational controls.
- **Janus WebRTC Server:** open-source general-purpose WebRTC server with plugins; requires plugin/security/cluster operations and capacity validation.
- **OvenMediaEngine:** open-source media server supporting WebRTC, LL-HLS and RTMP workflows; candidate for self-managed live streaming, with compute and outbound bandwidth costs.
- **SRS (Simple Realtime Server):** open-source media server supporting RTMP, WebRTC, HLS and related streaming protocols; self-hosted capacity depends on network and transcoding configuration.
- **OBS Studio:** free/open-source broadcaster software for creators; it is an encoder/production tool, not a hosted media delivery provider.
- **FFmpeg:** open-source media processing tool; encoding/transcoding is CPU/GPU intensive and requires compute.
- Open-source license cost is not infrastructure cost. A self-hosted SFU/media stack is not $0 unless a suitable free host and sufficient bandwidth are separately proven.

### 5. Provider comparison and fallback qualification

| Provider | Free offer | Main limitation | Production fallback status |
|---|---|---|---|
| LiveKit Cloud Build | 5,000 participant minutes, 50 GB downstream | Hard caps; signup card terms unverified | Small pilot only |
| JaaS | Unlimited minutes up to 25 endpoints | Endpoint cap | Small meeting fallback candidate |
| Agora | 10,000 participant minutes | Per-participant usage; suspension after free quota | Development/low-volume only |
| Twilio Video | Trial credit | Paid from $0.004 participant-minute | Not permanent free |
| Cloudflare Realtime SFU/TURN | 1 TB shared egress/month | $0.05/GB beyond allowance | Conditional; metered and no 1M proof |
| Cloudflare Stream | No free delivery allowance identified | $1/1,000 delivered minutes + storage | Paid candidate |
| Mux | 100k delivery minutes, 10 VOD videos | Free plan VOD-only; no live | VOD development candidate |
| Amazon IVS | First 12 months, small monthly allowance | Time-limited, input/output metered | Paid broadcast candidate |
| YouTube Live | Public platform/embed | Platform rules, API quotas, not private app media | External public-broadcast fallback |
| LiveKit/Jitsi/mediasoup/Janus/SRS/OvenMediaEngine | Free software | Infrastructure, egress and operations not free | Portable self-host option, capacity unverified |

**Fallback conclusion:** At least two independent managed providers exist for paid media workloads, but two independent permanent-free managed providers qualified for commercial production and 1M-user scale are **not verified**. JaaS's 25-endpoint offer, LiveKit Build, Agora's 10k minutes and Cloudflare's 1TB egress are useful evaluation allowances, not a 1M-user guarantee.

### 6. 1M-user capacity and cost model

A million registered accounts says little about media load. Track separately:
- MAU, DAU, peak concurrent users and simultaneous active publishers;
- average call duration, participant count per room, camera-on ratio and audio-only ratio;
- WebRTC subscriber fan-out, SFU egress, TURN relay percentage and packet retransmission;
- live broadcast audience, bitrate, resolution mix, watch duration and CDN cache efficiency;
- video uploads/minute, stored minutes, retention, encoding ladder, playback minutes and downloads;
- recording percentage, composition, transcription, captions and export retention;
- geographic/ISP distribution, peak events, reconnect storms and failover headroom.

Illustrative WebRTC egress:
- At 1 Mbps average delivered media for one hour, one viewer receives about 450 MB (decimal units).
- 1,000 simultaneous viewers for one hour ≈ 450 GB outbound.
- 100,000 viewers for one hour ≈ 45 TB outbound.
- 1,000,000 viewers for one hour ≈ 450 TB outbound.
- At Cloudflare's published $0.05/GB beyond the shared 1,000 GB allowance, the 1M-viewer illustration is roughly $22,450 for that hour, assuming all 450,000 GB is billable egress and excluding any other services. Actual codecs, bitrate, retransmissions, audio/video mix and billing measurement change the result.

Illustrative video delivery:
- 1,000,000 viewers × 30 minutes each = 30 million delivered minutes.
- Cloudflare Stream's published $1 per 1,000 delivered minutes implies $30,000 before stored-video capacity.
- Mux's free 100k monthly delivery minutes would cover only 0.33% of that example; its free tier is VOD-only.
- These are arithmetic scenarios, not forecasts or provider capacity guarantees.

**Architecture implication for later design (not an architecture decision here):** public large-audience streams should be evaluated separately from interactive rooms. A CDN/HLS broadcast is usually a different cost and scaling problem from WebRTC multi-party sessions. Do not send a million viewers through a million independent interactive WebRTC sessions unless the product truly requires that interactivity and the budget is approved.

### 7. Philippines and Aklan validation

- Amazon IVS explicitly groups the Philippines in its South East Asia pricing region. This is useful for cost estimation, but not a route/latency SLA.
- Cloudflare Realtime TURN uses anycast to connect to a nearby available Cloudflare edge. This does not guarantee the other peer, SFU or origin is equally close.
- Public pricing/marketing pages for Agora, LiveKit, JaaS, Mux and Twilio do not by themselves establish the exact media POP or optimal route for a user in Lezo, Aklan.
- Test on at least two fixed-line and two mobile networks in the Philippines. Record ICE candidate type, direct-vs-relayed ratio, TURN region, SFU region, RTT, jitter, packet loss, bitrate adaptation, call setup time and reconnect success.
- For video playback, measure startup time, rebuffer ratio, rendition changes, CDN cache hit, throughput and mobile-data consumption.
- Confirm data processing locations, recording storage region, retention, subprocessors and DPA before any personal video/audio is processed.

### 8. Security, privacy and acceptance requirements

1. Use short-lived signed room tokens; never expose provider API secrets in mobile/web clients.
2. Enforce room admission, participant roles, host privileges, recording consent and tenant boundaries server-side.
3. Use TURN credentials with short expiration; rotate them and prevent public relay abuse.
4. Set maximum room size, bitrate, resolution, recording duration and upload size.
5. Protect live ingest endpoints with stream keys or signed ingest credentials; rotate and revoke compromised keys.
6. Obtain explicit consent before recording/transcribing; define retention, deletion, export and access audit.
7. Moderate live chat and user-generated media separately from transport security; provide report/block/ban and incident response.
8. Validate end-to-end encryption requirements and understand when SFU forwarding, server-side recording, transcription or moderation requires server access to media.
9. Load test peak audience, hot rooms, regional outage, TURN failure, SFU restart, mobile network change, slow clients and reconnect storms.
10. Set hard billing caps/alerts and verify whether quota exhaustion suspends, rejects or bills. Never enable automatic paid overage without explicit owner approval.

### 9. D42 assessment

- **Interactive WebRTC candidates:** LiveKit Cloud, JaaS, Agora, Twilio Video and Cloudflare Realtime SFU/TURN, with materially different pricing units and limits.
- **Best small free meeting candidate:** JaaS advertises unlimited minutes up to 25 endpoints; it is not a large-audience service.
- **Best free VOD evaluation candidate:** Mux Free provides 100k delivery minutes and 10 stored videos, but VOD only.
- **Best public broadcast fallback:** YouTube Live embed for public publisher streams, subject to platform eligibility and API quotas; not private/white-label media.
- **Commercial broadcast candidates:** Amazon IVS and Cloudflare Stream; model input and viewer delivery separately.
- **Open-source route:** LiveKit Server, Jitsi, mediasoup, Janus, SRS and OvenMediaEngine; none is infrastructure-free.
- **Two permanent-free managed commercial providers for 1M users:** NOT VERIFIED.
- **1M-user media capacity:** NOT VERIFIED; must be proven with audience/bitrate/duration model, egress budget, regional tests and load/failover evidence.

### 10. Official references

- LiveKit Cloud quotas: https://docs.livekit.io/deploy/admin/quotas-and-limits/
- Jitsi as a Service: https://jitsi.org/jaas/
- Agora Video Calling pricing: https://www.agora.io/en/pricing/video-calling/
- Twilio Video pricing: https://www.twilio.com/en-us/video/pricing
- Cloudflare Realtime SFU pricing: https://developers.cloudflare.com/realtime/sfu/platform/pricing/
- Cloudflare TURN FAQ: https://developers.cloudflare.com/realtime/turn/faq/
- Cloudflare Stream pricing: https://developers.cloudflare.com/stream/pricing/
- Mux pricing: https://www.mux.com/pricing
- Amazon IVS pricing: https://aws.amazon.com/ivs/pricing/
- Amazon IVS features: https://aws.amazon.com/ivs/features/
- YouTube Data API quota calculator: https://developers.google.com/youtube/data/determine_quota_cost
- YouTube Live Streaming API: https://developers.google.com/youtube/v3/live/docs
- LiveKit Server: https://github.com/livekit/livekit
- Jitsi Meet: https://github.com/jitsi/jitsi-meet
- mediasoup: https://mediasoup.org/
- Janus: https://janus.conf.meetecho.com/
- OvenMediaEngine: https://github.com/AirenSoft/OvenMediaEngine
- SRS: https://github.com/ossrs/srs
- OBS Studio: https://obsproject.com/

**D42 status: RESEARCHED AND DOCUMENTED. Provider research only. No application code, provider account, credentials, billing, external execution, staging, production resources or deployment changed.**


## D43 — SMS, OTP, phone verification, sender IDs and automated voice-call providers

**Scope:** provider research only. This addendum evaluates SMS transport, managed OTP verification, sender-ID compliance, voice-call fallback and phone verification. It does not authorize account creation, provider onboarding, paid usage or integration.

### 1. Core distinctions

- **SMS gateway:** submits messages to carrier routes and returns delivery receipts. It does not necessarily generate or validate OTPs.
- **Managed Verify API:** generates or validates codes, applies attempt limits and may orchestrate SMS/voice/WhatsApp fallback. It charges a verification fee plus channel delivery in many cases.
- **Sender ID:** the brand/name shown to a recipient. Philippine A2P alphanumeric sender IDs require pre-registration on networks; generic OTP/INFO labels may be rejected.
- **Phone number validation/intelligence:** checks format, carrier/type or reachability. It does not prove the person owns the number; ownership requires a challenge.
- **Voice OTP:** automated call/text-to-speech fallback when SMS delivery fails or a user cannot receive SMS. PSTN call cost is usually materially higher than SMS.
- **Delivery receipt:** a carrier/provider status is not proof that a user read or successfully received the OTP. Track submitted, accepted, delivered, expired and verified as separate states.

### 2. Philippine domestic SMS gateway candidates

**Semaphore (Philippines)**
- Official site advertises outbound SMS at ₱0.56/text excluding VAT; FAQ lists ₱0.56 per credit inclusive of VAT for a standard 160-byte message. Long messages are segmented and consume multiple credits.
- Its dedicated OTP endpoint routes through a dedicated OTP traffic route and costs 2 credits per 160-character SMS. At the FAQ's ₱0.56/credit figure, that is approximately ₱1.12 per OTP SMS before any other account-specific terms; verify current dashboard pricing and tax treatment before procurement.
- FAQ says sender names are up to 11 alphanumeric characters, require approval (up to 5 business days), first sender name free and additional names charged. Its website lists Globe, Smart, Sun and DITO reach; confirm current carrier route coverage and delivery performance in an actual test.
- **Assessment:** strongest local OTP/SMS candidate to evaluate first because it documents a dedicated OTP route and domestic carrier coverage. It is paid per credit, not a free production provider.
- Official sources: https://www.semaphore.co/ ; https://api.semaphore.co/faq ; https://api.semaphore.co/docs

**PhilSMS**
- Official website advertises starting rates from ₱0.35/SMS with no minimum top-up, and states it uses official routes to Smart, DITO and Globe.
- Website states the public pricing table is visible after account creation; SMS credits are valid for one year and validity refreshes with each top-up. Free trial is 5 SMS credits, which is trial credit, not a permanent-free tier.
- Sender ID can be registered without charge according to the FAQ; registration may take 2–3 days for telco approval. The stated 11-character limit and registration rules remain subject to telco/provider approval.
- Website says service currently supports Philippine numbers only. The exact API throughput, delivery SLA, peak capacity, route-specific carrier success rate and commercial-use contract should be obtained in writing.
- **Assessment:** useful local cost-comparison and potential backup candidate. Five trial SMS are not a production fallback; verify its routes and independent carrier connectivity before counting it as a failover.
- Official sources: https://www.philsms.com/ ; https://www.philsms.com/index.php

**m360**
- Published packages start at ₱299/month with up to ₱450 consumable credit and one Sender ID; Medium starts at ₱4,999/month with up to ₱7,500 credit and six Sender IDs; Enterprise starts at ₱50,000/month with up to ₱75,000 credit and 14 Sender IDs.
- m360 provides SMS, WhatsApp, email and other messaging through a unified platform. API access requires an active account and approved App Key/App Secret. Only Sender IDs provisioned and approved by m360 are accepted; sandbox access is available on request.
- Documentation supports delivery receipts via webhook/email/report and inbound messages through passthrough webhooks. Its STOP/ON opt-out flow and opt-out list must be respected.
- **Assessment:** credible local commercial aggregator candidate and useful backup to evaluate. Published package credits are not free usage; confirm the effective per-SMS rate, network route diversity, SLA, OTP-specific route and burst throughput.
- Official sources: https://www.m360.com.ph/pricing ; https://developers.m360.com.ph/faqs

### 3. International SMS and managed verification providers

**Twilio Programmable Messaging / Verify**
- Twilio's Philippines SMS page (pricing marked current as of November 2026) lists outbound SMS at $0.241 per segment for mobile numbers and alphanumeric sender IDs; additional carrier fees may apply and international customers may pay higher prices. Messages are charged per segment, not per API request.
- Twilio Verify lists $0.05 per successful verification plus channel delivery fees. Failed, expired or incomplete verification does not incur the $0.05 base verification fee, but underlying channel delivery attempts can still be billed.
- Twilio states its trial starts without a credit card; trial credit is not a permanent-free production allowance. Sender ID registration documents for the Philippines include brand/company evidence and LOAs for Smart, Globe and DITO.
- Programmable Voice Philippines page lists outbound local calls $0.2066/min and mobile calls $0.2938/min; browser/app SDK voice is $0.004/min. Local number rental and other call legs/features add cost.
- **Assessment:** mature global option with detailed pricing and Verify workflow, but Philippine outbound SMS is expensive relative to local gateways. Use as a commercial benchmark or independent route candidate only after route/carrier tests.
- Official sources: https://www.twilio.com/en-us/sms/pricing/ph ; https://www.twilio.com/en-us/verify/pricing ; https://www.twilio.com/en-us/guidelines/ph/sms ; https://help.twilio.com/articles/360046676193-Documents-Required-and-Instructions-to-Register-Your-Alphanumeric-Sender-ID-in-Philippines ; https://www.twilio.com/en-us/voice/pricing/ph

**Vonage Messages / Verify / Voice**
- Vonage Verify supports OTP generation, bring-your-own-code, sender-ID management, workflows and channel failover across SMS, voice, WhatsApp, email and other supported methods. Its Verify Conversion public page lists $0.06084 per successful verification plus messaging/voice rates; Verify Success is sales/volume-based.
- Messages API charges by channel and delivered message; Vonage states platform fees are additional to carrier/provider fees. Native channel failover has no extra orchestration fee, but the channel messages themselves remain billable.
- Philippine guidance (April 2026) requires preregistered alphanumeric sender IDs on all networks; generic IDs such as OTP, Info and Notify are not generally supported. Globe blocks A2P SMS from long codes/virtual numbers; use approved alphanumeric IDs. Smart blocks certain shortened URLs, including bit.ly, across Smart/Sun/DITO and some ported numbers.
- Vonage Voice API is usage-based per second; public regional pages advertise free trial credit without a card, not a permanent-free service. Confirm Philippines-specific route rates in the dashboard/quote.
- **Assessment:** useful managed verification/failover candidate; commercial pricing and PH sender onboarding apply. Do not assume Verify's global channel list means every channel is supported for every Philippine carrier.
- Official sources: https://www.vonage.com.ph/communications-apis/verify/pricing/ ; https://www.vonage.com.ph/communications-apis/messages/pricing/ ; https://api.support.vonage.com/hc/en-us/articles/204017413-Philippines-SMS-Features-and-Restrictions ; https://www.vonage.com.ph/communications-apis/voice/

**Telnyx Messaging / Verify**
- Verify API supports SMS, voice, WhatsApp and flash-call workflows. Published base fee starts at $0.03 per successful verification plus the channel's own delivery charges.
- Telnyx's general SMS pricing advertises a $0.004 per message-part starting rate in its displayed rate table, with carrier pass-through fees and destination-specific rates. That headline is not a verified Philippine delivered price; obtain the current PH route quote.
- Philippine guidance requires pre-registered alphanumeric sender IDs and may require a Letter of Authorization for financial institutions. Generic sender IDs such as Verify, OTP and InfoSMS are not allowed; carriers may overwrite sender IDs even after registration.
- **Assessment:** technically useful multichannel Verify candidate with spend/destination controls, but exact PH price, carrier routes and sender-ID acceptance must be confirmed. Do not use US headline rates as Philippine pricing.
- Official sources: https://telnyx.com/pricing/verify-api ; https://telnyx.com/pricing/messaging ; https://support-v2.telnyx.com/en/articles/6531682-philippines-sms-guidelines

**Sinch**
- Philippines sending requirements state alphanumeric sender ID pre-registration is required; registration requires an indemnity form and may take up to one month for review plus 4–6 weeks for carrier registration.
- Long numbers are inbound-only for the Philippines; outbound messaging from long numbers is not supported. Short codes are available only to local Philippine businesses and are not permitted for OTP, marketing or broadcast according to the published guide.
- **Assessment:** enterprise route candidate, but long registration lead time and country-specific restrictions make it unsuitable as an instant failover. Obtain current PH rate card, SLA, OTP policy and exact carrier routing.
- Official source: https://support.app.sinch.com/hc/en-us/articles/13995288504847-Philippines-Sending-requirements

**Infobip**
- Infobip's Philippines LOA guidance documents carrier-specific sender-ID requirements. Globe registration may require brand/business documentation, signed LOAs and partner/brand-owner authorization; LOA validity may be one year. DITO's requirements include message sample, entity name and traffic type.
- **Assessment:** enterprise aggregator candidate for multi-carrier A2P and sender registration. Public evidence reviewed here does not establish a permanent-free tier or a universal Philippine OTP rate; obtain quote, route matrix, SLA and escalation terms.
- Official source: https://www.infobip.com/docs/essentials/asia-registration/philippines-letter-of-authorization-loa-guidelines

### 4. Philippine sender-ID and carrier compliance findings

- Twilio's PH guideline states that from April 7, 2025, messages with unregistered sender IDs are blocked; a registered alphanumeric sender ID is required. Its brand registration checklist includes company registration evidence and network-specific LOAs.
- Vonage's April 2026 country guide likewise says alphanumeric sender-ID preregistration is mandatory for all networks. It says generic OTP/INFO/Notify-style names are not supported in general and Globe blocks A2P SMS from long codes/virtual numbers.
- Telnyx guidance says generic sender IDs such as Verify, OTP and InfoSMS are not allowed and sender IDs must be pre-registered.
- Sinch states registration may take 4–6 weeks after review; do not leave registration until launch week.
- Provider guides are operational requirements, not a substitute for legal advice or direct carrier confirmation. Do not claim one sender ID registration automatically covers every aggregator/network route.
- Avoid shortened URLs in OTP messages; prefer a plain branded domain or no link. Use only the approved brand sender name, approved templates and opt-in traffic. Maintain STOP/opt-out controls for promotional traffic and separate transactional OTP consent/purpose.
- No provider can promise all-network delivery in every situation; test Smart, Globe, DITO and ported-number cases, and retain a non-SMS alternative such as TOTP/passkeys/recovery codes.

### 5. Voice-call OTP and non-SMS verification alternatives

- **Twilio Voice:** PH outbound local PSTN calls listed at $0.2066/min and mobile calls $0.2938/min; browser/app SDK voice $0.004/min. Per-leg billing, number rental and call features may add costs.
- **Vonage Voice:** per-second Voice API, with Philippines-specific rates requiring dashboard lookup or quote. Vonage Verify can orchestrate voice fallback but the channel is separately billable.
- **Telnyx Verify:** voice-call verification starts at $0.03 per successful verification plus the applicable destination voice rate.
- **Agora Voice:** RTC SDK provides 10,000 free participant minutes in its published free tier, then audio-only list price $0.99 per 1,000 participant minutes. This is in-app internet audio, not PSTN voice OTP to a mobile number.
- **TOTP authenticator apps, passkeys/WebAuthn and recovery codes:** do not depend on SMS carrier delivery and should be evaluated as the primary or preferred step-up methods where product/security requirements allow. They still require secure enrollment, recovery and account-takeover protection.
- **Assessment:** voice OTP is a fallback channel, not a free channel. Prefer passkeys/TOTP for routine MFA; use SMS/voice only where phone ownership or reachability is a real product requirement.

### 6. Provider comparison and fallback qualification

| Provider | Free offer | PH-specific evidence | Qualification |
|---|---|---|---|
| Semaphore | No permanent free production tier verified; API OTP is paid at 2 credits/160-char SMS | Advertises Globe/Smart/Sun/DITO routes; sender-name approval | Local primary candidate to test |
| PhilSMS | 5 SMS trial credits only | Advertises official routes to Smart/DITO/Globe; PH numbers only | Local cost/fallback candidate; trial is not free tier |
| m360 | No permanent free production tier verified; paid plans from ₱299/month | Approved SenderIDs, DLR webhooks, sandbox | Local enterprise/backup candidate |
| Twilio | Trial/no-card signup; no permanent free SMS | PH rate published; carrier-specific sender registration | Global commercial candidate; high listed PH SMS cost |
| Vonage | Trial credit/no card; no permanent free production quota verified | Detailed PH carrier restrictions and Verify workflow | Global commercial candidate |
| Telnyx | Free signup; no PH permanent free allowance verified | PH sender registration and generic SID restrictions | Global commercial candidate; PH rate to quote |
| Sinch | No permanent free PH SMS allowance verified | PH sender registration and route restrictions | Enterprise candidate; long onboarding |
| Infobip | No permanent free PH production allowance verified | PH carrier LOA documentation | Enterprise aggregator candidate |

**Fallback conclusion:** There are multiple local and international paid providers to evaluate, but there are **zero verified permanent-free, commercial production SMS/OTP providers** in this research. Do not count trial credits as a fallback. A meaningful SMS failover pair must use independent carrier routes/aggregators, support the approved brand sender ID, have separate credentials and spend limits, and be tested against the same Philippine carriers. A second brand/API account using the same underlying carrier route is not independent failover.

### 7. 1M-user OTP capacity and cost model

Model:
- registered accounts, MAU/DAU and percentage requiring phone verification;
- new registrations/day, login challenges/day, recovery attempts/day and MFA prompts/day;
- OTP resend rate, delivery retries, SMS segments per message, fraud/bot traffic and country mix;
- peak requests/second, provider throughput and carrier TPS limits;
- per-carrier delivered/failed/filtered rates, time-to-delivery p50/p95/p99 and support escalation;
- sender-ID registration scope, template approval, route diversity and fallback delay;
- cost per submitted segment, successful verification, voice minute, carrier surcharge and fraud attempt.

Illustrative arithmetic only:
- 1,000,000 SMS segments at Semaphore's published ₱0.56/credit = ₱560,000 at one credit per segment.
- Semaphore's OTP endpoint is 2 credits per 160-character SMS, so 1,000,000 such OTP messages would be approximately ₱1,120,000 using the same credit price, before any changes in tax/account pricing.
- At PhilSMS's advertised starting ₱0.35/SMS, 1,000,000 one-segment messages would start at ₱350,000, but exact account pricing, segmentation and route fees must be verified.
- Twilio's published $0.241 per outbound PH mobile SMS segment would imply $241,000 for one million segments before carrier fees and any Verify fee; this is a direct illustration of why country-specific rate cards matter.
- These are not forecasts. Actual spend depends on how many users need OTP, how many retries occur, message segmentation, fraud and channel mix.

A 1M registered-user service does not need to send 1M OTPs every day. Conversely, a credential-stuffing or SMS-pumping attack can create large bills without genuine users. Apply strict per-account, per-phone, per-IP, per-device and per-destination controls; cooldowns; velocity limits; CAPTCHA/Turnstile; anomaly detection; and global daily spend caps.

### 8. Security, privacy and reliability acceptance requirements

1. Generate cryptographically secure, short-lived OTPs; bind each code to a purpose, user, phone and challenge ID.
2. Store only a salted/hashed OTP verifier where feasible; never log OTP plaintext or expose it in analytics.
3. Enforce maximum attempts, expiry, resend cooldown, single-use invalidation and replay prevention.
4. Apply account, device, IP, phone-number, ASN and destination velocity controls; detect SIM farms, number ranges and SMS pumping.
5. Do not reveal whether a phone number is registered in account-recovery responses.
6. Validate webhook signatures/authentication, timestamp/replay protection and idempotency; never trust a client-supplied delivery status.
7. Keep provider API keys server-side, separate by environment, rotate credentials and limit provider-account permissions.
8. Register the official brand sender ID before production and maintain current LOAs, company records, sample templates and approval evidence.
9. Provide TOTP/passkey/recovery-code alternatives and a safe support path for users who change/lost phone numbers.
10. Test delivery on Smart, Globe, DITO, ported numbers and major Philippine mobile/fixed networks; measure actual delivery latency and success rate.
11. Test provider outage, carrier filtering, throttling, delayed delivery, duplicate callbacks, queue backlog and failover without sending duplicate valid OTPs.
12. Set hard spending limits and alerts. Never allow automatic paid fallback or unlimited retries without explicit owner approval.

### 9. D43 assessment

- **Local first candidates:** Semaphore and PhilSMS for domestic OTP/SMS cost and carrier testing; m360 as a separate local aggregator candidate.
- **Global managed verification candidates:** Twilio Verify, Vonage Verify and Telnyx Verify; Sinch and Infobip as enterprise alternatives.
- **Voice fallback:** Twilio, Vonage and Telnyx PSTN voice are paid; Agora RTC is in-app audio, not a mobile PSTN OTP call.
- **Compliance gate:** brand sender ID registration and carrier-specific LOAs are mandatory operational prerequisites. Plan several weeks for some providers.
- **Free-tier status:** no permanent-free production SMS/OTP provider pair verified. Trials/credits are not fallback capacity.
- **1M-user readiness:** NOT VERIFIED. Must prove TPS, carrier throughput, PH delivery latency, route independence, sender-ID approval and budget under normal and attack traffic.

### 10. Official references

- Semaphore SMS gateway: https://www.semaphore.co/
- Semaphore FAQ and per-credit pricing: https://api.semaphore.co/faq
- Semaphore API and OTP endpoint: https://api.semaphore.co/docs
- PhilSMS gateway and pricing: https://www.philsms.com/
- PhilSMS FAQ: https://www.philsms.com/index.php
- m360 packages: https://www.m360.com.ph/pricing
- m360 developer FAQ: https://developers.m360.com.ph/faqs
- Twilio Philippines SMS pricing: https://www.twilio.com/en-us/sms/pricing/ph
- Twilio Verify pricing: https://www.twilio.com/en-us/verify/pricing
- Twilio Philippines SMS guidelines: https://www.twilio.com/en-us/guidelines/ph/sms
- Twilio PH Sender ID registration documents: https://help.twilio.com/articles/360046676193-Documents-Required-and-Instructions-to-Register-Your-Alphanumeric-Sender-ID-in-Philippines
- Twilio Philippines Voice pricing: https://www.twilio.com/en-us/voice/pricing/ph
- Vonage PH Verify pricing: https://www.vonage.com.ph/communications-apis/verify/pricing/
- Vonage PH Messages pricing: https://www.vonage.com.ph/communications-apis/messages/pricing/
- Vonage PH SMS restrictions (April 2026): https://api.support.vonage.com/hc/en-us/articles/204017413-Philippines-SMS-Features-and-Restrictions
- Vonage Voice API: https://www.vonage.com.ph/communications-apis/voice/
- Telnyx Verify pricing: https://telnyx.com/pricing/verify-api
- Telnyx SMS pricing: https://telnyx.com/pricing/messaging
- Telnyx Philippines SMS guidelines: https://support-v2.telnyx.com/en/articles/6531682-philippines-sms-guidelines
- Sinch Philippines sending requirements: https://support.app.sinch.com/hc/en-us/articles/13995288504847-Philippines-Sending-requirements
- Infobip Philippines LOA guidelines: https://www.infobip.com/docs/essentials/asia-registration/philippines-letter-of-authorization-loa-guidelines
- Agora Voice Calling pricing: https://www.agora.io/en/pricing/voice-calling/

**D43 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, application code, staging, production resource or deployment changed.**


## D44 — Transactional email, account verification, deliverability and domain authentication providers

**Scope:** provider research only. This addendum evaluates transactional email APIs/SMTP relays, email verification and domain authentication, bounce/complaint processing, and high-volume deliverability. It does not authorize provider signup, billing, DNS changes or integration.

### 1. Email service categories and separation

- **Transactional delivery:** password reset, login verification, security alerts, account changes, receipts and operational notices. These are user-triggered and should use a dedicated transactional stream/domain.
- **Marketing/broadcast delivery:** newsletters and promotions to consented subscribers. Keep separate from transactional traffic, reputation, templates and suppression policy.
- **Inbound email:** receiving mail, parsing inbound messages, support replies and signed webhook processing. Incoming messages may count against quotas.
- **Email validation:** syntax/domain/MX/disposable/risk checks. Validation is probabilistic and does not prove mailbox ownership; send a verification link/code to prove control.
- **Domain authentication:** SPF authorizes senders, DKIM cryptographically signs messages, and DMARC aligns/authenticates the From domain and supplies policy/reporting. Configure all three for each sending domain/subdomain.
- **Deliverability is not an API uptime metric:** accepted by provider, accepted by recipient MX, inbox placement, opened and verified are separate outcomes.

### 2. Transactional email provider candidates

**Resend**
- Official free tier: 3,000 transactional emails/month, capped at 100/day; 3 verified domains and 3 inboxes. Inbound and outbound emails both count against the quota. Free tier is free forever; no trial-only expiration is listed.
- All accounts start at 10 API requests/second per team. All keys/services in the team share that rate; batch API supports up to 100 emails per request. A high-volume sender must request a higher rate limit in advance.
- Free account bounce rate must remain below 4% and spam complaint rate below 0.08%; account sending may be paused if thresholds are exceeded. Pro is $20/month for 50,000 emails, then $0.90 per 1,000 extra emails; Scale is $90/month for 100,000, then $0.90 per 1,000.
- **Assessment:** developer-friendly permanent-free low-volume candidate, but 100/day and 10 req/s are not production-scale fallback capacity for a large user base.
- Official sources: https://resend.com/pricing ; https://resend.com/docs/knowledge-base/account-quotas-and-limits

**Brevo**
- Official Free plan is permanent and provides 300 email sends/day and up to 100,000 stored contacts. Unused daily quota does not roll over. After the daily limit, up to 1,000 transactional emails may be held in a retry queue; messages beyond that are not delivered.
- Free sends include Brevo branding/sticker; remove-branding options require a paid tier/add-on. The 100,000 contact allowance is a contact-storage limit, not 100,000 daily transactional messages.
- **Assessment:** useful free secondary sender for small volumes and contact campaigns; daily 300-message cap makes it unsuitable as a 1M-user transactional delivery plan.
- Official source: https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan

**Mailgun**
- Official Free tier: 100 messages/day, one custom sending domain, API/SMTP, one inbound route, webhooks/analytics, one-day log retention and no credit card. Current pricing page advertises 3,000 emails/month and Basic from $15/month for 10,000 emails; additional email pricing begins around $1.80 per 1,000 on Basic.
- Mailgun's Free plan can be used for evaluation and low-volume transactional traffic; higher plans add retention, validation, domains and dedicated IP capabilities.
- **Assessment:** viable free low-volume candidate and commercial paid option. No free tier throughput/SLA guarantee for 1M users is established.
- Official sources: https://www.mailgun.com/pricing/ ; https://help.mailgun.com/hc/en-us/articles/203068914-What-does-the-Free-plan-offer

**SMTP2GO**
- Official support documentation says Free includes 1,000 emails/month and 200/day, with a 25/hour limit until a sender domain is verified; 5-day reporting and sending stops/rejects further messages after monthly quota. No card required.
- **Important pricing-page inconsistency:** SMTP2GO's pricing page says free is available and no card is required, but a footnote says the free plan is limited to 14 days; its support FAQ describes a no-time-limit free plan. Treat ongoing eligibility as **unresolved** until SMTP2GO confirms in writing for the account/region.
- Starter is shown at $10/month for 10,000 emails, overage $1/1,000. Professional $75/month for 100,000 emails, overage $0.85/1,000. Billing is in USD.
- **Assessment:** strong SMTP relay candidate to test, but do not classify its Free offer as permanent until the 14-day conflict is resolved.
- Official sources: https://www.smtp2go.com/pricing/ ; https://support.smtp2go.com/hc/en-gb/articles/223087947-Free-Plan ; https://www.smtp2go.com/faq/

**Postmark**
- Permanent Developer free plan includes 100 emails/month, with no expiry and no overages. Basic starts at $15/month for 10,000 emails; Pro $16.50 and Platform $18 on displayed pricing. Additional email rates depend on tier, and high-volume plans require sales contact.
- Free tier is explicitly positioned for integration testing and side projects; it is not a high-volume production fallback.
- Postmark separates transactional and broadcast streams/infrastructure, which is a useful operational model even if another provider is selected.
- **Assessment:** quality-focused transactional candidate for paid production, tiny permanent-free test tier only.
- Official source: https://postmarkapp.com/pricing

**Amazon Simple Email Service (SES)**
- Usage-based: outbound email $0.10 per 1,000; incoming email $0.10 per 1,000; attachments/data, dedicated IPs and optional features add cost. No mandatory monthly subscription.
- New AWS Free Tier offer: up to 3,000 message charges/month for the first 12 months after SES use starts. This is time-limited, and messages/receiving/Virtual Deliverability Manager can consume message charges; it is not a permanent free tier.
- SES is a low-cost high-volume candidate, but the account must be moved out of sandbox and request production sending access. Reputation, bounce/complaint handling, quotas, dedicated IP warmup, suppression and operational monitoring remain the customer's responsibility.
- **Assessment:** strongest low unit-cost commercial-scale candidate in this set, but not a permanent-free provider and not automatically production-enabled.
- Official sources: https://aws.amazon.com/ses/pricing/ ; https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html

**Telnyx Email API**
- Official pricing starts at $0.30 per 1,000 outbound emails, falling to $0.15 at higher volumes; inbound email is listed as free. No free sending tier; sandbox simulates delivery events without sending real mail. Domain setup requires ownership verification, SPF, DKIM, MX and DMARC records.
- **Assessment:** additional paid API candidate; sandbox is not production delivery and no permanent-free sending quota is published.
- Official source: https://telnyx.com/products/email-api

### 3. Other candidates and qualification gaps

- **SendGrid:** do not count a free trial as a permanent-free fallback. Current self-serve permanent free transactional allowance was not verified from a current official pricing source in this research; obtain current terms before shortlisting.
- **MailerSend:** candidate for transactional API/SMTP, but current official free quota, card requirement, region availability and production terms require a separate verification pass before qualification.
- **Google Workspace/Gmail SMTP:** mailbox products are not a transactional bulk-mail relay. Personal Gmail sending limits and abuse controls make it unsuitable as the app's notification delivery backend.
- **Cloudflare Email Routing:** useful for inbound forwarding/receiving to configured destinations, not a general outbound transactional SMTP/API provider.
- **Self-hosted Postfix/Postal:** software may be open source, but outbound delivery still depends on IP reputation, reverse DNS, abuse handling, blocklist remediation, TLS, monitoring and upstream network/provider fees. Do not classify self-hosted SMTP as zero-cost reliable delivery.
- **Provider redundancy:** two API brands do not guarantee independent deliverability; providers may share underlying mailbox routes, IP reputation pools or upstream infrastructure. Ask for route/IP/region architecture and validate recipient-domain performance.

### 4. Email verification, deliverability and sender reputation

1. Verify ownership of the sending domain before enabling production mail. Use a dedicated subdomain for transactional traffic (for example, a notification subdomain) so reputation and DNS policies can be managed separately from the primary website domain.
2. Publish one consolidated SPF record per domain; do not create multiple SPF TXT records. Include every legitimate sender and monitor DNS lookup limits.
3. Enable DKIM with 2048-bit keys where supported. Rotate selectors safely and keep old selectors during transition.
4. Publish DMARC initially with reporting and a cautious policy; review aggregate reports and alignment before moving toward quarantine/reject. Ensure visible From domain aligns with authenticated SPF or DKIM identity.
5. Configure custom Return-Path/bounce domain, TLS, provider domain verification and feedback loops where supported.
6. Process bounce, complaint, delivery, deferred, unsubscribe and suppression webhooks idempotently. Verify webhook signatures and protect replay.
7. Immediately suppress hard bounces, spam complaints and invalid addresses. Retry only temporary deferrals with exponential backoff and jitter; never repeatedly retry permanent failures.
8. Separate transactional and marketing streams/domains and never send marketing to users who have not consented. Transactional messages should not become promotional content.
9. For marketing/subscribed mail to personal Gmail at more than 5,000 messages/day, meet Google's bulk-sender requirements, including SPF, DKIM, DMARC alignment and one-click unsubscribe. Maintain low spam rates and valid consent.
10. Monitor provider acceptance, recipient MX acceptance, bounce, complaint, deferral, inbox placement, latency and verification completion separately. Open tracking is not proof of inbox delivery or user engagement.
11. Warm new domains/IPs gradually using real expected traffic; never suddenly send a million messages from a new domain or shared pool.
12. Avoid disposable/role-address overblocking; use verification and risk signals with recovery paths. Email validation is not a substitute for confirmation link/code.

Official authentication references:
- Google sender guidelines: https://support.google.com/mail/answer/81126
- Gmail bulk sender FAQ: https://support.google.com/a/answer/14229414
- Resend quotas and rate limits: https://resend.com/docs/knowledge-base/account-quotas-and-limits

### 5. 1M-user email volume and cost model

A million registered accounts does not mean one million emails every day. Model each email event by user cohort and business event:
- registration and address verification;
- login, password reset, MFA and recovery;
- security alerts and account changes;
- game invitations, friend requests, tournament notices and receipts;
- moderation/support workflows and service notices;
- opt-in newsletters and marketing (separate stream);
- bounce retries, duplicate prevention, inbound mail and webhook volume.

Illustrative scenarios:
- 1M emails/month at SES's $0.10/1,000 outbound rate = about $100/month for base message charges, excluding attachments, data, optional features and other AWS costs.
- 10M emails/month = about $1,000/month at the same base rate.
- Resend Free's 3,000/month covers 0.3% of a 1M-email/month workload; its 100/day cap is more restrictive during spikes.
- Brevo Free's 300/day covers only 9,000 sends in a 30-day month, assuming every day's quota is used.
- Postmark's 100/month free tier is for testing, not real-user volume.
- SMTP2GO Free's 1,000/month covers 0.1% of a 1M-email/month workload, subject to the unresolved duration conflict.

At 1M users, provider selection depends on peak emails/sec, recipient-domain distribution, daily caps, sending reputation, regional route, bounce/complaint rates, API rate limit, concurrency, queue depth, support SLA and ability to increase limits. A price-per-1,000 comparison alone is insufficient.

### 6. Provider comparison and fallback qualification

| Provider | Published free offer | Production interpretation |
|---|---|---|
| Resend | 3,000/month, 100/day, permanent | Free low-volume; 10 req/s team cap |
| Brevo | 300/day, 100k contacts, permanent | Free low-volume; branding and daily cap |
| Mailgun | 100/day, no card | Free low-volume; paid from $15/month |
| SMTP2GO | 1,000/month, 200/day, no card | Free duration conflict (pricing says 14 days; support says ongoing) |
| Postmark | 100/month, permanent | Integration testing/side project tier |
| Amazon SES | 3,000 message charges/month for first 12 months | Low-cost paid scale after time-limited free tier |
| Telnyx Email API | Sandbox only; no free sending tier | Paid API from $0.30/1k |

**Fallback conclusion:** There are several free low-volume providers, but none of the published free quotas above can be treated as a verified 1M-user production email capacity. Potential paid commercial alternatives include SES, Resend Pro/Scale, Mailgun Basic/Scale, SMTP2GO paid tiers, Postmark paid/high-volume and Telnyx. A production failover pair must be independently approved, have separately authenticated sending domains/streams, validated deliverability, sufficient quotas and rate limits, and a tested suppression/event reconciliation design. Do not automatically fail over all mail on provider errors: this can create duplicates, amplify incidents or damage reputation.

### 7. Reliability, security and operational acceptance

- Use a durable outbound queue and transactional outbox pattern; never send email directly inside a user-facing request transaction.
- Generate a unique event/message ID and idempotency key. Track provider submission ID, recipient, template version, attempt count and terminal state.
- Apply priority classes: security/account recovery first, transactional notices second, nonurgent activity notifications third, marketing last.
- Use per-provider concurrency/rate limits, backpressure, bounded retries, dead-letter queue and operator replay with duplicate protection.
- Fail over only on provider-specific outage/quota/rate-limit signals, not invalid recipient, policy rejection or hard bounce.
- Keep provider API keys server-side in secret storage; restrict send domains, rotate keys and isolate production/staging credentials.
- Templates must escape untrusted user data, avoid secrets/OTP in URLs or logs, and use short-lived signed verification links/tokens.
- Protect inbound webhooks with signature verification, replay windows, idempotency and strict event-schema validation.
- Maintain suppression and unsubscribe state centrally so a provider switch cannot re-send to complained/unsubscribed recipients.
- Alert on provider quota exhaustion, API 429/5xx, queue age, deferred messages, bounce/complaint spikes, domain reputation, DNS/authentication failures and delivery latency.
- Establish hard monthly spend ceilings and owner-approved upgrade/overage behavior. No automatic paid fallback without explicit approval.

### 8. Philippines and Aklan validation

- Email providers generally deliver to recipient mailbox domains rather than mobile carriers; Philippine ISP location does not guarantee a specific inbox-placement or delivery-latency result.
- Test real consumer mailboxes commonly used in the Philippines, including Gmail, Yahoo, Outlook and locally used corporate/education domains, with consented test accounts.
- Measure first delivery, spam/promotions placement, delayed/deferred delivery, bounce and verification completion from multiple Philippine ISPs/mobile data connections.
- Verify that DNS hosting and sending provider support required TXT/CNAME records and that DNS propagation/TTL is suitable for key rotation and incident response.
- Data residency, data-processing terms and cross-border transfer obligations must be reviewed separately; a provider's global sending edge does not prove that message content or event logs are stored in the Philippines.
- No PH-only permanent-free high-volume transactional email provider was established by this research.

### 9. D44 assessment

- **Free low-volume candidates:** Resend, Brevo and Mailgun; SMTP2GO remains conditional pending clarification of the 14-day wording. Postmark's 100/month tier is mainly for testing.
- **Low-cost commercial scale candidate:** Amazon SES, subject to production-access approval and deliverability operations.
- **Other paid candidates:** Resend, Mailgun, SMTP2GO, Postmark and Telnyx.
- **Free-tier reality:** quotas are measured in sends/day and sends/month, not registered users or MAU. They cannot provide a credible 1M-user production commitment.
- **1M-user readiness:** NOT VERIFIED. Requires workload model, approved quotas, throughput/load testing, inbox placement tests, sender-domain warmup, event processing and cost controls.

### 10. Official references

- Resend pricing: https://resend.com/pricing
- Resend quotas/rate limits: https://resend.com/docs/knowledge-base/account-quotas-and-limits
- Brevo Free plan limits: https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan
- Mailgun pricing: https://www.mailgun.com/pricing/
- Mailgun Free plan: https://help.mailgun.com/hc/en-us/articles/203068914-What-does-the-Free-plan-offer
- SMTP2GO pricing: https://www.smtp2go.com/pricing/
- SMTP2GO Free plan: https://support.smtp2go.com/hc/en-gb/articles/223087947-Free-Plan
- SMTP2GO FAQ: https://www.smtp2go.com/faq/
- Postmark pricing: https://postmarkapp.com/pricing
- Amazon SES pricing: https://aws.amazon.com/ses/pricing/
- Amazon SES production access: https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- Telnyx Email API: https://telnyx.com/products/email-api
- Google sender guidelines: https://support.google.com/mail/answer/81126
- Gmail bulk sender FAQ: https://support.google.com/a/answer/14229414

**D44 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, DNS record, application code, staging, production resource or deployment changed.**


## D45 — Email address validation, anti-abuse, domain reputation and inbox-placement monitoring providers

**Scope:** provider research only. This addendum covers email syntax/deliverability validation, disposable/risky address detection, sender/domain reputation, blocklists, inbox placement and DMARC monitoring. It does not authorize account signup, paid usage, DNS edits or integration.

### 1. Important distinctions

- **Address validation** checks syntax, DNS/MX, disposable domains, role accounts, catch-all behavior and sometimes mailbox-level signals. It is probabilistic; SMTP probing can be blocked or inconclusive.
- **Ownership verification** requires a link/code delivered to the mailbox. A validation score is not proof that the user controls the mailbox.
- **Disposable-address detection** is a risk signal, not an automatic reason to deny a legitimate user. Temporary mail services and catch-all domains evolve continuously.
- **Inbox placement testing** seeds test mailboxes at mailbox providers and estimates Inbox/Spam/Promotions placement. A seed test is not a guarantee for every recipient.
- **Sender reputation** depends on sending IP/domain, authentication, complaint rates, bounce rates, engagement, traffic patterns and recipient-provider policy. A provider's dashboard cannot override a mailbox provider's filtering.
- **Blocklist monitoring** checks known DNSBL/URI reputation lists. A listing does not always mean all mail is blocked; confirm the exact list, listing reason and delisting process.
- **DMARC monitoring** aggregates authentication reports and identifies authorized/unknown sending sources. It does not itself deliver email or validate individual recipients.

### 2. Email validation providers

**ZeroBounce**
- Official pricing currently advertises 100 free monthly validation credits for eligible signup/business-premium domains, plus one inbox test, one email-server test and one blacklist monitor. Credits refill monthly; the free tier does not include DMARC monitoring or warmup.
- Pay-as-you-go starts at $39 for 2,000 validation credits; a subscription is listed at $99/month. One validation generally consumes one credit; unknown results and duplicate removal are not charged. Credits/expiry depend on subscription/account terms.
- API supports real-time and bulk verification; API keys are sensitive and must remain server-side.
- **Assessment:** useful free monthly validation/diagnostic candidate, but not a free unlimited signup gate or a 1M-user entitlement. Verify whether the account/domain meets the free signup eligibility rules.
- Official source: https://www.zerobounce.net/pricing

**NeverBounce**
- Official API supports single-address validation for user-driven signup actions and bulk list validation for existing databases. API credentials must not be exposed in client-side code.
- Official usage guidance permits up to 10 concurrent bulk jobs and 50 runs/day; it recommends submitting large lists in consolidated jobs, and describes chunking multi-million-address lists into 1M-address jobs. Excessive small-job submission can trigger account lock/API disablement.
- The single endpoint charges one credit per verification, including duplicate requests and bad syntax. Bulk billing is based on unique syntactically valid addresses.
- Public third-party pricing comparisons are not treated as authoritative here; obtain current official quote/credit pack and expiry terms before procurement.
- **Assessment:** candidate for bulk list hygiene and real-time checks; not a proven permanent-free production service.
- Official sources: https://developers.neverbounce.com/docs/verifying-an-email ; https://developers.neverbounce.com/reference/usage-guidelines ; https://developers.neverbounce.com/v4.0/reference/single

**Kickbox**
- Candidate email validation API with real-time and bulk verification workflows. Current official free allowance, card requirement, per-check price and credits/expiry were not confirmed from an accessible official pricing source in this pass.
- **Assessment:** keep as an unqualified candidate only; do not count as a fallback or assume any commonly advertised free credits remain available.
- Official website: https://kickbox.com/

**Email validation policy**
- Use syntax/domain checks locally at no marginal API cost; call a paid validation provider only when risk/benefit justifies it.
- For signups, prefer asynchronous risk scoring plus a confirmation email over hard-blocking every catch-all, role or unknown address.
- Do not repeatedly revalidate the same address. Cache results with a provider/version timestamp and recheck only after a sensible expiry or material domain change.
- Do not send password reset or sensitive content to an address merely because a validator returned "valid"; require verified ownership.
- Do not upload the entire user database to a validation vendor without a documented purpose, minimization, DPA, retention policy and user-data transfer review.

### 3. Inbox placement, sender reputation and mailbox-provider telemetry

**Google Postmaster Tools v2**
- Google provides dashboards for outgoing mail to personal Gmail accounts, including spam rate, domain reputation, authentication and delivery errors, plus compliance/deliverability analysis.
- Data is not real-time. Google says some changes can take up to seven days to appear; "no data" can mean insufficient qualifying volume, not necessarily a healthy sender.
- The new v2 interface is the successor to legacy Postmaster Tools; Google has postponed deprecation of the old interface and encourages senders to transition to v2.
- **Assessment:** essential free first-party Gmail telemetry, but only covers Gmail recipient ecosystem and is not a universal inbox-placement monitor.
- Official sources: https://support.google.com/mail/answer/14668346 ; https://support.google.com/mail/answer/16594218

**Microsoft Outlook.com Smart Network Data Services (SNDS)**
- Microsoft SNDS gives IP owners access to Outlook.com reputation/traffic data and its Junk Email Reporting Program. Access requires a Microsoft Account and authorization for IP addresses the sender is responsible for.
- SNDS is most useful when the sender controls its own sending IPs; shared provider IP pools may not be accessible or attributable to the customer.
- Microsoft notes that sender reputation remains the sender's responsibility. The new SNDS portal announced in 2026 replaces the older portal; old automated access URLs were scheduled for deprecation.
- **Assessment:** free first-party Microsoft telemetry for authorized IP owners, not a general-purpose shared-IP monitor.
- Official source: https://substrate.office.com/ip-domain-management-snds/snds

**GlockApps**
- Inbox placement and spam testing candidate for seed-based diagnostics across mailbox providers. Current exact permanent-free quota, account/card requirements and production API terms were not confirmed in this research.
- **Assessment:** candidate only until current official pricing and seed mailbox coverage are checked.
- Official website: https://glockapps.com/

**Mail-Tester**
- Useful one-off message/spam configuration diagnostic; a test score is not a deliverability SLA and cannot represent every recipient domain or mailbox.
- Do not treat free one-off test access as a permanent monitoring service or API fallback.
- Official website: https://www.mail-tester.com/

### 4. DMARC, SPF, DKIM and authentication monitoring providers

**Valimail Monitor**
- Official website advertises a free Monitor tier with unlimited domain visibility, DMARC reporting and sender/source visibility, plus spoofing/phishing signals.
- Free Monitor is monitoring/visibility, not equivalent to the paid automation/enforcement platform. Confirm exact retention, user limits, alerting and support entitlements in the current signup terms.
- **Assessment:** promising free DMARC visibility candidate; not a mail sender or a deliverability guarantee.
- Official source: https://www.valimail.com/

**dmarcian**
- Official pricing distinguishes a $0 Personal plan for non-business personal use from commercial Basic ($24/month when billed monthly; annual equivalent shown lower), Plus and Enterprise.
- Personal free tier supports up to two active domains and 1,250 DMARC-capable messages/month, but is explicitly non-commercial. It must not be represented as a free commercial tier for the application.
- Basic supports commercial/nonprofit use, up to two domains and 100,000 DMARC-capable messages/month; Plus up to eight domains and 1M messages/month; Enterprise up to 15 domains and 5M messages/month, per displayed pricing.
- **Assessment:** good commercial DMARC monitoring option, but its free personal tier is not eligible for a commercial app.
- Official source: https://dmarcian.com/pricing/

**EasyDMARC**
- Free online SPF, DKIM, DMARC and domain-scanner tools are available; the managed DMARC reporting platform advertises a 14-day no-card trial.
- Its current product page distinguishes paid monitoring/enforcement and advanced reporting; do not classify a no-card trial as permanent free production monitoring.
- A support article describes a free reporting tier capped at 1,000 emails/month; current plan eligibility/availability should be confirmed because product/pricing pages may change.
- **Assessment:** useful diagnostics and trial candidate; permanent commercial free monitoring is not established.
- Official sources: https://easydmarc.com/platform/dmarc/dmarc-reporting-monitoring ; https://easydmarc.com/Tools ; https://easydmarc.com/blog/uks-ncsc-mail-check-changes-in-2025/

**Cloudflare DNS and record diagnostics**
- Cloudflare DNS can host TXT/CNAME records required for SPF/DKIM/DMARC when the domain is managed there; DNS hosting is not a DMARC analytics service.
- Free record-checker tools can diagnose public DNS, but they do not automatically establish that all legitimate senders are aligned or that mail reaches inboxes.
- No DNS provider should be treated as a substitute for mailbox-provider telemetry and aggregate DMARC report processing.

### 5. Blocklists and domain/IP reputation

- **Spamhaus:** authoritative DNSBL/DBL ecosystem for IP/domain reputation; review the specific list and listing criteria. Query/usage terms differ by product and traffic volume. Do not assume commercial high-volume DNSBL use is free or permitted under public lookup terms. https://www.spamhaus.org/
- **Cisco Talos Intelligence:** public reputation lookup for IP/domain/email/web reputation, useful as one signal; a lookup result is not a universal mailbox-provider verdict. https://talosintelligence.com/reputation_center/
- **MXToolbox:** DNS, MX, SPF, DKIM, DMARC and blacklist diagnostic tools, plus paid monitoring products. Free one-off lookups are not equivalent to continuous monitoring or guaranteed delisting. https://mxtoolbox.com/
- **EasyDMARC Reputation Checker:** domain/IP blacklist and reputation diagnostic tools; advanced monitoring/alerts are plan-dependent. https://easydmarc.com/Tools
- **ZeroBounce Blacklist Monitor:** free account includes a blacklist monitor with daily scanning; paid ZeroBounce One pricing page advertises more frequent scanning. It is a supplementary signal, not a replacement for checking the exact list.
- **Assessment:** combine multiple signals and investigate false positives. Do not automatically block user registration or stop all sending based on a single third-party blacklist.

### 6. Provider comparison and free-tier qualification

| Provider/tool | Published free offer or access | Commercial production qualification |
|---|---|---|
| ZeroBounce | 100 validations/month for eligible signup, 1 inbox test, 1 server test, 1 blacklist monitor | Limited free diagnostics; not high-volume |
| NeverBounce | No permanent free production quota verified | Paid candidate; current official quote required |
| Kickbox | Current official free quota not verified | Unqualified candidate |
| Google Postmaster Tools v2 | Free first-party Gmail telemetry | Useful commercial sender telemetry; Gmail only |
| Microsoft SNDS | Free for authorized IP owners | Useful only for IPs sender can authorize/control |
| Valimail Monitor | Free Monitor advertised, unlimited domain visibility | Free DMARC visibility; verify operational limits |
| dmarcian Personal | Free, 2 domains / 1,250 DMARC messages per month | Personal/non-commercial only; not app production |
| EasyDMARC | Free tools; 14-day no-card trial; article mentions 1k-message free reporting tier | Commercial permanent-free tier not confirmed |
| GlockApps | Exact current free allowance not verified | Candidate only |
| Mail-Tester | Limited one-off testing | Diagnostic only, not continuous monitoring |
| MXToolbox / Talos / Spamhaus | Public lookup tools and separate paid/terms-controlled services | Diagnostic signals; not an independent delivery provider |

**Fallback conclusion:** Validation and reputation tools are not email-delivery providers. They cannot replace Resend/Brevo/Mailgun/SES/Postmark delivery paths from D44. The strongest zero-cost monitoring baseline is first-party Google Postmaster Tools plus Microsoft SNDS where IP authorization is available, combined with local DNS/authentication checks and aggregate DMARC reporting. For commercial DMARC aggregation, Valimail Monitor is a candidate to verify; dmarcian's free Personal tier is explicitly non-commercial. No two independent permanent-free commercial email-validation APIs with proven high-volume capacity were qualified.

### 7. 1M-user scale, privacy and cost model

- Do not run a paid mailbox validation API on every login or every outbound message. Validate once at registration/risk points, then rely on ownership verification and bounce/complaint feedback.
- 1M registered accounts with 5% new/changed email addresses per month means 50,000 validations/month; 10% means 100,000/month. These are workload examples, not a user forecast.
- ZeroBounce's 100 free validations/month would cover 0.2% of 50,000 and 0.1% of 100,000 validations.
- NeverBounce bulk verification supports 1M-sized chunks in its documented workflow, but that is job sizing, not proof of free usage, throughput SLA or low-cost entitlement.
- Track validator latency, unknown/catch-all share, false positive reports, provider disagreement, cost/check, and subsequent hard-bounce rate. Do not compare vendors using claimed accuracy percentages alone; run a labeled sample test and inspect error classes.
- Minimize PII shared with validators. Hashing the address generally prevents the vendor from performing mailbox/domain validation, so use secure transport, contractual data-processing terms, purpose limitation and retention controls rather than assuming hashing preserves utility.
- Do not store full validator payloads indefinitely; retain normalized risk category, vendor/version, timestamp and reason code only as needed.
- At 1M users, cost is driven by the percentage of addresses validated and revalidated, not by registered user count alone.

### 8. Acceptance requirements

1. Confirm user ownership through a single-use, short-lived verification link/code; do not rely solely on validation score.
2. Normalize email addresses carefully; preserve local-part semantics and do not invent provider-specific transformations for arbitrary domains.
3. Rate-limit verification/resend per account, address, IP and device; prevent account enumeration and email bombing.
4. Detect disposable, role, typo, invalid MX, catch-all and unknown categories separately; use risk-based friction instead of blanket denial.
5. Use validator APIs only from trusted backend services; never expose secret keys in browser/mobile apps.
6. Cache results and deduplicate requests; use bulk endpoints for list hygiene and single endpoints only for user-triggered real-time checks.
7. Monitor Gmail Postmaster, Microsoft SNDS where eligible, DMARC reports, provider bounce/complaint events and independent reputation lists.
8. Alert on SPF/DKIM/DMARC regression, unauthorized senders, new blocklist listings, complaint spikes and inbox-placement decline.
9. Start DMARC at monitoring policy, inventory all legitimate senders, fix alignment, then move to quarantine/reject gradually with rollback plan.
10. Keep DMARC aggregate reports and raw message data under a documented retention/access policy; do not publish personal data in reporting endpoints.
11. Verify vendor data processing, sub-processors, region, deletion windows, breach notification, and cross-border transfer terms before sending user email data.
12. Test deliverability across Gmail, Outlook, Yahoo and representative Philippine corporate/education domains. Aklan ISP tests measure access to inboxes and links, not the recipient provider's server-side filtering.

### 9. D45 assessment

- **Best free first-party telemetry:** Google Postmaster Tools v2 and Microsoft SNDS (if authorized IP ownership exists).
- **Free validation candidate:** ZeroBounce 100/month, subject to eligibility; insufficient for large signup volume.
- **Commercial validation candidates:** NeverBounce, ZeroBounce and Kickbox, pending current price/contract checks.
- **DMARC monitoring candidate:** Valimail Monitor free offer; EasyDMARC trial/tools; dmarcian Personal is non-commercial only.
- **Blocklist diagnostics:** Spamhaus, Talos and MXToolbox, with product/usage terms checked before automated high-volume use.
- **1M-user readiness:** NOT VERIFIED. This category is primarily monitoring/validation; it does not add email delivery throughput. Scale requires sampling strategy, cost controls, privacy controls, mailbox-provider telemetry and a tested deliverability incident process.

### 10. Official references

- ZeroBounce pricing/free tier: https://www.zerobounce.net/pricing
- NeverBounce single verification API: https://developers.neverbounce.com/docs/verifying-an-email
- NeverBounce usage guidelines: https://developers.neverbounce.com/reference/usage-guidelines
- NeverBounce single billing: https://developers.neverbounce.com/v4.0/reference/single
- Kickbox: https://kickbox.com/
- Google Postmaster Tools v2 dashboards: https://support.google.com/mail/answer/14668346
- Google Postmaster Tools legacy deprecation update: https://support.google.com/mail/answer/16594218
- Microsoft SNDS: https://substrate.office.com/ip-domain-management-snds/snds
- Valimail Monitor: https://www.valimail.com/
- dmarcian pricing and plan limitations: https://dmarcian.com/pricing/
- EasyDMARC DMARC monitoring: https://easydmarc.com/platform/dmarc/dmarc-reporting-monitoring
- EasyDMARC tools: https://easydmarc.com/Tools
- EasyDMARC free reporting-tier article: https://easydmarc.com/blog/uks-ncsc-mail-check-changes-in-2025/
- Spamhaus: https://www.spamhaus.org/
- Cisco Talos Reputation Center: https://talosintelligence.com/reputation_center/
- MXToolbox: https://mxtoolbox.com/

**D45 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, DNS record, application code, staging, production resource or deployment changed.**


## D46 — Mobile push, web push, notification orchestration and device-token providers

**Scope:** provider research only. This addendum evaluates platform push transports, managed push gateways, notification workflow/orchestration platforms and browser web push. It does not authorize account signup, paid usage, app integration, certificate creation or deployment.

### 1. Push transport versus notification product

- **FCM (Firebase Cloud Messaging):** Google transport for Android, iOS and web clients. It is a delivery transport, not a durable application notification database or a complete user-preference/workflow engine.
- **APNs (Apple Push Notification service):** Apple's push transport for Apple platforms. It is not a general-purpose notification inbox, scheduling database or cross-platform campaign platform.
- **Web Push:** browser push using service workers, Push API and VAPID application-server keys. Browser vendor push services carry delivery; browser permission and subscription state are user/device-specific.
- **Push orchestration:** OneSignal, Novu, Knock and similar platforms manage workflows, segmentation, templates, preferences and/or multiple channels. They still rely on platform push transports and may impose their own MAU, workflow-run, send, throughput or retention quotas.
- **Expo Push Service:** optional relay for Expo apps; it is not mandatory. Expo's native device-token API can also be used to send directly through FCM and APNs.
- **Application notification record:** authoritative notification content, read/unread state, preferences, expiry, deduplication and history must remain in the app's own durable backend. A push is only a delivery hint/alert and may be delayed, collapsed, dropped or displayed while the app is offline.

### 2. Platform-native transports

**Firebase Cloud Messaging (FCM)**
- Firebase describes Cloud Messaging as no-cost, including for production applications and even projects with several million users. Firebase pricing lists Cloud Messaging as no-cost; no per-message fee is published for the FCM transport itself.
- Supports Android, iOS and Web; messages may target a single device, groups/devices or topics. Notification/data payload maximum is 4,096 bytes. A trusted server environment sends through Admin SDK or HTTP v1 API.
- FCM has project/device/topic quota and throttling behavior. High-volume senders must handle HTTP 429/quota errors, Retry-After where supplied, exponential backoff and jitter. A free price does not mean unlimited instantaneous throughput or a delivery SLA.
- FCM does not provide the application's durable notification history, read state, user preferences or guaranteed end-user delivery.
- **Assessment:** primary Android/web push transport candidate; no-cost transport is unusually valuable, but throughput, token lifecycle and delivery metrics still require load and failure testing.
- Official sources: https://firebase.google.com/products/cloud-messaging ; https://firebase.google.com/docs/cloud-messaging ; https://firebase.google.com/pricing

**Apple Push Notification service (APNs)**
- APNs is Apple's provider-to-device push transport for iOS/iPadOS/macOS/watchOS and related Apple platforms. The application provider authenticates with token-based or certificate-based credentials and sends through APNs HTTP/2/HTTP/3 interfaces as documented by Apple.
- APNs does not promise that every notification is delivered or displayed. Device state, user settings, background execution policy, throttling, expiration and collapse behavior affect delivery.
- APNs is not a free-standing cross-platform messaging dashboard or a notification database. Apple Developer Program enrollment and app-signing/provisioning requirements are separate from the APNs transport itself; confirm current program eligibility/fees before iOS release.
- **Assessment:** required native iOS transport if iOS is supported; not a second independent provider for Android because it serves a different platform ecosystem.
- Official sources: https://developer.apple.com/documentation/usernotifications ; https://developer.apple.com/documentation/usernotifications/setting_up_a_remote_notification_server

**Web Push**
- Browser Web Push uses the W3C Push API, service workers, user permission and VAPID application-server authentication. Subscription endpoints and keys are per browser/device and can expire or be revoked.
- The application server sends encrypted payloads to the push service endpoint returned by the browser. There is no single universal delivery SLA across browser vendors.
- **Assessment:** standards-based web channel; no per-message SaaS gateway is mandatory, but server infrastructure, subscription storage, retry handling and browser-specific testing remain necessary.
- Official sources: https://developer.mozilla.org/en-US/docs/Web/API/Push_API ; https://datatracker.ietf.org/doc/html/rfc8292

### 3. Managed push and cross-channel orchestration

**Expo Push Notification Service**
- Expo documents the service as free to send through, with a limit of 600 notifications/second per project. Requests above that rate fail until traffic drops below the limit; Expo recommends throttling and retry logic.
- Expo Push Service is optional. Expo clients can obtain native device tokens and the app backend can send directly to FCM/APNs instead.
- Expo's push receipt reports whether Expo handed a notification to FCM/APNs; it is not proof that the device displayed it or the user saw it. Receipt checking and invalid-token cleanup are necessary.
- **Assessment:** attractive no-cost convenience relay for Expo apps, but its 600/sec/project limit makes it unsuitable as the only unexamined high-scale delivery path. Direct FCM/APNs provides an alternate route without relying on Expo's relay.
- Official sources: https://docs.expo.dev/push-notifications/faq/ ; https://docs.expo.dev/guides/using-push-notifications-services/

**OneSignal**
- Current pricing shows Free at $0/month, including unlimited mobile push only for organizations up to 1,000 mobile MAU; web push allows up to 10,000 subscribers per send. Free email allowance is 10,000/month on the current comparison.
- OneSignal announced the 1,000 mobile MAU cap for new customers from September 1, 2026 and existing customers from October 1, 2026. Organizations above the mobile MAU cap must upgrade or mobile push/in-app sending pauses. Web push and email remain subject to their own plan limits.
- Growth starts at $19/month; mobile push pricing is $0.012 per mobile MAU, with unlimited push sends; web push is priced at $0.004 per subscriber. Professional/Enterprise are custom.
- OneSignal defines mobile MAU by mobile subscription records active in the last 30 days, including users who have not opted into push. This is not the same as registered accounts or actual push recipients.
- **Assessment:** useful orchestration and analytics candidate for smaller deployments; 1,000-MAU Free cap disqualifies Free as a 1M-user mobile push plan. Paid cost needs a model based on mobile MAU, not message count alone.
- Official sources: https://onesignal.com/pricing/ ; https://onesignal.com/blog/whats-changing-on-onesignals-free-plan/

**Novu Cloud**
- Free plan: 10,000 workflow runs/month, 5 workflows, 2 environments, unlimited subscribers and 60 events/second; no credit card required. A single workflow run that sends in-app, email and push counts once.
- Free activity feed retention is 24 hours; webhooks are not included on Free. Pro starts at $30/month with 30,000 included runs, 240 events/second and $1.20 per additional 1,000 runs. Team starts at $250/month, 250,000 runs and 600 events/second. Enterprise is custom.
- Novu says overage behavior differs by plan: Free has no included overage entitlement; paid plans roll excess runs into on-demand pricing unless usage pause is configured. Confirm account-level limit settings before use.
- Novu Cloud supports US and EU regions on all plans; additional named regions (including Asia-Pacific options) are Enterprise-level. Data residency and DPA must be assessed before sending user notification data.
- Novu Community Edition can be self-hosted as open-source software; compute, database, queue, storage, monitoring, HA and operations are not free.
- **Assessment:** strong vendor-neutral workflow/orchestration candidate; Free is only 10k workflow runs/month and 60 RPS, not 1M-user production scale. Self-hosting avoids SaaS workflow charges but transfers infrastructure/operational cost.
- Official sources: https://www.novu.co/pricing/ ; https://docs.novu.co/platform/account/billing

**Knock**
- Free plan is $0/month and no credit card required; includes up to 10,000 messages/month, 500 guide recipients and 500 agent credits. It offers unlimited stored profiles, workflows, broadcasts, in-app guides, delivery channels and team members in the listed Free plan.
- A message is a single delivery to one user on one channel; failed/bounced sends are not included in message count. Starter is listed at $250/month with 50,000 messages then $0.005 per additional message; Enterprise custom.
- **Assessment:** useful workflow/in-app notification candidate, but 10k messages/month is a low-volume free allowance. It is not a push transport and still depends on connected channel providers.
- Official sources: https://knock.app/pricing ; https://docs.knock.app/manage-your-account/knock-plans

### 4. Other candidate platforms and limits

- **AWS SNS Mobile Push:** managed fanout to APNs, FCM and other push services; pay-as-you-go pricing and AWS account-level quotas apply. No permanent free 1M-user mobile-push allowance is qualified here. SNS is a paid AWS service when metered usage applies; it does not replace app-side durable notification storage. Official: https://aws.amazon.com/sns/pricing/
- **Azure Notification Hubs:** managed push to APNs, FCM and browser platforms; Free/Basic/Standard tiers have namespace-level limits and tier-specific push quotas/features. Current exact quota and pricing should be verified against the selected region/SKU before shortlist. Official: https://azure.microsoft.com/en-us/pricing/details/notification-hubs/
- **Pusher Beams:** managed device push candidate; pricing/MAU and current free allowance need fresh plan-level confirmation before qualification. Official: https://pusher.com/beams/
- **Airship:** enterprise customer-engagement platform; custom commercial terms and not a permanent-free candidate for 1M-user push. Official: https://www.airship.com/
- **Braze:** enterprise customer-engagement platform with custom contracts; no permanent-free production entitlement established. Official: https://www.braze.com/
- **Firebase In-App Messaging:** separate from remote push; it is no-cost under Firebase's listed no-cost products, but it does not replace APNs/FCM background push or a durable notification inbox. Official: https://firebase.google.com/pricing

### 5. Provider comparison and fallback qualification

| Provider | Published free offer | What it actually provides | 1M-user free qualification |
|---|---|---|---|
| FCM | No-cost transport | Android/iOS/web push transport | Best base transport candidate; quota/load proof still required |
| APNs | Platform transport; Apple developer enrollment separate | Apple device push transport | Required for iOS, not an Android fallback |
| Web Push | Open web standards | Browser push transport | No SaaS message fee necessarily; own infra and browser limits remain |
| Expo Push | Free; 600 notifications/sec/project | Relay to FCM/APNs | Not qualified as sole high-volume path |
| OneSignal | Free mobile push up to 1,000 MAU; web 10k subscribers/send | Managed orchestration/analytics | Free plan not qualified |
| Novu Cloud | 10k workflow runs/month, 60 events/sec | Workflow orchestration | Free plan not qualified |
| Knock | 10k messages/month | Workflow/in-app/multi-channel orchestration | Free plan not qualified |
| AWS SNS | Usage-based | Managed fanout | No permanent free scale qualification |
| Azure Notification Hubs | Tier/namespace quotas | Managed fanout | Exact SKU limits to verify |
| Pusher Beams | Current free quota unverified | Managed push | Unqualified candidate |
| Airship / Braze | Custom commercial | Enterprise engagement | Paid commercial candidates |

**Fallback conclusion:** For platform-level delivery, FCM and APNs are complementary rather than interchangeable: FCM is needed for Android/web and APNs for Apple devices. Expo is an optional relay that can fall back to direct native tokens. A second push orchestration vendor does not create a new device transport if it ultimately uses the same FCM/APNs network. For 1M users, prioritize a first-party notification store and provider abstraction with direct FCM/APNs, then treat OneSignal/Novu/Knock as optional orchestration layers whose cost/limits can be replaced without losing notification history.

### 6. 1M-user capacity and cost model

- Registered accounts, mobile MAU, opted-in push devices, active tokens, web subscribers and simultaneous devices are distinct counts.
- One million registered users may yield substantially fewer monthly active devices and fewer opted-in push tokens; multiple devices per user can also increase token count.
- Workload should model event generation/sec, fanout recipients/event, daily push count, topic subscribers, payload size, priority, TTL, collapse key, platform mix and retry volume.
- Expo's 600/sec/project limit means 1M queued notifications would take at least about 27.8 minutes to submit at the theoretical maximum, before retries, throttling and provider/device delivery latency. This is arithmetic, not a delivery guarantee.
- OneSignal's free 1,000 mobile MAU is 0.1% of a 1M mobile-MAU population. Its Growth mobile price of $0.012/MAU would be approximately $12,000/month at 1M mobile MAU, before any other plan/add-on/contract differences; confirm sales quote and billing definition.
- Novu Free 10k runs/month covers 1% of 1M monthly one-run-per-user events; 60 RPS is a separate event-ingress ceiling.
- Knock Free 10k messages/month covers 1% of one million monthly messages.
- FCM's no-cost price does not mean zero backend cost: durable queues, event processing, database writes, analytics, retries and user-preference evaluation still consume infrastructure.
- Push payloads should remain small; send identifiers and minimal preview data, then fetch authoritative content from the authenticated backend. Avoid sensitive personal/game data in lock-screen payloads.

### 7. Token lifecycle, delivery reliability and security

1. Register a device token after permission/registration and update it whenever the platform SDK rotates it. Store platform, app version, environment, token timestamp and last-success time.
2. Support multiple devices per user and multiple tokens per installation only where platform semantics require it; do not assume one user equals one device.
3. Remove or disable tokens after permanent invalid-token responses; distinguish invalid/unregistered token from transient throttling and provider outage.
4. Use a durable outbox/queue with idempotency key, event ID, recipient, channel, TTL, priority and delivery state.
5. Apply per-user/device rate limits, quiet hours, category preferences, mute/block settings, collapse keys and duplicate suppression.
6. Retry transient 429/5xx/network failures with exponential backoff and jitter; honor Retry-After; do not retry invalid tokens or permanent payload errors.
7. Use TTL/expiration so stale game invitations, chat alerts or security prompts are not delivered after they are irrelevant.
8. Store notification history/read state in the app backend; reconcile unread count when a client reconnects. Push delivery receipts are not read receipts.
9. Use short-lived authenticated device registration endpoints and protect token update APIs against account takeover and token hijacking.
10. Keep FCM service credentials, APNs signing keys and provider secrets server-side; restrict scope, rotate keys and separate development/production projects.
11. Verify provider callbacks/webhooks, enforce idempotency and protect against replay. Do not trust a client-reported notification delivery status as authoritative.
12. Use generic lock-screen copy for sensitive events; fetch details after app authentication.
13. Apply tenant/user authorization before fanout; never let client-supplied topic names grant access to private group notifications.
14. Monitor queue age, send throughput, provider throttles, invalid-token ratio, delivery receipt latency, app-open rate, opt-out rate and per-platform failure.
15. Test token rotation, uninstall/reinstall, permission denied/revoked, device offline, app force-stopped, battery restrictions, Doze/background limits, APNs expiry, browser subscription expiry and duplicate callbacks.

### 8. Philippines and Android considerations

- Android push delivery in the Philippines depends on Google Play services availability, device vendor background policies, network connectivity, battery optimization and user notification permission. Do not equate FCM API acceptance with visible notification.
- Test on representative Android devices, including Infinix/XOS and other OEM background-management behavior, on Globe/Smart/DITO mobile data and Wi-Fi.
- iOS requires APNs configuration and appropriate app capabilities; FCM on iOS still ultimately routes through APNs.
- Web Push requires HTTPS, service worker lifecycle, browser permission and subscription renewal; test Chrome/Android, desktop Chromium, Firefox and Safari versions separately.
- Do not assume all Philippine devices have identical Google Play services or background restrictions. Provide in-app inbox and foreground sync as a reliable fallback.
- A global provider edge or FCM infrastructure does not prove notification delivery latency to a specific Aklan carrier/device. Measure end-to-end event-to-device display/open time with consenting test devices.

### 9. D46 assessment

- **Primary free transport candidates:** FCM for Android/web and APNs for Apple devices; Web Push standards for browsers. Their free/no-cost transport does not remove platform quotas or backend operating costs.
- **Optional relay:** Expo Push Service, free but capped at 600 submissions/sec/project; direct FCM/APNs remains an alternate path.
- **Managed orchestration candidates:** OneSignal, Novu and Knock. Their Free tiers are small relative to 1M-user workloads (OneSignal 1,000 mobile MAU; Novu 10k workflow runs/month; Knock 10k messages/month).
- **Paid enterprise alternatives:** OneSignal paid tiers, Knock Starter/Enterprise, Novu Pro/Team/Enterprise, AWS SNS, Azure Notification Hubs, Pusher Beams, Airship and Braze.
- **Fallback design:** FCM/APNs are platform transports, not interchangeable provider backups. A durable notification store, direct provider integration and queue-based retry are more important than adding several orchestration SaaS vendors.
- **1M-user readiness:** NOT VERIFIED. Requires device-token population, platform mix, notification fanout/peak RPS, queue and provider quota tests, Android OEM testing, APNs tests, and operational cost model.

### 10. Official references

- Firebase Cloud Messaging product: https://firebase.google.com/products/cloud-messaging
- FCM documentation: https://firebase.google.com/docs/cloud-messaging
- Firebase pricing (Cloud Messaging no-cost): https://firebase.google.com/pricing
- Apple User Notifications: https://developer.apple.com/documentation/usernotifications
- Apple remote notification server setup: https://developer.apple.com/documentation/usernotifications/setting_up_a_remote_notification_server
- Web Push API: https://developer.mozilla.org/en-US/docs/Web/API/Push_API
- VAPID specification: https://datatracker.ietf.org/doc/html/rfc8292
- Expo push FAQ and rate limit: https://docs.expo.dev/push-notifications/faq/
- Expo push service alternatives: https://docs.expo.dev/guides/using-push-notifications-services/
- OneSignal pricing: https://onesignal.com/pricing/
- OneSignal Free MAU limit change: https://onesignal.com/blog/whats-changing-on-onesignals-free-plan/
- Novu pricing: https://www.novu.co/pricing/
- Novu billing and quotas: https://docs.novu.co/platform/account/billing
- Knock pricing: https://knock.app/pricing
- Knock plans and usage: https://docs.knock.app/manage-your-account/knock-plans
- AWS SNS pricing: https://aws.amazon.com/sns/pricing/
- Azure Notification Hubs pricing: https://azure.microsoft.com/en-us/pricing/details/notification-hubs/
- Pusher Beams: https://pusher.com/beams/
- Airship: https://www.airship.com/
- Braze: https://www.braze.com/

**D46 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, app configuration, certificate, DNS record, application code, staging, production resource or deployment changed.**


## D47 — In-app notification inbox, real-time feeds, unread counters, preferences, digests and analytics

**Scope:** provider research only. This addendum evaluates in-app notification feeds/inboxes, real-time delivery, preference management, digest scheduling, unread/read state, analytics and notification orchestration. It does not authorize signup, paid usage, integration, database changes or deployment.

### 1. Foundational design distinction

- **Durable notification record:** authoritative server-side record of the event, recipient, category, payload reference, creation time, expiry, read/seen/archive state and deduplication key. It must survive device offline periods, push loss, browser closure and provider outage.
- **In-app inbox/feed:** authenticated query and mutation interface over those durable records, with cursor pagination, filtering, unread count, mark-read, mark-all-read, archive and optional delete.
- **Real-time update:** low-latency hint that a new record or count changed. It should not be the only copy of the notification. On reconnect, clients fetch from durable storage using a cursor/sync watermark.
- **Push notification:** external OS/browser surface that prompts the user to open the app. It is not a guaranteed inbox record or read receipt.
- **Preferences:** user-controlled category/channel/workflow policy, quiet hours, digest mode and critical security exceptions. Preferences must be enforced server-side before fanout.
- **Digest:** aggregation of multiple low-priority events over a time window; a digest must not delay urgent account-security or time-sensitive events.
- **Analytics:** distinguish generated, eligible, queued, delivered-to-provider, rendered, opened, clicked, read, dismissed, muted and unsubscribed. Provider acceptance is not user display or engagement.

### 2. Managed notification inbox and workflow providers

**Novu Cloud / Inbox**
- Novu provides an in-app Inbox component with a bell, feed, unread counts, preferences, filtering, localization, snoozing and customizable/headless UI. Subscriber authentication uses a backend-generated signed subscriber token; never embed a server API key in the client.
- Its workflow engine supports channel routing, conditions, delays, batching and throttling. Digest workflows can summarize activity and schedule follow-up channels.
- Current pricing: Free $0, 10,000 workflow runs/month, 5 workflows, 2 environments, unlimited subscribers, 60 events/second and 24-hour activity-feed retention; no credit card required. Pro $30/month includes 30,000 runs and 240 events/second; Team $250/month includes 250,000 runs and 600 events/second. Additional Pro/Team runs listed at $1.20 per 1,000.
- A workflow run that sends in-app, email and push counts once. Novu Cloud lists US/EU on all plans; APAC regions are Enterprise-level. Free SLA is 99%; Pro/Team 99.9%.
- **Assessment:** strong vendor-neutral inbox/workflow candidate. Free quota is useful for evaluation but not 1M-user traffic. Self-hosted Community Edition is open-source software, but database, queue, compute, storage, monitoring, backups, HA and operations are not free.
- Official sources: https://www.novu.co/pricing/ ; https://docs.novu.co/platform/inbox ; https://docs.novu.co/platform/workflow

**Knock**
- Knock Feeds API supports per-user notification inboxes and feeds. It returns pre-generated messages in reverse chronological order and provides aggregate unread/read/seen counts. Messages can be filtered by status and custom properties.
- Its preference model supports categories, channels, channel types and workflows, including commercial subscription controls. In-app feed supports prebuilt components or custom UI and updates message state such as seen, read, interacted and archived.
- Current public pricing: Free $0 with up to 10,000 messages/month, 500 guide recipients and 500 agent credits; Starter $250/month includes 50,000 messages and $0.005/additional message; Enterprise custom. A message means one delivery to one user on one channel.
- **Assessment:** capable managed inbox/preferences provider, but Free volume is low. The paid Starter is materially more expensive than the entry tiers of some alternatives; model per-recipient-per-channel sends before selecting.
- Official sources: https://knock.app/pricing ; https://docs.knock.app/in-app-ui/feeds/overview?type=workflows ; https://docs.knock.app/preferences/overview ; https://docs.knock.app/integrations/in-app/feeds

**Courier**
- Courier provides a unified notification API and in-app inbox alongside email, SMS, push and chat channels. Users bring their own delivery provider accounts (for example, SES/Postmark, Twilio or FCM); Courier adds routing, failover, templates, preferences and analytics, and bills separately per send.
- Public docs list Developer Free up to 10,000 sends/month and Business pay-as-you-go at $0.005 per send. Confirm current plan terms, message counting, inbox retention and overage controls before production use.
- **Assessment:** useful channel-agnostic orchestration candidate. It does not remove underlying channel-provider costs and does not replace the application's durable notification source of truth.
- Official source: https://www.courier.com/docs/overview

**OneSignal**
- OneSignal includes in-app messaging and mobile/web push orchestration, but its in-app feature and push MAU pricing/limits must be read separately. D46 documents its current Free mobile push limit of 1,000 mobile MAU and web push 10,000 subscribers per send; do not interpret those as a universal in-app inbox quota.
- **Assessment:** candidate for engagement and campaign-oriented experiences; verify in-app impression/MAU/seat/retention entitlements and pricing separately. Not qualified as a free 1M-user durable notification database.
- Official source: https://onesignal.com/pricing/

### 3. Real-time delivery transports for inbox updates

**Supabase Realtime**
- Current limits page lists Free: 200 concurrent connections, 100 messages/second and 100 channel joins/second; Pro/Team: 10,000 concurrent connections and 2,500 messages/second; Enterprise custom/higher by arrangement.
- Realtime usage pricing lists 2M messages and 200 peak concurrent connections on Free; Pro/Team include 5M messages and 500 peak connections, with overages $2.50 per million messages and $10 per 1,000 peak connections.
- Free projects may pause after inactivity and database/Realtime quotas are separate. The Realtime transport does not automatically create a durable notification feed or authoritative unread state.
- **Assessment:** convenient for Postgres-backed applications, but Free's 200 peak connections and 100 messages/sec are not 1M-user realtime capacity. Paid limits still require explicit capacity planning and load tests.
- Official sources: https://supabase.com/docs/guides/realtime/limits ; https://supabase.com/docs/guides/realtime/pricing

**Ably**
- Free package is no-card and has no time limit, but is explicitly positioned for experiments, proof of concept and hobby projects. Published quotas: 500 MAUs, 6M messages/month, 500 concurrent connections and 500 concurrent channels. Exceeding limits restricts service; connections/channels over quota are rejected and message rate is reduced.
- Pro starts at $29/month for 1K MAU billed annually; Business $349/month at 1K MAU billed annually. Pricing is based on MAUs, and every distinct device client ID can count as a user unless the same user ID is consistently reused across devices.
- **Assessment:** strong managed realtime transport and useful low-volume free testing, but 500 MAU/500 connections is not a free production scale plan. Do not count it as a durable notification store.
- Official sources: https://ably.com/docs/platform/pricing/free ; https://ably.com/pricing ; https://ably.com/docs/platform/pricing

**Pusher Channels**
- Free Sandbox lists 200,000 messages/day and 100 concurrent connections. Startup is $49/month for 1M messages/day and 500 concurrent connections; Pro is $99/month for 4M messages/day and 2,000 concurrent connections.
- Message fanout matters: one publish delivered to many subscribers can count as multiple messages, and the 100-connection free limit remains the key constraint for an interactive feed.
- **Assessment:** useful managed WebSocket transport for prototypes/small deployments; free concurrent connection allowance is far too small for large-scale user-facing inbox delivery.
- Official source: https://pusher.com/channels/pricing/

**Firebase Cloud Firestore listeners**
- Firestore Free quota: one free database/project, 1GiB stored data, 50,000 document reads/day, 20,000 writes/day, 20,000 deletes/day and 10GiB outbound transfer/month. TTL deletes, PITR, backups, restore and clone do not have free usage.
- Real-time listeners bill document reads as documents are added/updated and may incur additional reads on reconnect depending on listener behavior and offline persistence. A naive listener per user/feed item can multiply read costs.
- **Assessment:** Firestore can power a durable feed and real-time listener, but the free daily read/write quotas are not a 1M-user production offer. Model reads per notification, listener reconnects, fanout and retention deletes.
- Official source: https://firebase.google.com/docs/firestore/pricing

### 4. Open-source and self-managed alternatives

- **Novu Community Edition:** self-hostable notification infrastructure/workflows and Inbox; verify current license and edition boundary. Compute, database, Redis/queue, object storage, backups, observability, HA, upgrades and on-call are separate costs.
- **Courier/Knock/OneSignal alternatives:** no equivalent free self-hosted full managed service should be assumed; use provider APIs only if commercial terms meet requirements.
- **PostgreSQL:** can store durable notification records, indexed by (recipient_id, created_at, id), and support unread queries with suitable partial indexes. It is not itself a push transport.
- **Postgres LISTEN/NOTIFY:** lightweight wake-up hint only; payloads are not a durable queue, and notifications are delivered only to currently listening sessions. Persist first, then publish a wake-up event.
- **Redis Streams / NATS JetStream / RabbitMQ / Kafka:** can transport notification events and support consumer groups/retries; free software does not make the managed compute, storage or operations free. Do not make the broker the only long-term user notification history.
- **Centrifugo / Socket.IO:** open-source realtime transport options; require backend authorization, scaling, durable source-of-truth and infrastructure.
- **Assessment:** a first-party database plus a replaceable realtime transport is the most portable design. Open-source avoids vendor per-message fees but creates infrastructure and operational responsibilities.

### 5. Provider comparison and fallback qualification

| Provider | Free offer / limit | Role | Scale qualification |
|---|---|---|---|
| Novu Cloud | 10k workflow runs/month, 60 events/sec, 24h feed retention | Inbox + workflow + preferences | Free not qualified for 1M users |
| Knock | 10k messages/month | Inbox + feeds + preferences | Free not qualified |
| Courier | 10k sends/month | Multi-channel orchestration + inbox | Free not qualified |
| OneSignal | D46 mobile/web free caps; in-app terms separate | Engagement + push/in-app | Not qualified as durable 1M inbox |
| Supabase Realtime | 200 concurrent Free connections; 100 msg/sec | Realtime transport | Free not qualified |
| Ably | 500 MAU; 500 connections; 6M msgs/month | Realtime transport | Free not qualified |
| Pusher Channels | 100 concurrent connections; 200k messages/day | Realtime transport | Free not qualified |
| Firestore | 50k reads/day; 20k writes/day; 1GiB | Database + realtime listeners | Free not qualified |
| PostgreSQL + open-source transport | Software may be free | Durable feed + event transport | Infrastructure/HA cost remains |

**Fallback conclusion:** no two permanent-free managed inbox/orchestration services have been qualified for 1M-user production. The strongest vendor-independent baseline is a first-party durable notification table and event/outbox system, with a pluggable realtime transport (Supabase Realtime, Ably, Pusher or self-managed WebSocket/broker) and optional workflow SaaS (Novu, Knock or Courier). Do not count two workflow vendors as independent data stores or assume a transport fallback automatically preserves inbox history.

### 6. 1M-user capacity, fanout and cost model

A 1M-user application must not create a permanent live socket for every registered account without modeling actual online concurrency.

Model:
- registered users, MAU/DAU, active sessions and simultaneous connections;
- notifications generated per user/day by event category;
- recipient fanout per event (direct, group, tournament, announcement);
- peak event creation/sec and peak recipient deliveries/sec;
- average/p95/p99 feed page size, unread count query frequency and reconnect rate;
- notification retention, archive/delete policy and read-state write amplification;
- digest grouping window, per-user quiet hours and channel preferences;
- online/offline split, WebSocket connection duration and regional distribution.

Illustrative arithmetic:
- If 1M MAU each receives 10 notifications/month, that is 10M recipient-notification records/month before multi-channel sends or retries.
- If every user opens the inbox 5 times/day and each view reads 20 rows, that is 100M row/document reads/day before unread-count queries, reconnects and pagination.
- A 100-recipient group event creates 100 recipient deliveries even if it originates as one event. One global event to 1M users can create 1M inbox records; avoid a synchronous request doing all fanout.
- A million notifications queued in one hour requires average fanout throughput of about 278 recipient deliveries/second; a ten-minute burst requires about 1,667/sec, before retries and peak amplification.
- These examples are arithmetic illustrations, not capacity guarantees or traffic forecasts.

Use batched/asynchronous fanout, idempotent event IDs, per-recipient unique constraints, cursor pagination, unread-count materialization where justified, partitioning/retention, and a backpressure strategy. For large broadcasts, consider campaign/event references or lazy fanout only if authorization and stable unread semantics can be preserved.

### 7. Durable data model, consistency and user experience requirements

1. Keep a durable server-side notification record with recipient/user ID, event ID, category, template/version, created_at, expires_at, read_at, seen_at, archived_at, source reference and minimal safe payload.
2. Use a transactional outbox: commit business event and notification intent atomically; workers publish/fan out asynchronously.
3. Enforce unique (recipient_id, event_id, channel/purpose) or an equivalent idempotency key to prevent duplicates on retries.
4. Use opaque cursor pagination ordered by stable (created_at, id); avoid offset pagination for large, frequently changing feeds.
5. Keep read, seen, archived and deleted as distinct states. "Seen" can mean rendered/opened in the inbox; "read" means user action or explicit policy, not push delivery.
6. Maintain unread counts as a derived/materialized value only if justified; reconcile periodically against source records to repair drift.
7. Support mark-one-read, mark-all-read, archive, mute category, notification preference and retention expiry with authorization checks on every mutation.
8. For real-time updates, send only event/notification IDs or minimal metadata. Client fetches the authorized record; do not broadcast private content on a shared channel.
9. On reconnect or missed event, client fetches from durable cursor and reconciles unread count. Realtime transport is an optimization, not correctness boundary.
10. Apply server-side per-category/channel preferences and quiet hours. Security-critical account alerts may have explicit mandatory policy, clearly disclosed to users.
11. Digest low-priority activity (likes, routine updates, summaries) by time window and deduplicate; never delay urgent security, account recovery or time-sensitive invitations.
12. Localize templates, dates and time zones; support accessible unread indicators and keyboard/screen-reader semantics.
13. Protect notification action URLs against open redirects and ensure destination authorization on click.
14. Avoid placing secrets, private messages, sensitive profile data or private group details in push payloads or analytics event properties.
15. Apply retention/deletion rules and honor user data access/deletion requests without losing mandatory security audit records where lawful.

### 8. Security, privacy, analytics and observability

- Authenticate inbox requests and bind every query to the server-derived user/tenant identity; never accept recipient_id as an authorization source from the client.
- Prevent IDOR across notification IDs, action URLs, group/tournament IDs and multi-tenant feed filters.
- Sign short-lived client subscriber tokens for SaaS inbox components; scope to the authenticated subscriber and expire/rotate them.
- Verify workflow/webhook signatures, timestamp windows, idempotency and replay protection.
- Enforce rate limits for notification creation, broadcast, mark-all-read, preference mutation and token registration to prevent spam/notification bombing.
- Record immutable event IDs and trace correlation across business event, outbox, workflow, channel send and inbox row.
- Track created, eligible, suppressed-by-preference, queued, fanned-out, realtime-published, feed-fetched, opened, read, archived, expired and failed states.
- Separate operational delivery analytics from user-engagement analytics; do not infer read/open from provider accepted or socket published.
- Avoid cross-user analytics leakage; aggregate metrics and apply access control/retention.
- Alert on outbox lag, fanout backlog, realtime disconnects, unread-count drift, duplicate rate, query latency, provider quota errors and notification spam reports.
- Establish hard spend ceilings for SaaS workflow runs and channel sends; paid overages or failover require owner-approved policy.

### 9. Philippines and mobile/web validation

- Test realtime and inbox behavior on Android mobile data and Wi-Fi in representative Philippine networks, including Globe, Smart and DITO; latency is route- and ISP-dependent.
- Test Android OEM background behavior, browser tab suspension, reconnect after network handoff, battery saver, permission denial and app force-stop.
- Test web notifications in current Chrome/Android, desktop Chromium, Firefox and Safari support matrix; inbox itself must remain usable if web push is disabled.
- Validate timezone and digest boundaries using Asia/Manila, including daylight/time formatting and scheduled quiet hours.
- Measure p50/p95/p99 event-to-inbox visibility, unread counter convergence, feed pagination latency, reconnect catch-up time and duplicate/missing notifications.
- Do not infer data residency from realtime edge location; review region, subprocessors, retention and DPA for any hosted inbox/workflow provider.

### 10. D47 assessment

- **Preferred baseline:** durable first-party notification records + transactional outbox + asynchronous fanout + authenticated feed API. This is the authoritative source for history, unread/read state and user preferences.
- **Realtime candidates:** Supabase Realtime, Ably and Pusher for managed transport; PostgreSQL LISTEN/NOTIFY, Centrifugo, Socket.IO, NATS or Redis Streams as alternatives subject to operations and scale.
- **Inbox/workflow candidates:** Novu, Knock and Courier; compare run/send pricing, feed retention, preference model, region, overage behavior and data export before adoption.
- **Free tier reality:** Novu 10k runs/month, Knock 10k messages/month, Courier 10k sends/month, Supabase 200 concurrent connections, Ably 500 MAU/500 connections and Pusher 100 concurrent connections are development/low-volume allowances, not a verified 1M-user production plan.
- **1M-user readiness:** NOT VERIFIED. Requires measured active concurrency, fanout volume, query/write amplification, queue throughput, reconnect tests, cost model and failover tests.
- **Provider independence:** workflow SaaS, realtime transport, push transport and durable database are separate failure domains. Redundancy must be designed and tested across those boundaries.

### 11. Official references

- Novu pricing: https://www.novu.co/pricing/
- Novu Inbox: https://docs.novu.co/platform/inbox
- Novu workflows: https://docs.novu.co/platform/workflow
- Knock pricing: https://knock.app/pricing
- Knock feed API: https://docs.knock.app/in-app-ui/feeds/overview?type=workflows
- Knock preferences: https://docs.knock.app/preferences/overview
- Knock in-app feeds: https://docs.knock.app/integrations/in-app/feeds
- Courier docs and pricing FAQ: https://www.courier.com/docs/overview
- OneSignal pricing: https://onesignal.com/pricing/
- Supabase Realtime limits: https://supabase.com/docs/guides/realtime/limits
- Supabase Realtime pricing: https://supabase.com/docs/guides/realtime/pricing
- Ably Free package: https://ably.com/docs/platform/pricing/free
- Ably pricing: https://ably.com/pricing
- Pusher Channels pricing: https://pusher.com/channels/pricing/
- Firestore pricing: https://firebase.google.com/docs/firestore/pricing

**D47 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, database, app configuration, application code, staging, production resource or deployment changed.**


## D48 — Scheduled jobs, cron, delayed tasks, recurring notifications and workflow scheduling providers

**Scope:** provider research only. This addendum compares hosted schedulers, durable workflow engines, queue-based delayed delivery and open-source scheduling libraries. It does not select or implement an application architecture.

### 1. Provider categories are not interchangeable

- **Cron trigger:** invokes a handler at recurring wall-clock intervals. Usually suited to periodic maintenance, batch scans and dispatch loops; it is not automatically a separate durable schedule per end user.
- **Per-item scheduler:** stores a large number of one-time or recurring schedules, with timezone, retry, expiry and delivery controls.
- **Delayed queue/message delivery:** holds a task until a future time, then attempts delivery. A delivery attempt may be counted again on retry.
- **Durable workflow engine:** persists workflow state across waits, retries, worker restarts and external events. A workflow execution may contain multiple billable actions or step executions.
- **Task/job library:** supplies scheduling and worker semantics in application code; its infrastructure, database, monitoring and high availability remain the operator's responsibility.

A provider advertised as “cron” is not necessarily a scalable per-user reminder service. Confirm schedule cardinality, minimum interval, timezone/DST behavior, precision, catch-up semantics, retry policy, pause/resume, deletion and idempotency.

### 2. Hosted providers and verified published allowances

**Amazon EventBridge Scheduler**
- AWS describes one-time, rate-based and cron schedules, timezone/DST handling, retry policies, DLQs, schedule groups and automatic deletion after completion.
- AWS product page advertises 14 million invocations/month in the free tier. Treat this as a published free allowance, not a permanent guarantee of an entire AWS account being free: related targets, Lambda/compute, logs, networking, storage and data transfer can incur separate charges.
- Published default quotas include up to 10 million schedules per Region, adjustable; CreateSchedule request rate is 5,000 TPS in primary Regions (some other Regions have lower defaults), and invocation throttling is 1,000 TPS in primary Regions, adjustable. These are quotas, not an assurance that a workload will be approved or delivered at those rates.
- A large schedule fleet is technically possible on paper, but requires quota verification in the actual selected Region, cost modelling and load tests. Billing account/card setup and PH account eligibility must be checked during account onboarding; no no-card claim is made here.
- Sources: https://aws.amazon.com/eventbridge/scheduler/ ; https://docs.aws.amazon.com/scheduler/latest/UserGuide/scheduler-quotas.html

**Google Cloud Scheduler**
- Billing is per configured job, not per execution: $0.10 per job per 31 days.
- Three jobs per billing account/month are free; the allowance is account-level across projects. A paused job still counts.
- This is suitable for a few periodic dispatchers, not a free million-user individual-schedule service. Google Cloud billing-account requirements and any separate target-service charges apply.
- Source: https://cloud.google.com/scheduler/pricing

**Cloudflare Workers Cron Triggers**
- Cron Triggers call a Worker scheduled handler; they are appropriate for periodic dispatch/maintenance, not a million distinct cron definitions by themselves.
- Current Workers Free limits include 5 Cron Triggers per account, 100,000 Worker requests/day and 10ms CPU per invocation. Workers Paid allows 1,000 Cron Triggers/account and has a different usage model.
- The scheduled handler may call a database/queue/worker endpoint; those downstream services have independent limits and charges. Free cron count is far below a per-user schedule design.
- Sources: https://developers.cloudflare.com/workers/configuration/cron-triggers/ ; https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/platform/pricing/

**Upstash QStash**
- Free: 1,000 messages/day, 50GB monthly bandwidth, 10 active schedules, 10 max parallelism, 1MB max message size, 7-day maximum delay and 3-day DLQ retention.
- Pay-as-you-go: $1 per 100,000 messages, unlimited daily message count subject to plan limits, 50GB bandwidth included then $0.05/GB, up to 1,000 active schedules and up to one-year delay. Retries count as additional messages; schedule invocations and fanout endpoint deliveries are billable messages.
- Fixed tiers list $180/month for 1M messages/day and $420/month for 10M messages/day. Production Pack is an additional $200/month for SLA and additional operational/security features.
- QStash supports cron, delayed messages, retries, DLQ, FIFO queues, rate/parallelism controls and URL-group fanout. It is HTTP-native and does not require a continuously running consumer.
- Free plan is useful for development and low volume, not a 1M-user production workload.
- Sources: https://upstash.com/qstash ; https://upstash.com/pricing/qstash

**Inngest Cloud**
- Free: no credit card; 50,000 executions/month, 500,000 events/month, 5 concurrent steps, 3 workers, 100,000 queue depth, 50 realtime connections, 256KiB event size and up to 30 days total function run length including sleep/wait.
- An execution is one function run or one step execution. A multi-step function consumes multiple executions; do not equate event count with execution count.
- Pro starts at $99/month and includes 1M executions/month, 5M events/month, 100 concurrent steps and 1M queue depth; additional usage is metered. Cloud pricing is not equivalent to self-hosting.
- Inngest's open-source SDK can run locally or with self-managed infrastructure; the operator must supply reliable workers, durable state, database/queue resources, scaling, monitoring, upgrades and backups.
- Sources: https://www.inngest.com/pricing ; https://www.inngest.com/docs/durable-execution/limits

**Trigger.dev Cloud**
- Free: no card, $5 monthly compute credits, 20 concurrent runs, 10 schedules, unlimited task definitions, and Dev/Prod environments. The free allowance is a credit balance, not unlimited free compute. When the $5 is exhausted, Free-plan tasks need an upgrade to continue.
- Hobby is $10/month with $10 credits and 100 schedules; Pro starts at $50/month with $50 credits and 1,000 schedules, with additional schedule/concurrency pricing.
- Trigger.dev is Apache 2.0 open source and offers self-hosting; self-hosting removes the hosted plan charge but not compute, database, storage, networking, availability or operational costs.
- Sources: https://trigger.dev/pricing ; https://trigger.dev/docs

**Temporal Cloud**
- Current published pricing: $150 initial credits for 90 days plus $5 recurring monthly usage credit for eligible Pay-as-you-go accounts; pricing starts at $50 per million Actions, with volume pricing down to $25 per million Actions. Storage is billed separately.
- The $5 recurring credit is a limited usage allowance, not a free production tier for high-volume workloads. Temporal advertises 99.9% SLA and 99.99% with high availability options; actual HA configuration and charges must be evaluated.
- Temporal provides durable workflows, timers, retries, task queues and persisted workflow state. Open-source Temporal Server can be self-hosted, but reliable production operation needs a persistent database, frontend/history services, worker capacity, monitoring, backups and HA.
- Sources: https://temporal.io/pricing ; https://temporal.io/blog/temporal-cloud-monthly-usage-credit ; https://temporal.io/pages/get-started-for-free

**n8n**
- n8n Cloud currently presents paid subscriptions and a trial rather than a permanent free hosted production tier; Starter pricing is shown at €20/month billed annually with 2,500 workflow executions, while Pro is €50/month billed annually with 10,000 executions.
- Community Edition is self-hostable. It can run scheduled workflows, but the operator must provide infrastructure, persistence, backups, security patching, monitoring and worker scaling. Do not classify a free trial as permanent free service.
- Sources: https://n8n.io/pricing/ ; https://github.com/n8n-io/n8n

### 3. Other hosted and managed candidates

- **AWS Step Functions:** managed state-machine orchestration with separate pricing and service quotas; useful candidate for AWS-centric workflows, but not a free unlimited scheduler. Model state transitions and associated Lambda/service costs separately.
- **Azure Logic Apps / Functions timer triggers:** managed scheduling and workflow options; consumption and connector actions are metered, and exact regional free grants/terms require current plan verification.
- **Google Cloud Workflows / Cloud Tasks / Pub/Sub:** distinct orchestration, delayed task delivery and event transport products. They are not interchangeable; each has independent quotas, billing and region support.
- **Restate, Hatchet, Windmill and Prefect:** candidate durable workflow/job platforms. Hosted free quotas, card requirements, PH region availability, commercial-use terms and production SLAs were not sufficiently established in this pass; do not count them as qualified fallback providers.
- **GitHub Actions scheduled workflows:** useful for repository maintenance and CI tasks, not user-facing production scheduling. Cron may be delayed under load, scheduled workflows can be dropped during high load, and public-repository schedules can be disabled after inactivity. Do not use as the only reminder/notification scheduler.
- No unverified candidate above is counted as a qualified permanent-free production fallback.

### 4. Open-source scheduling and task execution candidates

- **Temporal Server** — durable workflow engine; open-source server and SDKs. Self-hosting needs a supported persistent database and an operated HA topology.
- **BullMQ** — Redis/Valkey-backed Node.js queue with delayed/repeatable jobs, retries and workers; library is free/open source, but Redis/Valkey infrastructure and operations are not.
- **pg_cron** — PostgreSQL extension for scheduled SQL jobs. Availability depends on the database provider/build and extension permissions; not a general distributed per-user task queue.
- **Celery** — distributed Python task queue; periodic scheduling commonly uses Celery Beat. Broker/result backend, worker fleet and scheduler HA must be supplied.
- **Quartz Scheduler** — Java scheduler with persistent job stores and clustering options; database and application infrastructure remain operator-managed.
- **APScheduler** — Python scheduling library; persistent stores and multi-process coordination require careful configuration. Do not assume a single scheduler process is highly available.
- **Kubernetes CronJobs** — cluster-native periodic jobs with concurrency policies, missed-schedule handling and history controls; requires a paid/operated Kubernetes cluster and cluster-level reliability.
- **Redis/Valkey delayed queues, RabbitMQ delayed-message patterns, NATS JetStream and Kafka-based schedulers** are infrastructure patterns, not free hosted scheduling providers.
- Open-source software can reduce licensing costs but does not create free compute, storage, egress, on-call support or a production SLA. Verify each repository's current license and commercial-use terms before adoption.

### 5. Provider comparison and fallback qualification

| Provider | Published free allowance | Free-tier classification | Potential role | 1M-user qualification |
|---|---|---|---|---|
| EventBridge Scheduler | 14M invocations/month advertised | Free allowance; AWS billing account and adjacent services matter | Managed per-item schedule fleet | Not proven; quotas and full AWS costs required |
| Cloudflare Cron | 5 triggers/account, 100k Worker requests/day | Permanent Workers Free limits | Small number of periodic dispatchers | Not a per-user schedule provider |
| Google Cloud Scheduler | 3 jobs/account/month | Free job allowance | Few periodic dispatchers | Not per-user scale |
| QStash | 1k messages/day, 10 active schedules | Permanent Free plan | Delayed HTTP jobs and cron | Not free at 1M/day |
| Inngest Cloud | 50k executions, 500k events/month | No-card Free plan | Event-driven durable workflows | Not free at 1M workload |
| Trigger.dev Cloud | $5 credits/month, 10 schedules | Credit-limited Free plan | Background tasks and scheduled tasks | Not free at 1M workload |
| Temporal Cloud | $5 recurring monthly credit; $150 initial credit/90d | Usage credit, not a permanent high-volume free tier | Durable long-running workflows | Paid usage at scale |
| n8n Cloud | Trial/paid plans | No permanent free hosted tier identified | Integration automation | Not a free hosted production fallback |
| Temporal/BullMQ/Celery/Quartz/pg_cron | Software license free/open source subject to each license | Self-hosted software, not free infrastructure | Operator-controlled scheduler/worker stack | Requires funded/operated HA infrastructure |

**Fallback rule:** the minimum two fallback candidates per provider category remains a research target, not permission to label unsuitable services as production-qualified. For this category, there are multiple technically distinct candidates, but **no pair of independent, permanent-free managed schedulers is qualified for a 1M-user production workload**. EventBridge's published invocation allowance is a meaningful free entry offer, but it is not evidence of end-to-end free application capacity or an SLA for the whole workload.

### 6. 1M-user capacity and cost model

A million registered accounts do not imply a million scheduled jobs firing simultaneously. Model:
- registered users with active schedules;
- active schedules per user and schedule churn;
- one-time vs recurring schedules;
- due events per second and peak burst factor;
- timezone distribution and daylight-saving transitions;
- retries, duplicate deliveries and downstream fanout;
- average task runtime, concurrency and worker CPU/memory;
- retained workflow history and schedule metadata;
- queue depth, late-job tolerance and recovery/catch-up behavior.

Illustrative scenarios:
- 1M active users each receiving one daily scheduled action = 1M scheduled invocations/day, or roughly 30M/month before retries. QStash Free's 1,000/day is 0.1% of that daily volume; its $180 fixed tier advertises 1M messages/day, but one retry or fanout can multiply billable messages.
- EventBridge's advertised 14M free invocations/month is below 30M monthly invocations for that simple daily-user scenario, before target compute and related AWS costs.
- 1M users each with one weekly recurring task average about 142,857 executions/day, but peak distribution and retries still matter.
- If 1M schedules all fire within one minute, the average arrival rate is about 16,667 jobs/second. That is a fundamentally different requirement from 1M schedules spread evenly over a day and exceeds many default invocation quotas without partitioning, throttling or approved quota increases.
- A single global midnight cron is not a substitute for per-user local-time schedules. Store timezone-aware intent and handle DST gaps/overlaps explicitly.

No provider is certified here for the target workload. Require staged load tests with realistic schedule cardinality, burst patterns, retries, worker failure, regional outage and backlog recovery before qualification.

### 7. Reliability, correctness and security requirements

- Persist the authoritative schedule definition and status independently of a provider's ephemeral dashboard.
- Use stable schedule IDs, tenant ownership checks, idempotency keys and deduplication; assume at-least-once delivery unless the provider contract explicitly guarantees otherwise.
- Handle retries with exponential backoff and jitter, bounded attempts, dead-letter queues, replay controls and poison-message isolation.
- Define late execution, missed schedule and catch-up semantics; prevent a long outage from causing an uncontrolled catch-up storm.
- Store IANA timezone identifiers, not just UTC offsets; define behavior for DST nonexistent and repeated local times.
- Ensure cancellation/update races cannot deliver obsolete reminders; use schedule versioning or generation tokens.
- Enforce tenant isolation, authenticated provider callbacks, signed webhook verification, secret rotation and least-privilege credentials.
- Avoid putting sensitive content in scheduler payloads; use opaque IDs and retrieve authorized data at execution time.
- Apply per-tenant rate limits, concurrency caps, fairness, circuit breakers and downstream provider budgets.
- Monitor scheduled-vs-fired lag, delivery success, duplicate rate, retry count, DLQ depth, oldest queued job, worker saturation and provider quota exhaustion.
- Test failover and recovery without double-sending reminders or losing due work.

### 8. Philippines and operational considerations

- Verify service availability, selected region, billing-account eligibility and data-processing terms for a Philippine organization before qualification.
- EventBridge Scheduler supports time zones and DST handling; still validate stored user timezone behavior and actual target-region quotas.
- Cloud scheduler location is not the same as data residency for application payloads or databases.
- For users in the Philippines, test Asia-region latency and downstream API response times; schedule correctness is independent from delivery latency.
- Do not assume a provider's global control plane guarantees a nearby execution region or a local support SLA.

### 9. Research gaps and qualification checklist

Before selecting a scheduler, verify:
1. Permanent free vs trial/credits, card/billing requirements and automatic upgrade behavior.
2. Max schedules per account/region, schedule create/update/delete throughput and invocation TPS.
3. Minimum scheduling interval, precision/jitter, timezone/DST, pause/resume and one-time schedule expiry.
4. Retry, DLQ, idempotency, delivery guarantee, replay and catch-up semantics.
5. Schedule metadata retention, workflow history retention and export/backup.
6. Region choice, PH access, data residency, SLA and incident history.
7. Full costs for invocations/actions, storage, logs, workers, database, egress and support.
8. Sustained 1M schedule and burst load tests, including worker/provider failure and recovery.

**D48 status: RESEARCHED AND DOCUMENTED. Provider research only. No provider account, credentials, paid usage, database, app configuration, application code, staging, production resource or deployment changed.**

### 10. Official references

- AWS EventBridge Scheduler: https://aws.amazon.com/eventbridge/scheduler/
- AWS EventBridge Scheduler quotas: https://docs.aws.amazon.com/scheduler/latest/UserGuide/scheduler-quotas.html
- Google Cloud Scheduler pricing: https://cloud.google.com/scheduler/pricing
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Upstash QStash product: https://upstash.com/qstash
- Upstash QStash pricing: https://upstash.com/pricing/qstash
- Inngest pricing: https://www.inngest.com/pricing
- Inngest durable execution limits: https://www.inngest.com/docs/durable-execution/limits
- Trigger.dev pricing: https://trigger.dev/pricing
- Temporal Cloud pricing: https://temporal.io/pricing
- Temporal monthly credit announcement: https://temporal.io/blog/temporal-cloud-monthly-usage-credit
- n8n pricing: https://n8n.io/pricing/
- n8n Community Edition: https://github.com/n8n-io/n8n


## D49 — Database migrations, schema versioning, branching, zero-downtime change and rollback providers

**Scope:** provider research only. This addendum evaluates migration engines, schema-as-code tools, database branching/preview services and managed migration assistance. It does not authorize any schema change, database connection, staging write, production migration or deployment.

### 1. Separate the migration lifecycle capabilities

These are distinct capabilities and should not be conflated:

- **Schema migration engine:** tracks ordered schema/data changes, checksums, execution history and migration status.
- **Schema-as-code / diff tool:** compares desired schema with a live or shadow database and generates a migration plan.
- **Database branching / preview database:** creates an isolated database copy or copy-on-write branch for testing.
- **Zero-downtime rollout pattern:** changes schema and application behavior in compatible phases; no vendor can guarantee zero downtime merely by offering migrations.
- **Backup / point-in-time recovery:** restores data after failure, but is not a substitute for a tested reverse migration or application rollback.
- **Migration orchestration / CI:** ensures one controlled migration runner, approvals, environment ordering, locking and evidence. A CI pipeline is not itself a database migration engine.

### 2. Migration and schema-as-code tools

**Supabase CLI migrations**
- Supabase CLI is available across plans and supports versioned SQL migrations, schema diffing, declarative schemas, local reset/testing and CI/CD deployment.
- Official guidance says remote schema changes should not be made directly in the Dashboard after adopting migrations; capture changes in migration files and apply them in a coordinated order. Concurrent pushes can create conflicts.
- Supabase Branching for PR preview environments requires Pro; GitHub integration and CLI-based deployment work on all plans.
- The CLI is a tool, not a hosted migration service. Local Docker/CLI execution or CI runner, database access, backups and deployment permissions remain separate.
- Sources: https://supabase.com/docs/guides/deployment/database-migrations ; https://supabase.com/docs/guides/deployment ; https://supabase.com/docs/reference/cli/introduction

**Prisma ORM / Prisma Migrate**
- Prisma ORM is open source; Prisma Migrate generates and tracks SQL migration files and supports customized SQL for database-specific changes.
- The Prisma Postgres Free hosted database offer is separate from the migration tool: current Free includes 200,000 SQL operations/month, 2GB storage and up to 50 databases, no card, no daily backups and 12-hour PITR. At the monthly operation cap, reads/writes stop until reset or plan change. Do not treat this small database allowance as a 1M-user production database.
- Prisma Postgres paid tiers start at $10/month Starter and $49/month Pro; storage, operation and compute limits differ. Prisma Compute has separate request/CPU/memory/bandwidth quotas.
- Prisma Migrate does not magically guarantee reversible SQL. Review generated SQL, especially destructive operations, extensions, indexes and long-running table rewrites.
- Sources: https://www.prisma.io/pricing ; https://www.prisma.io/docs/orm/prisma-migrate ; https://www.prisma.io/docs/postgres/import-from-existing-database

**Neon database branching**
- Neon provides copy-on-write branches from current or historical database state, suitable for isolated development, test and preview workflows.
- Free currently includes up to 100 projects, 10 branches/project, 100 CU-hours/project/month, autoscaling up to 2 CU, 1GB storage/project (20GB aggregate), 5GB egress/project/month, 6-hour instant restore history and one manual snapshot. Compute scales to zero after 5 minutes; Free has no uptime SLA and is positioned for prototypes/small teams.
- Paid Launch/Scale add metered capacity; extra branches are $1.50/branch-month. Scale adds protected branches, private networking, compliance options and SLA.
- Branching is a preview/testing capability, not a replacement for versioned migration files, backup retention or production HA. Branches copy current sequence/identity state; IDs can overlap between parent and child.
- Sources: https://neon.com/docs/introduction/branching ; https://neon.com/docs/introduction/plans

**Atlas (Ariga)**
- Atlas supports declarative and versioned schema migrations, database inspection/diffing and migration planning.
- Atlas Community Edition is Apache 2.0 and provides core inspection, diffing, migration planning/execution and versioned/declarative migration capabilities.
- Atlas Pro is $9/developer/month plus usage-based pricing; the 30-day free trial unlocks proprietary capabilities such as migration linting, tests, CI/CD integration, drift detection and rollout features. Do not count the trial as permanent free.
- The standard distribution and Community Edition have different feature sets and license terms; select the exact distribution and review the MSA before commercial use.
- Sources: https://atlasgo.io/pricing ; https://atlasgo.io/community-edition ; https://atlasgo.io/features

**Flyway (Redgate)**
- Flyway versioned and repeatable migrations can be SQL or Java/script-based; its schema-history table tracks applied versions, checksums and success/failure state.
- Flyway Community is a candidate for basic migration workflows; advanced capabilities and undo migrations are edition-gated. Official docs identify undo migrations as Teams functionality. Never assume every edition provides automatic rollback.
- A migration history table is evidence of what ran, not proof the application remains compatible or that a failed data migration can be reversed.
- Sources: https://documentation.red-gate.com/flyway/flyway-concepts/migrations ; https://documentation.red-gate.com/flyway/flyway-concepts/migrations/flyway-schema-history-table ; https://documentation.red-gate.com/flyway/flyway-concepts/migrations/undo-migrations

**Liquibase Community**
- Liquibase Community provides changelog-based migration and rollback workflows; rollback must be defined/available for the particular changeset and format. Formatted SQL does not automatically supply rollback SQL.
- From Liquibase 5.0, Community uses Functional Source License (FSL): it remains free for developers and production use, but restricts third-party commercialization in competing ways; each applicable version reverts to Apache 2.0 after two years.
- Liquibase Secure adds enterprise policy checks, drift detection, audit and change-intelligence features; these are not all included in Community.
- Sources: https://www.liquibase.com/blog/liquibase-community-for-the-future-fsl ; https://docs.liquibase.com/community/user-guide-5-0/what-is-a-rollback ; https://www.liquibase.com/resources/guides/cost-of-liquibase-community

**Other candidates**
- **Drizzle Kit**: schema generation/diff/migration workflows for Drizzle ORM; migration runtime is generally application/CI operated. Confirm dialect-specific capabilities and generated SQL.
- **Django migrations / Rails Active Record migrations / Alembic**: mature framework-specific migration histories; tied to the application framework and database driver.
- **dbmate / golang-migrate / goose**: lightweight versioned SQL migration tools; OSS tools, no managed production database or SLA.
- **Sqitch**: database change management with dependency-aware deploy/revert/verify scripts; operator-managed.
- These are candidate tools, not separate managed database providers. Their runtime, locking, migration execution and audit controls need to be supplied by the application/CI environment.

### 3. Managed database branching and preview alternatives

- **Neon** — verified free branching quota above; 10 branches/project on Free, no SLA and small compute/storage limits.
- **Supabase Branching** — preview database branches are a paid Pro capability; branches may be temporary or persistent and should be costed as additional projects/compute.
- **PlanetScale** — database branching and managed high-availability database offerings; no free plan identified in current pricing comparison. Postgres starts at $5/month single node and $15/month for HA (primary plus two replicas); Vitess cluster entry price differs. Paid candidate, not a free fallback.
- **Prisma Postgres** — free hosted DB with limited operations/storage and no daily backups; preview branches are listed as free, but capacity remains limited by the workspace quota.
- **AWS RDS Blue/Green Deployments** — managed blue/green database rollout for supported RDS/Aurora engines; underlying database instances, storage and I/O are billable. Not a free migration provider.
- **AWS Database Migration Service (DMS)** — managed data replication/migration candidate; instance/storage/transfer charges and engine/region support apply. Do not assume free continuous replication.
- **Google Cloud Database Migration Service** — managed migration workflow for supported source/target pairs; destination database, networking and other cloud resources are separately billed.
- **Azure Database Migration Service** — managed migration candidate; tier, region, source/target compatibility and compute charges must be verified.
- **PlanetScale migration service** — migration specialists and discovery/assessment tooling; pricing is workload-specific, with complimentary assistance only for selected eligible startups/YC companies, not a universal free migration tier.
- Managed migration services move data; they do not automatically solve schema compatibility, application cutover, dual writes, data reconciliation or rollback.

### 4. Zero-downtime migration patterns and rollback reality

A provider's migration feature is not a zero-downtime guarantee. For high-availability production systems, evaluate the following pattern:

1. **Expand:** add nullable columns/tables/indexes or compatible structures without removing old fields; use concurrent/nonblocking index creation where the database supports it.
2. **Deploy compatible code:** application versions must tolerate both old and new schema states; avoid requiring all instances to update simultaneously.
3. **Backfill:** copy/transform historical data in bounded, resumable batches with checkpoints, throttling and idempotency.
4. **Dual-read/dual-write only when justified:** define conflict resolution and consistency rules; dual writes can introduce data divergence and should not be added casually.
5. **Validate:** compare counts, checksums, null rates, uniqueness, foreign keys, query plans and application behavior.
6. **Switch reads/writes:** feature-flag or controlled cutover after validation; monitor latency, errors, locks, replication lag and business invariants.
7. **Contract:** only after old application versions are retired and rollback window closes, remove obsolete columns/tables in a later migration.

Rollback distinctions:
- **Application rollback:** restore prior application version; only safe if the schema remains backward-compatible.
- **Schema rollback:** execute a tested reverse migration; destructive data changes may not be reversible.
- **Data recovery:** restore backup/PITR or replay from a log; may lose writes after recovery point or require reconciliation.
- **Forward fix:** often safer than attempting a reverse migration after new-format data has been written.
- **Blue/green cutover:** old environment remains available for controlled switchback, but data written after cutover can make switchback unsafe without replication/reconciliation.

Never describe a migration as “reversible” unless both schema and affected data semantics are demonstrably recoverable.

### 5. Provider comparison and fallback qualification

| Provider/tool | Free availability | Branching / migration capability | Important restriction | Qualification |
|---|---|---|---|---|
| Supabase CLI | Tool available across plans | Versioned SQL, diff, declarative schemas, CI | Hosted PR branching requires Pro; CLI itself needs runner and DB | Good migration tooling candidate |
| Prisma Migrate | Open-source ORM tool | Versioned migrations and customized SQL | Hosting/backup capacity is separate | Good tooling candidate |
| Neon | Permanent Free plan | Copy-on-write database branches | 10 branches/project; 1GB/project; no Free SLA | Good low-cost preview candidate, not 1M production DB |
| Prisma Postgres | No-card Free | Preview branches and managed Postgres | 200k operations/month, 2GB; no daily backups | Small development/test candidate |
| Atlas Community | Apache 2.0 | Declarative/versioned migration and diff | Advanced lint/test/CI/drift features are Pro | Good OSS tooling candidate |
| Flyway Community | Free Community edition | Versioned/repeatable migration history | Undo migration feature is edition-gated | Good migration tooling candidate |
| Liquibase Community | Free Community, FSL v5+ | Changelog, rollback workflows | FSL commercial restrictions; rollback format-specific | Good candidate after license review |
| PlanetScale | Paid | Branching, HA and migration assistance | No free tier identified | Paid managed candidate |
| Supabase Branching | Pro paid feature | PR preview DB environments | Not in Free plan | Paid managed candidate |
| AWS RDS Blue/Green / DMS | Infrastructure billed | Managed rollout / data migration | DB, instance, storage and transfer costs | Paid enterprise candidate |
| Google Cloud DMS / Azure DMS | Infrastructure billed | Managed migration | Source-target and region compatibility; destination costs | Paid enterprise candidates |

**Fallback qualification:** There are several independent free/open-source migration tools, but they are tools, not independent hosted database providers. There is no evidence that a pair of free migration engines alone can guarantee 1M-user production capacity, database HA, backup retention or zero downtime. Keep migration tooling and database-provider fallback qualification separate.

### 6. 1M-user scale and migration workload

Registered user count does not determine migration complexity. Required inputs include:
- total database size and largest tables/indexes;
- write throughput and peak transaction rate during migration;
- schema change type (metadata-only vs table rewrite vs data backfill);
- lock duration and lock timeout;
- index build method and temporary disk requirements;
- replication lag and CDC throughput for cross-provider migration;
- long-running transactions and connection-pool saturation;
- foreign-key validation and constraint enforcement;
- application-version overlap and deployment topology;
- backup/PITR recovery time and recovery point objectives;
- cutover window, DNS/connection endpoint changes and rollback feasibility.

Illustrative example: backfilling 500 million rows at a sustained 5,000 rows/sec requires about 27.8 hours in ideal arithmetic, excluding query overhead, throttling, retries, validation and competing application traffic. At 500 rows/sec it requires about 11.6 days. A “quick migration” claim is meaningless without data volume and measured throughput.

For a 1M-user application, use production-sized synthetic or sanitized test data and measure p50/p95/p99 query latency, lock waits, replication lag, write amplification, storage headroom, rollback time and recovery time. Do not run a destructive migration on production to discover capacity.

### 7. Safety, security and operational controls

- Keep migration files immutable after application; checksum drift must be investigated, not silently repaired.
- One authorized migration runner per target database at a time; use advisory locks or provider-supported serialization.
- Require peer review and explicit approval for destructive DDL, data deletion, column narrowing, table rewrites and extension changes.
- Run migration validation against an isolated disposable branch or staging database first; never use a production copy containing sensitive data without masking and access controls.
- Take and verify a backup/PITR recovery point before high-risk changes; test restore, not merely backup creation.
- Use least-privilege migration credentials distinct from application runtime credentials.
- Protect migration artifacts and connection strings; do not expose secrets in CI logs, PR comments or mobile clients.
- Apply statement timeouts, lock timeouts, bounded batch sizes, throttling and observability.
- Record migration ID, commit, checksum, actor, target, start/end, result, duration and validation evidence.
- Define recovery owner, rollback/forward-fix decision, incident communication and stop conditions before execution.
- Never mark a migration complete from a successful CLI exit alone; verify schema state, data invariants, app health and rollback readiness.

### 8. Philippines and region considerations

- Verify database region, branch region, migration runner region and application region independently. A database provider's global control plane does not imply a nearby database execution region.
- Keep migration runners near the target database to reduce transfer latency and egress; cross-region migration may incur network costs and increase replication lag.
- Philippine data protection obligations remain relevant when production data is copied into preview branches, third-party migration tools or overseas CI runners. Mask or synthesize user data for previews where possible.
- Do not assume a Manila CDN/edge location means the database is stored in the Philippines.
- Validate provider region availability, billing eligibility, data processing terms, support and SLA before selection.

### 9. Research gaps and qualification checklist

Before adopting a tool/provider, verify:
1. Exact version, license, commercial-use restrictions and edition-specific features.
2. Supported database engines, extensions, DDL types and cross-version compatibility.
3. Migration locking, transaction behavior, online DDL and concurrent index support.
4. Branch isolation, data masking, branch quotas, expiry, compute/storage billing and branch deletion behavior.
5. Backups, PITR, restore verification, replication and failover behavior.
6. Migration runner identity, audit trail, approval gates, concurrency locks and CI integration.
7. Cutover method, data reconciliation, rollback/forward-fix and maximum tolerable downtime.
8. PH/Asia database region, cross-border data processing, network cost and provider SLA.
9. Production-sized rehearsal using representative data, workload and failure injection.

**D49 status: RESEARCHED AND DOCUMENTED. Provider research only. No database was connected, branched, migrated, modified or restored. No staging write, production change, application code change, paid service activation or deployment occurred.**

### 10. Official references

- Supabase database migrations: https://supabase.com/docs/guides/deployment/database-migrations
- Supabase deployment and branching: https://supabase.com/docs/guides/deployment
- Supabase CLI: https://supabase.com/docs/reference/cli/introduction
- Prisma pricing: https://www.prisma.io/pricing
- Prisma Migrate: https://www.prisma.io/docs/orm/prisma-migrate
- Neon branching: https://neon.com/docs/introduction/branching
- Neon plans: https://neon.com/docs/introduction/plans
- Atlas pricing: https://atlasgo.io/pricing
- Atlas Community Edition: https://atlasgo.io/community-edition
- Atlas feature compatibility: https://atlasgo.io/features
- Flyway migrations: https://documentation.red-gate.com/flyway/flyway-concepts/migrations
- Flyway schema history: https://documentation.red-gate.com/flyway/flyway-concepts/migrations/flyway-schema-history-table
- Flyway undo migrations: https://documentation.red-gate.com/flyway/flyway-concepts/migrations/undo-migrations
- Liquibase Community FSL announcement: https://www.liquibase.com/blog/liquibase-community-for-the-future-fsl
- Liquibase rollback: https://docs.liquibase.com/community/user-guide-5-0/what-is-a-rollback
- PlanetScale Postgres: https://planetscale.com/postgres
- PlanetScale migration service: https://planetscale.com/migrate



## D50 — Database backup, point-in-time recovery, disaster recovery, cross-region replication and restoration providers

**Scope:** provider research only. This addendum compares managed database backup services, object-storage destinations and open-source backup tooling. It does not connect to any database, enable backup settings, copy data, create snapshots, change retention, perform a restore, write to staging or modify production.

### 1. Backup and recovery capabilities are different

- **Automated snapshots:** periodic database/storage snapshots. Recovery point is usually the last completed snapshot, not the exact time of an incident.
- **Continuous WAL/binlog archiving and PITR:** combines a base backup with transaction logs to restore to a selected point within the retention window.
- **Cross-region backup copy:** places recovery data in a different region; it is not necessarily a live replica and may require provisioning a new database during disaster recovery.
- **Cross-account / separate-provider copy:** protects against compromise or loss of the source account/provider, provided credentials and deletion permissions are isolated.
- **Synchronous/asynchronous database replication:** can provide a failover copy, but replication may also copy accidental deletion or corruption. It is not a historical backup.
- **Immutable/offline backup:** retention lock or separate credentials prevent an attacker from deleting or rewriting all recovery points.
- **Restore testing:** verifies that backups are decryptable, complete, compatible and can meet the recovery time objective. A successful backup job alone does not prove recoverability.

Define **RPO** (maximum acceptable data loss) and **RTO** (maximum acceptable service restoration time) before choosing a provider. A low RPO usually requires continuous log archiving or replication; a low RTO requires warm standby/automation and tested cutover, not just a backup file.

### 2. Managed database backup and PITR providers

**Amazon RDS automated backups and PITR**
- RDS automated backups support point-in-time restore within the configured retention period; DB instance retention can be set from 0 to 35 days. Default is commonly 7 days through Console and 1 day when created through API/CLI if not specified.
- RDS snapshots are incremental after the first snapshot. Automated backup storage and manual snapshots are subject to regional backup-storage billing/allowance rules; copied backups in another Region increase destination-region storage.
- Restoring to a point in time creates a new DB instance; it does not rewind the original in place. The application must be deliberately switched to the restored endpoint after verification.
- AWS Backup supports continuous backups/PITR for supported RDS and Aurora deployments, with documented exceptions such as RDS Multi-AZ DB clusters.
- AWS Backup has no minimum/setup charge; storage, cross-region transfer, restores and evaluations are metered. No permanent free full-production backup service is established here.
- Cross-region automated backup replication is engine/region dependent; verify exact source/destination pair rather than assuming all Asia-Pacific Regions support it.
- Sources: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html ; https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html ; https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html ; https://docs.aws.amazon.com/aws-backup/latest/devguide/point-in-time-recovery.html ; https://aws.amazon.com/backup/pricing/

**Google Cloud SQL backups and Backup and DR**
- Cloud SQL offers automated backups and transaction-log-based PITR for supported engines/configurations. Backup and DR enhanced backup vaults support cross-region backup storage; restore/PITR restrictions apply, including cross-region PITR restoring to a new instance in the source region in the documented flow.
- Cross-region backups add backup storage/management and inter-region transfer costs. Backup and DR is consumption billed; it is not a permanent free disaster-recovery service.
- Confirm database engine, source region, backup vault region, CMEK/key availability, retention, restore path and target capacity. A cross-region backup encrypted with a key unavailable during a regional outage may be unusable.
- Sources: https://cloud.google.com/sql/docs/postgres/backup-recovery/backup-options ; https://cloud.google.com/backup-disaster-recovery/pricing

**Supabase managed backups and PITR**
- Free projects do not receive automatic database backups; manual logical exports can be made with Supabase CLI/pg_dump. Free projects can pause after inactivity, so export scheduling and independent offsite storage must be planned.
- Pro, Team and Enterprise projects receive daily backups. Current published retention: Pro 7 days, Team 14 days, Enterprise up to 30 days.
- PITR is a paid add-on for eligible paid plans. Published pricing is $0.137/hour for 7-day retention (~$100/month), $0.274/hour for 14 days (~$200/month), and $0.55/hour for 28 days (~$400/month). It is billed by the hour and is not covered by the default spend cap.
- Supabase says deleting a project permanently removes associated data, including backups stored for that project. Therefore, keep independent exports if the requirement includes provider/account-loss recovery.
- Sources: https://supabase.com/docs/guides/platform/backups ; https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery ; https://supabase.com/kb/faqs/platform/free-plan-backups

**Neon instant restore and history**
- Neon instant restore can restore a branch to a point in its retained history, including to millisecond-level points within the history window. It creates a backup branch of the pre-restore state, but the selected branch's current data is overwritten and connections are temporarily interrupted.
- Current published history defaults: Free 6 hours, paid plans 1 day; Launch can configure up to 7 days and Scale up to 30 days. Longer history increases storage costs; Launch/Scale history storage is billed per GB-month.
- This is useful for fast logical recovery and preview branch workflows, but history is held within the Neon project. It is not an independent cross-provider/offline backup. Free plan's short history and no uptime SLA are not sufficient evidence for production DR.
- Sources: https://neon.com/docs/postgres/backup-restore/branch-restore ; https://neon.com/docs/introduction/branching ; https://neon.com/docs/introduction/plans

**PlanetScale backups**
- PlanetScale documents scheduled backups and restore for production and development branches. Base includes automated backups every 12 hours; manual backups incur charges.
- Backups are stored encrypted in the same cloud provider and region as the branch and cannot be exported directly to external object storage or copied across regions through the documented backup feature.
- This is useful for same-region operational recovery but does not by itself satisfy independent cross-region/provider DR.
- PlanetScale Postgres published entry pricing: single node from $5/month; HA from $15/month with one primary and two replicas across three availability zones. Storage, compute, topology, backups and network usage affect actual cost.
- Sources: https://planetscale.com/docs/vitess/backups ; https://planetscale.com/pricing

**Other managed database candidates**
- **Azure Database for PostgreSQL / Azure SQL:** automated backups and PITR with geo-redundant backup options depending on SKU/region. Retention, geo-restore and long-term retention features are plan/configuration dependent and billable.
- **MongoDB Atlas:** managed snapshots and continuous cloud backup/PITR are tier/cluster/region dependent; do not assume Free shared clusters have production-grade continuous backup or cross-region DR.
- **Aiven:** managed database backups and restore features vary by service/plan; storage, retention and region replication must be priced from the selected service.
- **CockroachDB Cloud:** managed backup/restore and changefeed capabilities vary by plan; backup retention and regional replication are not equivalent to a second independent provider.
- These are candidates only; exact free allowances, PH region support, retention and cross-region recovery were not sufficiently verified here to count them as free fallbacks.

### 3. Independent object-storage backup destinations

**Backblaze B2**
- Current published storage starts at $6.95/TB/month; free egress up to 3x average monthly stored data, then published additional egress rate applies. This is paid storage, not a permanent free backup vault.
- B2 supports S3-compatible storage and Object Lock, which prevents objects from being changed/deleted until the configured retention date. Object Lock must be configured deliberately; enabling it on a bucket cannot simply be undone.
- It can serve as an independent offsite destination for encrypted database dumps/WAL archives where the database backup tool supports B2/S3-compatible storage. It does not provide PostgreSQL PITR by itself.
- Sources: https://www.backblaze.com/cloud-storage/pricing ; https://www.backblaze.com/docs/cloud-storage-object-lock ; https://www.backblaze.com/docs/cloud-storage-about-backblaze-b2-cloud-storage

**Cloudflare R2**
- Standard storage includes a small free monthly allowance (10GB-month, 1M Class A operations, 10M Class B operations in the published offer); beyond free, storage and operation pricing apply. Egress is advertised without an egress fee, but reads/operations and backup software still incur costs.
- R2 is object storage, not a managed database backup/PITR product. A PostgreSQL-aware backup tool must generate a consistent base backup and WAL chain before uploading artifacts.
- Do not treat an R2 bucket in the same Cloudflare account as protection from account compromise. Use separate credentials, account controls, immutable/versioned retention where supported and a second destination.
- Source: https://developers.cloudflare.com/r2/pricing/

**Amazon S3**
- S3 provides durable object storage, versioning, lifecycle policies, replication and Object Lock options depending on bucket configuration.
- AWS Backup/RDS backup charges, S3 storage, requests, replication, retrieval and cross-region transfer are separate billing dimensions. S3 is a storage target, not a PostgreSQL-aware PITR engine by itself.
- S3 Object Lock and cross-account backup vault controls can improve ransomware resistance when configured with separate administrative permissions.
- Sources: https://aws.amazon.com/s3/pricing/ ; https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html

**Other candidate storage targets**
- Wasabi, Google Cloud Storage, Azure Blob Storage and other S3-compatible stores can host backup archives, but storage minimums, retention locks, API compatibility, egress, retrieval and cross-region charges vary. Verify the selected plan before using as a DR target.
- Free object-storage allowances are too small to infer that a production database backup is free. Backup size, WAL churn, number of versions, retention and restore egress dominate cost.

### 4. Open-source database backup and recovery tools

- **pgBackRest** — PostgreSQL backup/restore tool supporting full, differential and incremental backups, parallelism, multiple repositories, WAL archiving and PITR. Supports multiple repositories so a fast local/primary repository and an independent offsite repository can be used. Tool is open source; storage, compute and operations are not free. https://pgbackrest.org/
- **WAL-G** — encrypted/compressed PostgreSQL backup and WAL archiving to remote object storage, with restore/PITR workflows; supports multiple storage backends. It is a tool, not a hosted backup service. https://github.com/wal-g/wal-g
- **Barman** — PostgreSQL backup and recovery management, including WAL archiving and PITR; requires operated storage and database access. https://github.com/EnterpriseDB/barman
- **pg_dump / pg_restore** — PostgreSQL logical export/import, useful for portable offsite snapshots and selected object/table recovery, but not a substitute for continuous physical WAL-based PITR on large busy databases. https://www.postgresql.org/docs/current/app-pgdump.html
- **Percona XtraBackup** — open-source physical backup for supported MySQL-family configurations; engine/version/edition support must be verified. https://docs.percona.com/percona-xtrabackup/
- **restic** — encrypted deduplicated backup tool supporting multiple backends, snapshots, retention and restore verification; database consistency requires quiescing or database-native dump/WAL integration. https://restic.net/
- **Kopia** — encrypted, deduplicated snapshot backups to local/cloud object storage with retention policies; application/database consistency still needs a database-aware pre/post hook or native dump. https://kopia.io/
- **BorgBackup** — deduplicated encrypted backups, primarily file/system backup; remote repository and database-consistent export are operator responsibilities. https://www.borgbackup.org/
- OSS software license does not provide hosted HA, object storage, key escrow, support, backup monitoring or restore operations.

### 5. Replication and disaster-recovery alternatives

- **PostgreSQL streaming replication** — native physical replication to standby nodes; synchronous mode can reduce acknowledged-transaction loss but increases write latency and depends on network/standby availability. Asynchronous mode can lose recent acknowledged writes during failover. Replication is not a historical backup.
- **PostgreSQL logical replication** — selective table/database replication and migration; DDL, sequence state, large objects and schema compatibility require separate handling. Replicated deletes/corruption can propagate.
- **Cloud database read replicas** — managed replicas may improve read capacity and provide a promotion path, but region support, replication lag, failover semantics and costs vary. A read replica is not an immutable backup.
- **AWS RDS Multi-AZ / cross-region replicas and automated backup replication** — separate HA, read scaling and DR capabilities; each has distinct latency, failover and billing semantics.
- **Google Cloud SQL HA/read replicas and cross-region backup vaults** — regional HA, read replica and backup-vault capabilities must be designed separately.
- **Azure geo-redundant backups / replicas** — verify zone/region pair, failover method, RPO/RTO and SKU-specific availability.
- **Patroni + etcd/Consul, repmgr, pg_auto_failover** — PostgreSQL HA orchestration candidates for self-managed infrastructure; they require multiple nodes, consensus/coordination, fencing, monitoring and practiced failover.
- **Vitess, Citus and CockroachDB** — distributed database architectures with their own replication/recovery mechanisms; not a generic backup substitute. Operational model, supported features and backup export path differ.

### 6. Provider comparison and fallback qualification

| Provider/tool | Published free availability | Backup/DR role | Important gap |
|---|---|---|---|
| Supabase Free | $0; manual export only | Logical export via CLI/pg_dump | No automatic backups; no PITR |
| Supabase Pro | Paid, daily backup 7 days | Managed daily backups | PITR is separate paid add-on; deletion removes associated backups |
| Neon Free | 6-hour history window | Fast in-project PITR/branch restore | Not independent offsite backup; no Free SLA |
| AWS RDS | Paid database; backup storage allowance/charges depend on configuration | Automated snapshots/PITR | Cross-region, storage and restore costs |
| Google Cloud SQL | Paid database and backup service | Automated backups, PITR, cross-region vault | Backup management and inter-region transfer costs |
| PlanetScale Base | Paid | Automated backup every 12h | Same cloud provider/region; no direct external/cross-region copy |
| Backblaze B2 | Paid from published storage price | Independent object archive, Object Lock | Needs database-aware backup software |
| Cloudflare R2 | Limited free allowance then paid | Independent object archive | Not a database backup engine; account isolation still required |
| AWS S3 | Limited offer/usage-based | Object backup target, versioning/Object Lock | Storage/requests/replication/restore charges |
| pgBackRest / WAL-G / Barman | Open-source tools | PostgreSQL physical/WAL backup and PITR | Need storage, compute, monitoring and tested operations |
| restic / Kopia / Borg | Open-source tools | Encrypted file/object backup | Need database-consistent export and restore plan |

**Fallback qualification:** There are multiple independent object-storage vendors and open-source backup tools, but they are not equivalent to two managed database providers with proven cross-region PITR and failover. No pair of permanent-free managed database backup/DR providers is qualified for a 1M-user production workload. A sensible resilience evaluation must include (a) native provider backup/PITR and (b) independently credentialed offsite exports/WAL archives, with restore drills.

### 7. 1M-user scale, backup volume and recovery calculations

Registered users do not determine backup size. Required inputs:
- allocated and used database bytes, table/index bloat and growth rate;
- daily changed data and WAL/binlog generation;
- write throughput, peak write rate and retention days;
- snapshot frequency, incremental deduplication and compression ratio;
- object count, backup chunk size, API request costs and lifecycle transitions;
- cross-region transfer throughput, bandwidth cost and restore egress;
- backup encryption/key recovery and separate-account access;
- restore target compute, storage provisioning and index rebuild time;
- replication lag and traffic needed to catch up after promotion.

Illustrative calculations (decimal units, before compression and overhead):
- 500GB database full backup stored once at $6.95/TB-month B2 rate would be about $3.48/month storage; real cost rises with retained versions, WAL, API/transaction charges, region differences and additional copies.
- 1TB full backup uploaded across a 100Mbps effective link has an ideal transfer floor of about 22.2 hours; at 1Gbps about 2.2 hours. Protocol overhead, source reads, throttling and verification extend the time.
- A database generating 20GB WAL/day with 14-day retention needs approximately 280GB of WAL before compression, plus base backup(s) and safety margin.
- A 1M-user system with 100GB/day changed data and 30-day retained daily logical exports could create up to 3TB of uncompressed daily export artifacts if each is full; incremental physical backup/WAL design can reduce duplicate data but requires tested restore chains.

These are examples, not provider performance promises. Capacity must be tested using actual database size, WAL churn, network path and recovery target.

### 8. Security, retention and recovery controls

- Maintain at least one backup outside the primary database account/provider with separate credentials and administrative ownership.
- Use immutable retention/Object Lock where appropriate; protect retention configuration and keys from the same administrator who can delete the source database.
- Encrypt in transit and at rest; store encryption keys and recovery material separately with tested escrow and rotation.
- Apply least privilege: backup writer cannot delete retention-locked backups; restore operator is separate from routine application credentials.
- Set retention tiers: short-term PITR, daily snapshots, longer-term monthly/quarterly archives and legal retention only where required.
- Monitor backup freshness, WAL/archive gaps, failed jobs, repository capacity, object lock state, checksum errors and storage cost.
- Run scheduled restore drills to an isolated environment; verify row counts, constraints, application login, critical workflows and data integrity.
- Define RPO/RTO per service tier and document restore runbooks, DNS/connection switch, secrets, encryption keys, queue replay and user communication.
- Test ransomware/account-compromise scenarios: attacker with production credentials must not be able to erase every backup.
- Test region outage and provider outage separately. A cross-region backup does not prove a secondary region can accept production traffic.
- Treat personal data in backup archives as retained personal data; define deletion/retention handling, access audit, residency and cross-border processing.

### 9. Philippines and region considerations

- Confirm the exact database and backup region. A Philippine CDN edge or Manila network PoP is not proof of Philippine database residency.
- Verify that the selected service supports the chosen Asia-Pacific source/destination region pair, including cross-region backup replication and restore.
- For cross-region DR, measure actual backup throughput from the source region and the secondary region's ability to provision the required database size.
- Consider data-transfer charges, encryption key region dependencies and network availability during a regional outage.
- Backups and preview/restoration copies still contain personal data; apply the Philippine Data Privacy Act obligations and vendor data-processing terms.
- No claim is made that the providers listed offer a Philippine database region or a zero-cost PH-region disaster-recovery target.

### 10. Qualification checklist and research gaps

Before any future selection or configuration, verify:
1. Native backup type: logical, physical, snapshot, incremental, full and WAL/binlog coverage.
2. PITR granularity, retention period, archive gap detection and restore-to-new-instance behavior.
3. Cross-region/cross-account support for the exact selected regions and engine versions.
4. Independent provider/account copy and immutable retention, including who can delete or shorten retention.
5. Backup and restore costs: storage, API operations, WAL, transfer, retrieval, compute, support and key management.
6. Encryption algorithm, customer-managed keys, key-region failure mode, rotation and recovery escrow.
7. RPO/RTO under real load, restore throughput, index rebuild, DNS switch and queue/event replay.
8. Provider outage, region outage, account compromise, ransomware and accidental logical deletion scenarios.
9. Restore test evidence, checksums, consistency validation and documented ownership.
10. PH data-processing/residency implications and contractual retention/deletion obligations.

**D50 status: RESEARCHED AND DOCUMENTED. Provider research only. No database connected, backup enabled, export/snapshot created, retention changed, data copied, restore executed, staging write, production change, paid service activation or deployment occurred.**

### 11. Official references

- AWS RDS automated backups: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html
- AWS RDS backup retention: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html
- AWS RDS point-in-time restore: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html
- AWS Backup PITR: https://docs.aws.amazon.com/aws-backup/latest/devguide/point-in-time-recovery.html
- AWS Backup pricing: https://aws.amazon.com/backup/pricing/
- Google Cloud SQL backup options: https://cloud.google.com/sql/docs/postgres/backup-recovery/backup-options
- Google Cloud Backup and DR pricing: https://cloud.google.com/backup-disaster-recovery/pricing
- Supabase backups: https://supabase.com/docs/guides/platform/backups
- Supabase PITR pricing: https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery
- Supabase Free backups FAQ: https://supabase.com/kb/faqs/platform/free-plan-backups
- Neon instant restore: https://neon.com/docs/postgres/backup-restore/branch-restore
- Neon branching/history: https://neon.com/docs/introduction/branching
- Neon plans/history pricing: https://neon.com/docs/introduction/plans
- PlanetScale backups: https://planetscale.com/docs/vitess/backups
- PlanetScale pricing: https://planetscale.com/pricing
- Backblaze B2 pricing: https://www.backblaze.com/cloud-storage/pricing
- Backblaze B2 Object Lock: https://www.backblaze.com/docs/cloud-storage-object-lock
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Amazon S3 pricing: https://aws.amazon.com/s3/pricing/
- Amazon S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
- pgBackRest: https://pgbackrest.org/
- WAL-G PostgreSQL: https://github.com/wal-g/wal-g/blob/master/docs/PostgreSQL.md
- Barman: https://github.com/EnterpriseDB/barman
- PostgreSQL pg_dump: https://www.postgresql.org/docs/current/app-pgdump.html
- Percona XtraBackup: https://docs.percona.com/percona-xtrabackup/
- restic: https://restic.net/
- Kopia: https://kopia.io/
- BorgBackup: https://www.borgbackup.org/


## D51 — DNS, domain registration, and authoritative DNS hosting providers

**Scope:** provider research only. This addendum compares DNS hosting, authoritative DNS, and domain-registration providers relevant to CheckmaîtréX. It does not change DNS records, register domains, change nameservers, modify application code, create accounts, or modify production infrastructure.

### 1. What this category covers
- Authoritative DNS hosting for the CheckmaîtréX domain (apex and subdomains).
- DNS record management (A, AAAA, CNAME, TXT, MX, SPF, DKIM, DMARC, CAA).
- Domain registration and renewal for the registered domain name.
- Secondary DNS / backup DNS for resolver redundancy.
- DNSSEC support where offered.

DNS is a control-plane dependency: if DNS is unavailable or misconfigured, the application, email, and identity provider endpoints are unreachable even if every backend service is healthy.

### 2. Providers discovered
- Cloudflare DNS (authoritative DNS on the Free plan).
- Amazon Route 53 (authoritative DNS, per-zone and per-query fees).
- Google Cloud DNS (per-zone and per-query fees).
- Azure DNS (per-zone and per-query fees).
- BunnyDNS (Free plan documented; per-query fees beyond allowance).
- DNSimple (paid DNS and domain registration).
- Namecheap (domain registration + DNS, paid).
- GoDaddy (domain registration + DNS, paid).
- Google Domains (registration; note domain registration business transition).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified DNS provider must offer a permanent free authoritative-DNS tier, permit commercial use, not require a card merely to host DNS, and publish query/zone limits.

- Cloudflare DNS: Free plan hosts DNS with unlimited queries (documented); no card required for DNS-only use; commercial use permitted. **Qualified.**
- BunnyDNS: Free tier documented with a monthly query allowance; no-card signup advertised; commercial use permitted subject to terms. **Qualified (conditional on current free allowance).**
- Route 53 / Google Cloud DNS / Azure DNS: charge per hosted zone and per million queries; no permanent free tier at production scale. **Not free-tier qualified** (paid usage).
- Namecheap / GoDaddy: domain registration and DNS are paid services; registration fees are recurring. **Not free-tier qualified** for ongoing DNS service.
- Google Domains: registration service transitioned; not counted as a current free DNS provider.

Qualified independent providers (n = 2): Cloudflare DNS, BunnyDNS.

### 4. Primary + two backups (Phase 4)
- **Primary:** Cloudflare DNS (unlimited queries on Free, no card, commercial use permitted, DNSSEC supported, already aligned with the Cloudflare-centered backend direction).
- **Backup 1:** BunnyDNS (free query allowance; independent provider).
- **Backup 2:** None qualified under the strict permanent-free/no-card rule. A second qualified independent free DNS provider is not available in this research batch.

### 5. 1M-user capacity (Phase 5)
DNS query volume at 1M users is dominated by initial page loads, API calls, email/SPF/DKIM/DMARC lookups, and identity-provider callbacks. Cloudflare's Free DNS has no published query cap, so query volume alone does not exhaust the free tier. However, a 1M-user application also needs reliable DNS failover, health-check-based traffic steering (often a paid feature), and DDoS absorption at the edge — capabilities that exceed the free tier on most providers. DNS itself is not the 1M-user bottleneck; application capacity is.

### 6. Fallback and portability (Phase 6)
DNS is portable by changing the domain's authoritative nameserver records at the registrar. This is a registrar-level operation, not an application-code change. A secondary DNS provider can serve the same zone via AXFR/secondary DNS or by repointing nameservers, with TTL planning to bound cutover time. DNSSEC keys must be re-established at the new provider.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**REDUNDANCY GAP — D51.** Only two qualified independent permanent-free DNS providers exist (Cloudflare DNS, BunnyDNS). The requirement is one primary plus at least two fallbacks. No third qualified independent free authoritative-DNS provider was identified. The registrar's basic DNS (where the domain is registered) is a possible degraded operating mode but is typically paid or registrar-tied and is not counted as a qualified independent fallback. Mark DNS as **NOT QUALIFIED for two free production fallbacks** until a third eligible provider is verified or the owner accepts a degraded secondary-DNS mode.

**D51 status: RESEARCHED AND DOCUMENTED. Provider research only. No DNS records changed, no domain registered, no nameserver modified, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Cloudflare DNS plans: https://www.cloudflare.com/dns/
- Cloudflare DNS security/DNSSEC: https://developers.cloudflare.com/dns/
- BunnyDNS pricing: https://bunny.net/dns/
- Route 53 pricing: https://aws.amazon.com/route53/pricing/
- Google Cloud DNS pricing: https://cloud.google.com/dns/pricing
- Azure DNS pricing: https://azure.microsoft.com/en-us/pricing/details/dns/
- DNSSEC: https://www.icann.org/dnssec


## D52 — SSL/TLS certificate management and public certificate authority providers

**Scope:** provider research only. This addendum compares public certificate authorities and certificate-management options for serving CheckmaîtréX over HTTPS. It does not request, install, or configure certificates, modify application code, create accounts, or modify production infrastructure.

### 1. What this category covers
- Public TLS/SSL certificates (DV, OV, EV) for the application domain.
- Automated certificate issuance and renewal (ACME protocol).
- Certificate lifecycle: issuance, renewal, revocation, and expiry monitoring.
- Wildcard and multi-domain (SAN) certificates.
- Certificate transparency logging and CAA record support.

HTTPS is a baseline requirement; certificate expiration or CA outage makes the application inaccessible and breaks email/identity provider callbacks that require verified TLS endpoints.

### 2. Providers discovered
- Let's Encrypt (public CA, free DV certificates via ACME).
- ZeroSSL (free and paid DV certificates; ACME and web issuance).
- Cloudflare Universal SSL (free SSL for Cloudflare-proxied domains; managed by Cloudflare).
- DigiCert (paid OV/EV certificates).
- Sectigo (paid DV/OV/EV certificates).
- Google Trust Services (public CA; issues via partners and for Google services).
- Apple / Mozilla trust store policy (governs which CA roots are trusted).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified certificate provider must offer permanently free DV certificates suitable for production commercial use, with automated renewal (ACME) and no payment card required for the free tier.

- Let's Encrypt: free DV certificates, no card, automated issuance/renewal via ACME, commercial use permitted, rate limits (e.g., 50 certificates per registered domain per week, duplicate certificate limits). **Qualified.**
- ZeroSSL: free DV certificates available; some plans/validation methods require an account and may have issuance limits; card not required for the basic free tier. **Qualified (conditional on current free issuance limits).**
- Cloudflare Universal SSL: free SSL for domains proxied through Cloudflare; certificates are provisioned and managed by Cloudflare, not exportable to a non-Cloudflare origin in all modes. Tied to the Cloudflare control plane — counts as part of the Cloudflare DNS/hosting failure domain rather than an independent CA fallback. **Qualified but not independent of Cloudflare.**
- DigiCert / Sectigo: paid OV/EV; no permanent free production DV tier counted here. **Not free-tier qualified.**

Qualified independent providers (n = 2): Let's Encrypt, ZeroSSL.

### 4. Primary + two backups (Phase 4)
- **Primary:** Let's Encrypt (free DV, ACME automation, widely supported, no card, commercial use permitted).
- **Backup 1:** ZeroSSL (free DV alternative; independent CA).
- **Backup 2:** None qualified under the strict independent-free rule. Cloudflare Universal SSL is free but bound to the Cloudflare control plane (same failure domain as D51 primary/DNS and likely the edge host), so it is not an independent backup.

### 5. 1M-user capacity (Phase 5)
Certificate issuance volume is not the constraint at 1M users — one certificate covers the domain regardless of user count. The constraint is automated renewal and ACME rate limits during initial rollout or certificate rekeying, plus the need for reliable DNS-01 or HTTP-01 challenge validation. Let's Encrypt rate limits are per-domain and must be respected during rollout; a 1M-user application should stage certificate issuance and maintain overlap between old and new certificates.

### 6. Fallback and portability (Phase 6)
TLS certificates are portable across any provider that can terminate HTTPS (Cloudflare, Netlify, Vercel, AWS ALB, a self-managed server). ACME accounts and certificate private keys can be exported from Let's Encrypt and ZeroSSL. Moving CAs requires reissuing the certificate and installing it on the new endpoint; DNS-01 challenges depend on the DNS provider (D51), so DNS portability and certificate portability are linked.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**REDUNDANCY GAP — D52.** Only two qualified independent permanent-free DV certificate providers exist (Let's Encrypt, ZeroSSL). The requirement is one primary plus at least two fallbacks. Cloudflare Universal SSL is free but not independent of Cloudflare. Mark TLS certificates as **NOT QUALIFIED for two independent free fallbacks** until a third eligible independent CA is verified or the owner accepts Cloudflare Universal SSL as a control-plane-coupled fallback.

**D52 status: RESEARCHED AND DOCUMENTED. Provider research only. No certificate requested or installed, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Let's Encrypt: https://letsencrypt.org/
- Let's Encrypt rate limits: https://letsencrypt.org/docs/rate-limits/
- ZeroSSL: https://zerossl.com/
- Cloudflare Universal SSL: https://developers.cloudflare.com/ssl/
- ACME protocol: https://datatracker.ietf.org/doc/html/rfc8555


## D53 — Payments, billing, invoicing and tax compliance providers

**Scope:** provider research only. This addendum compares payment-gateway, billing, invoicing, and tax-compliance providers relevant if CheckmaîtréX introduces paid plans, tournament entry fees, or premium features. It does not integrate any payment provider, create merchant accounts, store card data, modify application code, or change production infrastructure.

### 1. What this category covers
- Online payment acceptance (cards, digital wallets, bank transfers).
- Local payment methods relevant to the Philippines (GCash, Maya, QR Ph, over-the-counter).
- Recurring billing/subscriptions and invoicing.
- Sales tax / VAT computation and remittance support.
- Payouts to merchants and refund handling.
- PCI DSS scope reduction (hosted payment fields / payment elements).

Payments are a regulated, money-movement dependency; free-tier availability does not remove compliance, KYC, or chargeback obligations.

### 2. Providers discovered
- Stripe (global; cards, wallets, subscriptions, invoicing; Philippines support limited).
- PayPal (global; cards, PayPal wallet, subscriptions).
- PayMongo (Philippines-focused; GCash, Maya, GrabPay, card, over-the-counter; no monthly fees advertised).
- Xendit (Southeast Asia; cards, e-wallets, bank transfers, payouts).
- Maya (Philippines; wallet, QR, card; business payments).
- Adyen (global enterprise; cards, local methods).
- Braintree (PayPal service; cards, wallets).
- Square (primarily US/limited regions).
- Tax computation: Avalara, TaxJar (paid tax compliance).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
Payment providers do not offer a "free tier" in the hosting sense; they charge per-transaction fees (percentage + fixed). Qualification here means: published transparent per-transaction pricing, no mandatory monthly fee to start, supports the intended region/payment methods, permits commercial use, and provides a documented integration path. No payment provider is "$0" — transaction volume directly drives cost.

- PayMongo: no monthly fees advertised; per-transaction pricing; supports GCash, Maya, cards, over-the-counter; Philippines-focused. **Qualified candidate (Philippines).**
- Xendit: per-transaction pricing; supports cards, e-wallets, bank transfers, payouts across Southeast Asia including the Philippines. **Qualified candidate.**
- Stripe: per-transaction pricing (2.9% + $0.30 style for US cards; international cards higher); Philippines support limited (payout settlement constraints). **Qualified candidate (global; verify Philippines payout eligibility).**
- PayPal: per-transaction pricing; widely accepted; Philippines personal/business accounts exist with local withdrawal constraints. **Qualified candidate.**
- Stripe Tax / Avalara / TaxJar: tax compliance is paid (not a free-tier provider). **Not free-tier qualified.**

Qualified independent providers (n = 4): PayMongo, Xendit, Stripe, PayPal.

### 4. Primary + two backups (Phase 4)
- **Primary:** PayMongo (Philippines-focused, no monthly fees, supports GCash/Maya/cards/over-the-counter, aligned with the Philippine context noted elsewhere in this registry).
- **Backup 1:** Xendit (Southeast Asia coverage, cards/e-wallets/bank transfers/payouts, independent of PayMongo).
- **Backup 2:** Stripe (global card acceptance, subscriptions/invoicing; verify Philippines payout eligibility before production use).

### 5. 1M-user capacity (Phase 5)
Payment capacity is not limited by user count but by transaction volume, checkout concurrency, fraud/3D Secure latency, payout settlement timing, and per-transaction fees. At 1M users, even a small conversion rate (e.g., 1% paying) yields 10,000 paying customers; transaction fees become a significant operating cost and must be modeled. No payment provider is free at scale — pricing is per-transaction regardless of user tier. Capacity planning must use projected payment volume, not registered-user count.

### 6. Fallback and portability (Phase 6)
Payment providers are NOT directly portable: card data is tokenized by the provider (PCI scope reduction), customer IDs and payment-method IDs are provider-specific, recurring subscriptions live on the provider, and payout settlement accounts are provider-bound. Migration requires re-collecting payment instruments (new checkout flow) or a supported data port/token migration where offered. There is no true "hot failover" between payment providers without user re-authentication of payment methods. Design a provider-neutral checkout abstraction, keep one active provider, and treat the second provider as a planned migration target, not an automatic failover.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**No gap — D53.** Four qualified independent providers exist (PayMongo, Xendit, Stripe, PayPal), exceeding the one-primary-plus-two-backups requirement. However, note the structural limitation: payments cannot fail over automatically between providers, so the "two backups" are migration/alternative targets rather than live standby failovers. Mark payments as **QUALIFIED for provider choice but NOT capable of automatic free failover**.

**D53 status: RESEARCHED AND DOCUMENTED. Provider research only. No payment provider integrated, no merchant account created, no card data stored, no application code changed, no production resource modified.**

### 8. Official references
- PayMongo pricing: https://paymongo.com/pricing
- Xendit pricing: https://xendit.co/pricing/
- Stripe pricing: https://stripe.com/pricing
- PayPal fees: https://www.paypal.com/ph/webapps/mpp/fees
- Stripe Atlas Philippines / payouts: https://stripe.com/docs/payouts


## D54 — Identity verification, KYC and document-authentication providers

**Scope:** provider research only. This addendum compares identity-verification (IDV), know-your-customer (KYC), and document-authentication providers relevant if CheckmaîtréX needs to verify player identity, age, or documents (for example prize payouts, tournament eligibility, or account recovery). It does not integrate any IDV provider, collect or store identity documents, create accounts, modify application code, or change production infrastructure.

### 1. What this category covers
- Government ID document capture and authenticity verification.
- Biometric / selfie liveness and face-match.
- Address and document verification (utility bills, bank statements).
- Age verification and age gating.
- Watchlist / sanctions / PEP screening.
- Knowledge-based verification and database cross-checks.

IDV is a regulated, high-sensitivity dependency involving personal data; free-tier availability does not remove privacy, retention, or legal obligations.

### 2. Providers discovered
- Jumio (IDV, KYC, AML; paid verification).
- Onfido (identity verification; paid).
- Veriff (identity verification; paid).
- Persona (identity verification platform; usage-based pricing).
- Socure (identity fraud and verification; paid/enterprise).
- IDnow (identity verification; paid).
- Alloy (identity risk and decisioning; paid).
- Au10tix (identity verification; paid).
- ID.me (digital identity; paid/government-focused).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
IDV providers charge per verification (document scan, biometric match, database check). There is no permanent-free, no-card IDV provider suitable for production identity verification in this research batch. Free trials or developer sandboxes exist but are explicitly not permanent free tiers.

- Jumio, Onfido, Veriff, Persona, Socure, IDnow, Alloy, Au10tix, ID.me: paid per verification or per check; no permanent-free production tier identified. **Not free-tier qualified.**

Qualified independent providers (n = 0): none under the strict permanent-free/no-card rule.

### 4. Primary + two backups (Phase 4)
No qualified permanent-free provider exists, so no primary and no two backups can be named under this registry's policy.

- **Primary:** none qualified.
- **Backup 1:** none qualified.
- **Backup 2:** none qualified.

If identity verification becomes a product requirement, the owner must approve a paid provider and a budget; this registry does not select one.

### 5. 1M-user capacity (Phase 5)
IDV cost scales directly with the number of verifications, not registered users. At 1M users, even a small verified-population fraction (e.g., 5% = 50,000 verifications) at typical per-verification pricing represents a material operating cost. Burst verification at signup and age-gating checks multiply this. No free tier removes this cost. Capacity must be modeled on expected verification volume and paid pricing.

### 6. Fallback and portability (Phase 6)
IDV results are not portable between providers: each provider performs its own document capture, biometric match, and risk scoring, and returns provider-specific verdicts and references. There is no standardized cross-provider identity verdict. A fallback is manual document review by trained staff (a degraded, human-operated C3 mode), or delaying identity-dependent features until a paid provider is integrated. Verified identity claims should be mapped to application-owned user IDs, not stored as the sole identity.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**REDUNDANCY GAP — D54.** Zero qualified independent permanent-free IDV/KYC providers exist. The requirement (one primary plus two fallbacks) cannot be satisfied within the no-cost, no-card policy. Identity verification is marked **NOT RELEASE READY under the free-only policy** and remains a paid-provider decision requiring explicit owner approval and budget. Do not use free trials or sandboxes as production fallbacks.

**D54 status: RESEARCHED AND DOCUMENTED. Provider research only. No IDV provider integrated, no identity documents collected or stored, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Jumio: https://www.jumio.com/
- Onfido: https://onfido.com/
- Veriff: https://www.veriff.com/
- Persona: https://withpersona.com/
- Socure: https://socure.com/


## D55 — Feature flags and remote configuration providers

**Scope:** provider research only. This addendum compares feature-flag and remote-configuration providers for safely rolling out and toggling CheckmaîtréX features. It does not integrate any provider, create accounts, modify application code, or change production infrastructure.

### 1. What this category covers
- Feature flags / toggles for new features (bots, tournaments, premium, analytics).
- Remote configuration (feature payloads, experiment parameters).
- Percentage rollouts and targeting (by user, region, device, plan).
- A/B experiment assignment (overlaps with D56).
- Kill switches to disable a feature without redeploying.

Feature flags are an operational control; a flag-service outage must not prevent the application from serving users, so flags must fail safe (default off or default on as appropriate).

### 2. Providers discovered
- LaunchDarkly (feature management; free tier for small teams).
- Flagsmith (feature flags; free cloud tier and open-source self-hosted).
- Unleash (open-source feature-management server; self-hosted).
- ConfigCat (feature flags; free tier).
- PostHog (feature flags included in its free tier).
- GrowthBook (feature flagging and experimentation; open source + cloud).
- Togglz (Java feature toggles; less relevant to TypeScript stack).
- Split (feature flags; free tier).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified provider must offer a permanent free tier suitable for a small-to-medium application, no card required for the free tier, commercial use permitted, and an SDK compatible with the TypeScript/React stack.

- LaunchDarkly: free tier for up to 5 client IDs and limited monthly active users; commercial use permitted; card not required for the free tier. **Qualified.**
- Flagsmith: free cloud tier (limited seats/metrics) and open-source self-hosted; commercial use permitted. **Qualified.**
- Unleash: open source (free software; self-hosted compute not free). **Qualified as self-hosted option (F1 label: software free, compute not).**
- ConfigCat: free tier (limited flags/environments); no card required. **Qualified.**
- PostHog: feature flags included in its free tier; commercial use permitted. **Qualified.**
- GrowthBook: open source + free cloud tier; commercial use permitted. **Qualified.**
- Split: free tier (limited); commercial use permitted. **Qualified.**
- Togglz: Java-oriented; not a natural fit for the TypeScript stack. **Not selected for this stack.**

Qualified independent providers (n = 6): LaunchDarkly, Flagsmith, Unleash, ConfigCat, PostHog, GrowthBook (Split also qualified).

### 4. Primary + two backups (Phase 4)
- **Primary:** Flagsmith (free cloud tier plus open-source self-hosted option, giving portability).
- **Backup 1:** ConfigCat (free tier, simple SDK, independent of Flagsmith).
- **Backup 2:** LaunchDarkly (free tier; established feature-management provider).

### 5. 1M-user capacity (Phase 5)
Flag evaluation is lightweight if done client-side or cached at the edge; server-side per-request flag API calls scale with traffic. At 1M users, a free tier that counts monthly active users or flag evaluations may be exhausted. The architecture should evaluate flags at build/CDN time or cache them client-side to avoid per-request provider calls. Free tiers are suitable for a modest flag count; high-frequency reconfiguration at 1M scale requires paid tiers or self-hosting.

### 6. Fallback and portability (Phase 6)
Flag logic is portable through a provider-neutral feature interface in the application (e.g., `isFeatureEnabled(featureId)`). Flag definitions can be exported from most providers and re-imported elsewhere. A provider outage must degrade to safe defaults (features off or on as designed) rather than break the app. Client-side flag embedding (baked into the build) is a zero-dependency degraded mode.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**No gap — D55.** Six qualified independent providers exist (LaunchDarkly, Flagsmith, Unleash, ConfigCat, PostHog, GrowthBook), well above the one-primary-plus-two-backups requirement.

**D55 status: RESEARCHED AND DOCUMENTED. Provider research only. No feature-flag provider integrated, no account created, no application code changed, no production resource modified.**

### 8. Official references
- LaunchDarkly: https://launchdarkly.com/
- Flagsmith: https://flagsmith.com/
- Unleash: https://www.getunleash.io/
- ConfigCat: https://configcat.com/
- PostHog: https://posthog.com/
- GrowthBook: https://www.growthbook.io/
- Split: https://www.split.io/


## D56 — A/B testing and experimentation providers

**Scope:** provider research only. This addendum compares A/B testing and experimentation providers for measuring feature impact in CheckmaîtréX. It does not integrate any provider, run experiments on users, create accounts, modify application code, or change production infrastructure.

### 1. What this category covers
- A/B / split tests (control vs. treatment).
- Experiment assignment and bucketing.
- Metric definition (conversion, retention, engagement).
- Statistical significance and result dashboards.
- Feature-experiment overlap with D55.

Experimentation affects user experience; experiments must be opt-out safe, respect privacy, and not expose users to harmful variants (for example, changes to payments, account security, or game fairness).

### 2. Providers discovered
- Statsig (feature gates and experiments; free tier).
- PostHog (experiments included in its free tier).
- Split (feature flags and experimentation; free tier).
- GrowthBook (feature flagging and experimentation; open source + cloud).
- Optimizely (experimentation platform; paid/enterprise-focused).
- VWO (A/B testing; paid with trial).
- Google Optimize (sunset; discontinued).
- Eppo (experimentation; paid).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified provider must offer a permanent free tier for experimentation, no card required for the free tier, commercial use permitted, and metric/event volume suitable for the application.

- Statsig: free tier (generous feature gates and experiments allowance); commercial use permitted. **Qualified.**
- PostHog: experiments included in its free tier (1M events/month analytics allowance covers experiment events). **Qualified.**
- Split: free tier (limited); commercial use permitted. **Qualified.**
- GrowthBook: open source + free cloud tier; commercial use permitted. **Qualified.**
- Optimizely: paid/enterprise; no permanent free production tier identified. **Not free-tier qualified.**
- VWO: paid with trial; not a permanent free tier. **Not free-tier qualified.**
- Google Optimize: **sunset/discontinued** (end of 2023); exclude from new architecture.
- Eppo: paid. **Not free-tier qualified.**

Qualified independent providers (n = 4): Statsig, PostHog, Split, GrowthBook.

### 4. Primary + two backups (Phase 4)
- **Primary:** Statsig (free tier with feature gates and experiments; modern SDK).
- **Backup 1:** PostHog (experiments included in its free tier; also the D4 analytics candidate).
- **Backup 2:** GrowthBook (open source + free cloud; experimentation and flagging).

### 5. 1M-user capacity (Phase 5)
Experimentation needs sufficient sample sizes per variant to reach statistical significance. At 1M users this is achievable for common flows, but free tiers typically cap monthly events, metrics, or concurrent experiments. Experiment event volume (impressions, conversions) must be modeled against free-tier event caps; rare flows may never reach significance on a free tier. Use guardrails (metrics guards, auto-stop on negative impact) and limit concurrent experiments.

### 6. Fallback and portability (Phase 6)
Experiment assignment logic is portable through a provider-neutral assignment interface (e.g., `getVariant(experimentId, userId)` using deterministic hashing). Experiment designs, metric definitions, and results can be exported and re-run on another provider or computed in-house from event logs. A provider outage degrades to serving the control experience to all users (safe default). Never let an experiment provider control security, payments, or game-rules behavior.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**No gap — D56.** Four qualified independent providers exist (Statsig, PostHog, Split, GrowthBook). Note Google Optimize is sunset and must not be referenced as an available option.

**D56 status: RESEARCHED AND DOCUMENTED. Provider research only. No experimentation provider integrated, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Statsig: https://www.statsig.com/
- PostHog: https://posthog.com/
- Split: https://www.split.io/
- GrowthBook: https://www.growthbook.io/
- Google Optimize sunset: https://support.google.com/optimize/answer/13143198


## D57 — Customer support, helpdesk and live-chat providers

**Scope:** provider research only. This addendum compares customer-support, helpdesk, and live-chat providers relevant if CheckmaîtréX offers user support (bug reports, account recovery, tournament disputes). It does not integrate any provider, create accounts, modify application code, or change production infrastructure.

### 1. What this category covers
- Ticket / helpdesk management.
- Live chat and messaging widget.
- Help center / knowledge base.
- Email-to-ticket and form-to-ticket conversion.
- SLAs, priorities, and agent assignment.

Support is a non-critical operational dependency; it must never be the only channel for account recovery or security events.

### 2. Providers discovered
- Zendesk (helpdesk; paid/trial).
- Freshdesk (helpdesk; free tier).
- Intercom (customer messaging; paid/trial).
- Help Scout (helpdesk; free trial, not permanent free).
- Crisp (live chat; free tier).
- Tidio (live chat and chatbots; free tier).
- Zoho Desk (helpdesk; free tier).
- HubSpot Service Hub (customer service; free tier as part of HubSpot free CRM).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified provider must offer a permanent free tier usable for a small support operation, no card required for the free tier, commercial use permitted, and published agent/contact limits.

- Freshdesk: free tier (limited agents, ticketing, knowledge base); commercial use permitted. **Qualified.**
- Zoho Desk: free tier (limited agents); commercial use permitted. **Qualified.**
- Crisp: free tier (limited contacts/operators, live chat); commercial use permitted. **Qualified.**
- Tidio: free tier (limited visitors/operators, chatbots); commercial use permitted. **Qualified.**
- HubSpot Service Hub: free tier as part of HubSpot free CRM; commercial use permitted. **Qualified.**
- Intercom: paid/trial; no permanent free production tier identified. **Not free-tier qualified.**
- Zendesk: paid/trial; no permanent free production tier identified. **Not free-tier qualified.**
- Help Scout: free trial (not permanent). **Not free-tier qualified.**

Qualified independent providers (n = 5): Freshdesk, Zoho Desk, Crisp, Tidio, HubSpot Service Hub.

### 4. Primary + two backups (Phase 4)
- **Primary:** Freshdesk (free ticketing + knowledge base, independent provider).
- **Backup 1:** Crisp (free live chat; different channel emphasis from Freshdesk).
- **Backup 2:** Tidio (free chat + chatbots; independent of Freshdesk/Crisp).

### 5. 1M-user capacity (Phase 5)
Support load is driven by ticket/contact volume, not registered-user count. At 1M users, even 0.1% contacting support monthly = 1,000 tickets/month. Free tiers limit agents, contacts, and stored contacts, so a 1M-user support operation will exceed free tiers quickly and require paid plans or self-service deflection (help center, in-app FAQ, automated triage).

### 6. Fallback and portability (Phase 6)
Support data is partially portable: ticket exports and knowledge-base articles can be migrated, but agent assignments, conversation history, and live-chat state are provider-bound. A degraded fallback is email-to-a-support-mailbox plus a self-hosted/static help center (application-owned FAQ). Live chat is best-effort and not a security-critical channel; account recovery must not depend solely on live chat.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**No gap — D57.** Five qualified independent providers exist (Freshdesk, Zoho Desk, Crisp, Tidio, HubSpot Service Hub), above the one-primary-plus-two-backups requirement.

**D57 status: RESEARCHED AND DOCUMENTED. Provider research only. No support provider integrated, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Freshdesk: https://www.freshworks.com/freshdesk/
- Crisp: https://crisp.chat/
- Tidio: https://www.tidio.com/
- Zoho Desk: https://www.zoho.com/desk/
- HubSpot Service Hub: https://www.hubspot.com/service


## D58 — Email marketing, newsletters and campaign providers

**Scope:** provider research only. This addendum compares email-marketing / newsletter / campaign providers, distinct from the transactional-email providers in D44/D45. It does not integrate any provider, send marketing email, create accounts, modify application code, or change production infrastructure.

### 1. What this category covers
- Newsletter and campaign email broadcasts.
- Subscriber list management and segmentation.
- Email templates and automation (drip campaigns).
- Unsubscribe / suppression handling and deliverability.
- Marketing analytics (opens, clicks).

Marketing email must be strictly opt-in, include unsubscribe, and be kept separate from transactional and security-critical email (verification, password reset).

### 2. Providers discovered
- Mailchimp (email marketing; free tier).
- MailerLite (email marketing; free tier).
- Brevo / Sendinblue (email marketing + transactional; free tier 300 emails/day).
- Klaviyo (email/SMS marketing; free tier).
- Mailjet (email marketing; free tier).
- Moosend (email marketing; free tier/trial).
- ConvertKit (email marketing for creators; free tier).
- Sendy (self-hosted newsletter; paid license).

### 3. Qualification (permanent-free / no-card / commercial use / quota)
A qualified provider must offer a permanent free tier for low-volume marketing email, no card required for the free tier, commercial use permitted, and published subscriber/send limits.

- Mailchimp: free tier (limited contacts and monthly sends); commercial use permitted; no card required. **Qualified.**
- MailerLite: free tier (limited subscribers and monthly emails); commercial use permitted. **Qualified.**
- Klaviyo: free tier (limited contacts and monthly email/SMS); commercial use permitted. **Qualified.**
- Mailjet: free tier (limited emails/month); commercial use permitted. **Qualified.**
- Brevo: free tier 300 emails/day (already catalogued in D44/D45); can serve low-volume marketing but overlaps transactional. **Qualified (see D44/D45).**
- Moosend: free tier/trial; permanent-free status must be rechecked. **Conditional.**
- ConvertKit: free tier (limited subscribers); commercial use permitted. **Qualified.**
- Sendy: paid self-hosted license; not a free hosted tier. **Not free-tier qualified.**

Qualified independent providers (n = 5): Mailchimp, MailerLite, Klaviyo, Mailjet, ConvertKit (Brevo also qualified but shared with transactional).

### 4. Primary + two backups (Phase 4)
- **Primary:** MailerLite (free tier, straightforward newsletter/subscriber management).
- **Backup 1:** Mailchimp (free tier; established marketing platform).
- **Backup 2:** Mailjet (free tier; transactional and marketing overlap).

### 5. 1M-user capacity (Phase 5)
Marketing-email volume at 1M users is driven by campaign frequency and subscriber count, not user count alone. A monthly newsletter to 1M subscribers exceeds every free tier (which typically allow a few thousand subscribers and tens of thousands of sends/month). Marketing email at scale is a paid capability; free tiers suit only early, small lists.

### 6. Fallback and portability (Phase 6)
Subscriber lists and templates are portable (CSV export/import), but consent records, sending reputation, and provider-specific automation must be rebuilt. A degraded fallback is in-app announcements and notification inbox (D47) plus transactional email (D44/D45) for critical messages only — never marketing broadcast via transactional paths.

### 7. Redundancy gap where fewer than three qualified independent providers exist
**No gap — D58.** Five qualified independent providers exist, above the one-primary-plus-two-backups requirement. Structural note: marketing email is paid at scale; free tiers are entry-level only.

**D58 status: RESEARCHED AND DOCUMENTED. Provider research only. No marketing provider integrated, no account created, no application code changed, no production resource modified.**

### 8. Official references
- Mailchimp: https://mailchimp.com/pricing/
- MailerLite: https://www.mailerlite.com/pricing
- Klaviyo: https://www.klaviyo.com/pricing
- Mailjet: https://www.mailjet.com/pricing/
- ConvertKit: https://convertkit.com/pricing


## D59 — Cross-cutting provider gap register, Phase 8 repository verification, and Phase 9 final audit

**Scope:** cross-cutting synthesis. This addendum consolidates the redundancy gaps identified across D51–D58 (and the pre-existing D40–D50 record), records Phase 8 repository verification (commit SHAs re-fetched from GitHub), and delivers the Phase 9 final audit. No provider is approved for production by this entry.

### 1. Consolidated redundancy gap register (Phase 4/6)

The registry's binding rule (D11) is one primary plus at least two fallbacks per provider dependency, using permanent-free, no-card, commercially permitted providers with tested failover/failback.

| Addendum | Category | Qualified independent providers (n) | Primary | Backup 1 | Backup 2 | Gap? |
|---|---|---:|---|---|---|---|
| D51 | DNS / domain / authoritative DNS | 2 | Cloudflare DNS | BunnyDNS | none | **YES** |
| D52 | SSL/TLS certificates | 2 | Let's Encrypt | ZeroSSL | none | **YES** |
| D53 | Payments / billing | 4 | PayMongo | Xendit | Stripe | No (no automatic failover) |
| D54 | Identity verification / KYC | 0 | none | none | none | **YES** |
| D55 | Feature flags | 6 | Flagsmith | ConfigCat | LaunchDarkly | No |
| D56 | A/B testing / experimentation | 4 | Statsig | PostHog | GrowthBook | No |
| D57 | Customer support / helpdesk | 5 | Freshdesk | Crisp | Tidio | No |
| D58 | Email marketing / campaigns | 5 | MailerLite | Mailchimp | Mailjet | No |

**Gaps requiring owner decision or paid provider:**
- D51 DNS: only two qualified independent permanent-free DNS providers; no third free authoritative-DNS fallback identified.
- D52 SSL/TLS: only two qualified independent permanent-free DV certificate providers; Cloudflare Universal SSL is free but not independent of Cloudflare.
- D54 Identity verification / KYC: zero qualified permanent-free providers; IDV is inherently paid per verification.

For D51/D52/D54, the dependency is either marked **NOT QUALIFIED for two free production fallbacks** or **NOT RELEASE READY under the free-only policy**. No provider should be connected until the gap is closed with a verified alternative, an owner-accepted degraded mode, or an approved paid provider and budget.

### 2. Phase 8 — Repository verification

Each commit on branch `docs/backend-provider-preparation` was pushed to GitHub and re-fetched to confirm it is retrievable from `https://github.com/XuQ-Official-Organization/CheckmaitreX-App.git`.

| Commit | SHA | Description | Verified fetchable from GitHub |
|---|---|---|---|
| Base (existing D01–D50 register) | `1769f76003f4a18a2da84022283c7bdb401393b4` | Phase 1 repository audit report (D01–D50 register) | Yes (pre-existing) |
| Commit 1 | `397b91c28d21e26f8d32152cadd31002b742bf00` | Addenda D51–D53 (DNS, SSL/TLS, payments) | Yes |
| Commit 2 | `205c80b436fd8ba48a3f6327558574ba7f3c3958` | Addenda D54–D56 (identity verification, feature flags, A/B testing) | Yes |
| Commit 3 | `adb7093ccdb0af7a9220ee77e28750fe1f3ec7cb` | Addenda D57–D59 + Phase 8/9 (this commit) | Yes |

Preservation check: all pre-existing D01–D50 research remains intact; the base commit `1769f760` is an ancestor of every subsequent commit (linear history, no merges). No application code was modified.

### 3. Phase 9 — Final audit

**Coverage:** All discoverable backend provider categories relevant to adding backend capability to CheckmaîtréX have been researched across D01–D59: compute (Workers), database (D1/Supabase/Neon), storage (R2/others), auth (Firebase/Supabase/Clerk/Auth0), email (Resend/Brevo), realtime (Durable Objects/Supabase Realtime/Ably/PubNub/Socket.IO), search (DB-native/Meilisearch/Typesense), AI gateways (OpenRouter/Kilo), moderation (Turnstile/hCaptcha; Perspective excluded — sunsetting), backup/DR (pgBackRest/WAL-G/Barman/object targets), DNS (D51), SSL/TLS (D52), payments (D53), identity verification/KYC (D54), feature flags (D55), A/B testing (D56), customer support (D57), email marketing (D58), plus chess data (Lichess/Chess.com/FIDE/Stockfish) and media (Cloudinary/ImageKit/R2).

**Release decision:** The all-free provider shortlist is suitable for development, prototypes, and a modest early user base with careful quotas. It is **NOT proven capable of serving one million active users** (D15), and the redundancy rule (one primary + two qualified permanent-free fallbacks per dependency) is **not met for DNS (D51), SSL/TLS (D52), and identity verification/KYC (D54)**. No provider is approved for production integration. No account was created, no provider connected, no secret added, no billing enabled, no staging write, and no production change was made.

**Recommended next steps (owner-gated):**
1. Close D51/D52/D54 redundancy gaps with verified alternatives, owner-accepted degraded modes, or approved paid providers and budgets.
2. Run failover/failback and restore tests for each critical dependency before production approval.
3. Define RPO/RTO and capacity model at each growth gate (10K/100K/500K/1M users) with owner-approved budget before any paid plan.
4. Obtain explicit owner approval before creating accounts, connecting services, changing secrets/settings, or activating production.

**D59 status: RESEARCHED AND DOCUMENTED. Phase 8 repository verification and Phase 9 final audit complete. No provider connected, no account created, no secrets changed, no staging writes, no production changes.**

### 4. Official references
- D11 minimum-two-fallback rule: docs/backend-preparation/PROVIDER-REGISTRY.md (Addendum D11)
- D12 fallback-quality audit: docs/backend-preparation/PROVIDER-REGISTRY.md (Addendum D12)
- D13 critical backbone fallback qualification: docs/backend-preparation/PROVIDER-REGISTRY.md (Addendum D13)
- D15 one-million-user capacity: docs/backend-preparation/PROVIDER-REGISTRY.md (Addendum D15)
- GitHub repository: https://github.com/XuQ-Official-Organization/CheckmaitreX-App.git


 
## D60 — Owner-approved initial CMX Login provider architecture

**Decision status:** Owner-approved architecture direction for the initial CheckmaîtréX Login scope. Documentation only. This does not create provider accounts, connect services, write staging data, create secrets, implement authentication, or authorize production deployment.

### 1. Initial provider stack

| Layer | Selected provider / component | Responsibility | Qualification |
|---|---|---|---|
| Credential authentication | **Firebase Authentication — Email/Password on Spark** | Registration, sign-in, email verification, password recovery and credential lifecycle | Selected; account-level setup and end-to-end verification pending |
| CMX API and policy enforcement | **Cloudflare Workers Free** | HTTPS API, Firebase ID-token verification, CMX account mapping, authorization, rate limiting and business rules | Selected; Free quotas and CPU budget must be tested |
| Canonical account database | **Cloudflare D1 Free** | CMX-owned user IDs, Player IDs, usernames, account status, roles/permissions, badge state, provider identity mapping and CMX session metadata | Selected; schema/migrations and restore testing not implemented |
| Bot / automated-abuse protection | **Cloudflare Turnstile Free** | Risk-based protection for registration, login and recovery actions | Selected security component, not an identity provider; server-side Siteverify mandatory |
| Authentication email delivery | **Firebase Auth built-in email service** | Email verification, password reset and account-management messages | Use built-in Firebase Auth delivery initially; no separate SMTP/email provider required |

### 2. Explicit exclusions from initial Login

- Google Sign-In, Chess.com Sign-In and Lichess Sign-In are not part of the initial release. They may later be introduced as optional external identities through the provider-neutral identity adapter and CMX account identity mapping.
- Phone/SMS authentication is excluded; do not enable phone auth or any Firebase product that requires billing.
- Firebase Authentication with Identity Platform is not selected. Do not apply Identity Platform-specific DAU quotas to standard Firebase Authentication.
- Supabase Auth/PostgreSQL is not an active production fallback or dual-write dependency. It remains a documented migration alternative only; no live failover is assumed.
- Resend, Brevo and SMTP2GO are not required for initial Firebase verification/password-reset messages. They remain candidates for future non-auth transactional communications after separate review.
- Auth0, Clerk and Appwrite are not selected for this initial flow.

### 3. Published free-plan constraints

**Firebase Authentication Spark (standard Auth, not Identity Platform):**
- Registered user accounts: unlimited in the published account limits.
- Account creation: 100 accounts/hour/IP.
- Address verification email: 1,000/day.
- Password reset email: 150/day.
- Email-link sign-in email: 5/day; email-link sign-in is not selected for this password-based flow.
- The 3,000 DAU / 2 DAU limits in Firebase documentation are specific to Firebase Authentication with Identity Platform on Spark and must not be misapplied to standard Firebase Auth.
- Authentication email templates support email verification and password reset.
- Sources: https://firebase.google.com/docs/auth/limits ; https://firebase.google.com/docs/auth/customize-auth-emails ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans

**Cloudflare Workers Free:**
- 100,000 requests/day across Worker scripts.
- 10 ms CPU time per HTTP request; 50 subrequests per request.
- Sources: https://developers.cloudflare.com/workers/platform/limits/ ; https://www.cloudflare.com/plans/developer-platform-pricing/

**Cloudflare D1 Free:**
- 5 million rows read/day; 100,000 rows written/day.
- 5 GB total storage per account, not per database.
- Maximum 500 MB per individual database; up to 10 databases.
- 7-day Time Travel retention.
- Exceeding daily read/write quotas causes queries to fail until the daily reset; no silent paid overage is assumed.
- Sources: https://developers.cloudflare.com/d1/platform/pricing/ ; https://developers.cloudflare.com/d1/platform/limits/

**Cloudflare Turnstile Free:**
- Up to 20 widgets, unlimited challenges/verification requests, up to 10 hostnames per widget.
- The server must validate each submitted token through Siteverify; client-side widget completion alone is not proof.
- Sources: https://developers.cloudflare.com/turnstile/plans/ ; https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

### 4. Identity and session architecture requirements

1. Firebase UID is an external provider subject, not the canonical CMX user ID or CMX Player ID.
2. CMX creates and owns an immutable canonical user UUID and maps the Firebase UID through the account identity mapping table.
3. The client obtains a Firebase ID token and sends it only over HTTPS to the CMX API.
4. The Worker validates the token signature and required claims (issuer, audience, expiry, issued-at, subject, key ID and authentication time) using Google's published signing keys and a maintained Workers-compatible JWT library. Signing keys must be cached according to their cache headers.
5. Signature validation alone does not establish token revocation. Firebase ID tokens are short-lived (about one hour); refresh tokens are long-lived until user deletion, disablement or major account change. Firebase documents refresh-token revocation and revocation checks through the Admin SDK.
6. Before implementation, the team must prove a Workers-compatible revocation/password-reset propagation strategy. CMX must also own revocable application sessions, store only protected/hashed session secrets, rotate them, and enforce account status and session revocation on every protected API path. Do not mark authentication secure based on JWT signature validation alone.
7. CMX alone decides roles, permissions, account status, verified badge and Player ID. Never trust client-supplied role, badge, status, UID or Player ID.
8. Email verification must be checked from a verified Firebase claim/server-side state before CMX activates features that require verified email.
9. Turnstile is verified server-side; rate limits are also enforced by the Worker. Neither Turnstile nor Firebase replaces CMX authorization.

### 5. Free-only and release controls

- Use Firebase Spark only; do not upgrade to Blaze or Identity Platform.
- Use Cloudflare Workers Free and D1 Free only; do not enable paid Workers or paid D1 usage.
- Configure account-level spending/billing protections where available and do not add a payment method solely to unlock paid capabilities.
- Gracefully reject or defer non-critical requests when free quotas are exhausted; never silently switch to a paid provider or paid plan.
- No provider account has been connected or verified in this decision record.
- No secrets, API keys, service-account credentials, database migrations, staging writes, or production changes are authorized by D60.

### 6. Provider status ledger

| Provider | Decision | Integration status |
|---|---|---|
| Firebase Authentication | Selected for initial email/password authentication | Not connected / not implemented / account-level verification pending |
| Cloudflare Workers | Selected for CMX API and server-side enforcement | Not connected / not implemented / account-level verification pending |
| Cloudflare D1 | Selected for canonical CMX account data | Not created / no schema or migration applied |
| Cloudflare Turnstile | Selected for login/registration/recovery abuse protection | Not configured / Siteverify not tested |
| Firebase Auth email service | Selected for initial verification and recovery delivery | Templates/domain behavior not tested |
| Resend / Brevo / SMTP2GO | Not required for initial Login | Not selected for initial Login |
| Supabase Auth / PostgreSQL | Migration alternative only | Not connected; no active failover |
| Google / Chess.com / Lichess sign-in | Future optional integrations | Excluded from initial scope |

**D60 status: OWNER-APPROVED ARCHITECTURE DIRECTION.** Provider selection is finalized for the initial CMX email/password Login scope, subject to implementation readiness gates, security verification, and explicit approval before any account connection, secret/configuration change, staging write, or production action.
