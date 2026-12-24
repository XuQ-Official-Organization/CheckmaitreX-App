# Complete Master Prompt — Personalized Welcome Section

**Project:** CheckmaîtréX App  
**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Scope:** Welcome Section Only  
**Document status:** Approved specification; documentation only  
**Implementation status:** Not started by this document

---

## 1. Mission

Implement the CheckmaîtréX homepage Welcome section as a genuinely personalized welcome experience for the authenticated user.

The Welcome section must feel personal and reflect the identity of CheckmaîtréX. It is not a dashboard, feature launcher, activity summary, or promotional card.

The current project is frontend-only. Personalization will ultimately require backend support and a trusted authenticated-user/profile source. **This document records the complete future implementation requirements. It does not authorize or request backend, database, API, or frontend implementation now.**

## 2. Approved product and design decisions

These decisions are fixed unless the product owner explicitly changes them:

1. Keep the existing Welcome card's exact dimensions, footprint, placement, and overall layout. Do not enlarge, shrink, or redesign the card.
2. Keep the personalized welcome copy on the left.
3. Replace the current chess-knight emblem on the right with the **official CheckmaîtréX App logo**.
4. Use the existing repository asset:
   - `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png`
5. Preserve the logo's aspect ratio. Do not redraw, recreate, crop destructively, substitute, or use an unofficial logo.
6. The content should include a time-appropriate greeting, the user's display name, and a concise personal welcome message.
7. Keep the experience calm, elegant, chess-aware, and brand-consistent.
8. No buttons, calls to action, shortcuts, statistics, ratings, streaks, progress summaries, activity feeds, or duplicate navigation.
9. Do not add new homepage sections or modify WORKSPACE, news, daily cards, navigation, or any other homepage feature.
10. Do not change the Welcome card's size to accommodate the logo or text. Fit the approved content within the existing card geometry.

## 3. Product purpose

The section's sole purpose is to welcome the person using CheckmaîtréX in a way that feels intentional and personal.

It should answer:
- Who is being welcomed?
- What is the appropriate greeting at the user's current local time?
- What short message makes the experience feel welcoming and connected to the CheckmaîtréX chess identity?

It should not tell the user what to do next. Other homepage sections already serve discovery and navigation purposes.

## 4. Personalization requirements

Personalization must be based on the currently authenticated account and a trusted user profile returned by the application's future backend integration.

### Required behavior

- Resolve the current authenticated user from the application's established authentication/session mechanism.
- Retrieve the profile associated with that authenticated user; never accept a client-supplied user ID as authorization to read another user's profile.
- Use the user's preferred display name when available and permitted by the profile model.
- Apply a safe, neutral fallback when a preferred display name is missing, blank, invalid, or unavailable (for example, “Chess Player”).
- Determine the greeting using the user's configured timezone when available. If no valid timezone is configured, use a documented safe fallback such as the browser/device timezone.
- Handle the greeting boundaries consistently:
  - Morning: 05:00–11:59
  - Afternoon: 12:00–16:59
  - Evening: 17:00–20:59
  - Night: 21:00–04:59
- Render a short welcome message that complements the greeting. Do not use fabricated account activity or imply that the user has completed actions that have not been verified.
- If the profile request is loading, use a restrained loading treatment that preserves the card geometry and avoids layout shift.
- If profile retrieval fails, show a neutral fallback welcome state. Do not expose raw API errors, tokens, identifiers, or internal details.
- If the session expires, follow the application's established authentication handling. Do not invent a separate sign-in flow inside the Welcome card.
- Refresh displayed profile data when the authenticated account changes and when the app's established profile update flow signals a relevant change.
- Avoid unnecessary polling. Time-dependent greeting updates may be handled client-side using the resolved timezone.

### Personalization boundaries

Do not infer or expose sensitive attributes. Do not use location tracking. A timezone preference is sufficient for time-aware greeting behavior. Do not use chess ratings, game history, learning history, streaks, or behavioral analytics to personalize this section unless the product owner separately approves that scope.

## 5. Future backend requirements (documented only; not authorized now)

Before genuine account-based personalization can be considered complete, the backend workstream must provide and verify the following.

### 5.1 Authentication and identity

- Integrate with the authentication/session system selected for the application.
- Validate session or access-token authenticity and expiry server-side.
- Derive the account identity from the validated session/token.
- Enforce user-level authorization so a user can retrieve only their own Welcome profile.
- Never trust a client-provided account ID, display name, or profile payload as the authoritative identity.
- Use the repository's established auth conventions if they exist; do not introduce a second, competing identity system.

### 5.2 Profile data contract

Define and document a minimal profile response for the Welcome section. At minimum, assess support for:

- `displayName`: optional, validated, user-facing display name.
- `preferredTimezone`: optional IANA timezone identifier, validated server-side.
- A stable internal account identifier for server-side association only; do not expose it in the UI response unless the established API contract requires it.

Do not create a new profile table or duplicate profile store if a canonical account/profile model already exists. If no suitable model exists, document the data-model proposal and migration requirements for review before creating or modifying a database.

### 5.3 API behavior

Design a minimal authenticated “current user's Welcome profile” read operation using the project's established API conventions.

The eventual API contract must specify:
- Method and route.
- Authentication requirement.
- Response schema and validation rules.
- Unauthorized, forbidden, not-found, validation, rate-limit, and server-error behavior.
- Cache policy appropriate for private user profile data.
- Whether the response is sourced from an existing profile service or a canonical database model.

Do not create an endpoint solely to duplicate an existing current-user/profile endpoint. Reuse a suitable existing endpoint if it meets the security and data-contract requirements.

### 5.4 Privacy and security

- Enforce authentication and ownership authorization on every request.
- Validate and normalize display names and timezone values.
- Apply existing API rate-limiting and abuse-protection conventions.
- Do not log access tokens, session cookies, or unnecessary profile data.
- Return only fields required by this feature.
- Keep secrets server-side and use the project's approved secret-management approach.
- Apply least privilege to database/service access.
- Document data retention and deletion behavior according to the application's existing account lifecycle.
- Do not introduce third-party analytics, tracking, or external AI services for this feature.

### 5.5 Database and migration discipline

- First inspect the existing schema and profile model.
- Reuse canonical user/profile data wherever possible.
- Only propose a migration if a required field is genuinely absent.
- Any migration must include rollback considerations, constraints, indexes where justified, and compatibility with existing records.
- No production database changes are authorized by this prompt.
- Staging database writes also require explicit owner approval.

## 6. Future frontend integration requirements

When implementation is separately authorized:

- Replace preview-only/localStorage identity as the authoritative source for the Welcome section with the authenticated current-user profile returned by the backend.
- Do not treat `cx-profile-preview` or other browser storage as proof of identity.
- Keep any existing preview/demo behavior isolated from authenticated production behavior and clearly identify it as preview-only.
- Use the official logo asset listed in Section 2.
- Preserve exact card dimensions and responsive layout behavior.
- Prevent text overflow for long display names and smaller screens without changing the card footprint.
- Provide accessible text semantics and appropriate image alternative behavior. If the logo is purely decorative beside the welcome copy, use empty alternative text or equivalent decorative semantics.
- Respect reduced-motion preferences; no animation is required.
- Avoid layout shift between loading, success, and fallback states.
- Do not add controls or navigation to the Welcome card.

## 7. Content guidance

The writing should sound personal, natural, concise, and aligned with CheckmaîtréX.

Suggested content structure (illustrative, not mandatory final copy):

- Greeting: “Good morning,” / “Good afternoon,” / “Good evening,” / “Welcome, night owl”
- Name: the authenticated user's preferred display name, with safe fallback.
- Welcome line: “Welcome back to CheckmaîtréX.”
- Supporting line: a short, warm chess-themed message such as “Every chess journey has its own story. We're glad you're here.”

Content must not:
- Claim a personal milestone or activity that has not been verified.
- Become a motivational quote feed.
- Repeat the purpose of WORKSPACE or other homepage modules.
- Add a call to action.
- Use the same generic slogan as a substitute for personalization.

## 8. Explicit out-of-scope items

This task must not modify or implement:

- Any other homepage section or module.
- WORKSPACE contents, labels, destinations, or behavior.
- News, Daily Chess Quote, Chess Corner, Daily Chess Challenge, feature cards, ratings, friends, games, or other homepage content.
- Account registration, login, password recovery, or account settings.
- A new authentication provider or identity platform.
- A new database/profile system unless separately reviewed and approved.
- Analytics, recommendations, behavioral profiling, or AI-generated personalization.
- New buttons, links, menus, shortcuts, or actions in the Welcome card.
- Any production or staging deployment.

## 9. Required implementation and verification checklist (for a separately authorized future phase)

Do not mark a checklist item complete without evidence.

### Discovery and architecture
- [ ] Inspect current authentication/session implementation.
- [ ] Identify the canonical user/profile model and existing profile API.
- [ ] Confirm whether display name and timezone already exist.
- [ ] Document the chosen data flow and API contract.
- [ ] Identify privacy, authorization, and migration impacts.

### Backend
- [ ] Implement or reuse authenticated current-user profile retrieval.
- [ ] Enforce server-derived identity and ownership authorization.
- [ ] Validate display name and timezone.
- [ ] Return only the minimal Welcome profile fields.
- [ ] Implement safe error handling and appropriate private-data caching.
- [ ] Add backend unit and integration tests.
- [ ] Add authorization tests proving one user cannot retrieve another user's profile.
- [ ] Add tests for missing profile fields, invalid timezone, expired session, and service/database failures.
- [ ] Review logging, rate limits, secrets, and data minimization.

### Frontend
- [ ] Integrate the authenticated profile response.
- [ ] Remove reliance on preview/localStorage data as an authenticated identity source.
- [ ] Implement greeting using the resolved timezone.
- [ ] Implement safe loading, fallback, and session-expired states.
- [ ] Use the official CheckmaîtréX App logo.
- [ ] Preserve original card dimensions and placement.
- [ ] Verify long names, missing names, and narrow viewport behavior.
- [ ] Confirm no buttons, shortcuts, statistics, or duplicate functionality were added.
- [ ] Verify accessibility and reduced-motion behavior.

### Quality assurance
- [ ] Run relevant unit and integration tests.
- [ ] Run type checks and production build.
- [ ] Test all greeting time boundaries and timezone cases.
- [ ] Test account switching and profile updates.
- [ ] Test loading, empty, failure, and expired-session states.
- [ ] Test responsive behavior on Android/mobile, tablet, and desktop.
- [ ] Verify no unrelated homepage sections or files changed.
- [ ] Record exact test commands, results, and commit references.

### Release gates
- [ ] Complete code review and security review.
- [ ] Obtain explicit approval before staging writes or staging deployment.
- [ ] Complete staging verification after approval.
- [ ] Obtain separate explicit production approval.
- [ ] Deploy only after production approval.
- [ ] Perform post-deployment verification and record evidence.

## 10. Acceptance criteria

The future implementation is acceptable only when all of the following are true:

1. The Welcome section identifies the currently authenticated user using trusted backend-backed profile data.
2. The greeting reflects the correct local time according to the user's valid configured timezone, with a documented fallback.
3. Missing or unavailable profile information is handled gracefully and securely.
4. The official CheckmaîtréX App logo appears as the right-side emblem.
5. The card's original dimensions, placement, and left-copy/right-logo composition are preserved.
6. The section remains a personal welcome experience—not a dashboard or navigation area.
7. No unrelated homepage modules or features are changed.
8. Automated tests, responsive checks, security checks, and build verification pass with recorded evidence.
9. No production or staging action occurs without the owner's explicit approval.

## 11. Execution and authority rules

For any future agent executing this prompt:

- Work only on the approved Welcome Section scope.
- Inspect before editing; reuse existing architecture and avoid duplicate systems.
- Do not assume a backend, authentication provider, profile API, or database exists. Verify the repository and current environment first.
- Do not mark planned work as implemented or verified.
- Do not silently expand scope.
- Do not merge pull requests.
- Do not deploy production.
- Do not modify production databases, settings, or secrets.
- Do not perform staging writes or staging deployment without explicit approval.
- Stop and request owner approval before any action that crosses these boundaries.

---

## Current status

**Approved:** Product purpose, personalized-welcome direction, official app logo as emblem, preservation of original card dimensions, and Welcome Section Only scope.

**Documented:** Future frontend, backend, profile/API, privacy/security, testing, and release requirements.

**Not implemented by this document:** Backend, database, API, authentication integration, frontend changes, tests, staging, merge, or deployment.

**Next authorized step:** Owner review of this specification. Implementation requires a separate explicit instruction.
