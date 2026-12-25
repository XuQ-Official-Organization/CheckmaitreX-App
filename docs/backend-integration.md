# Backend Integration Plan

Status: draft for the frontend-first workflow.
Last updated: 2026-12-25

## Purpose

This document is the single source of truth for how frontend prototypes are
finalized while the backend is not finalized or available. It keeps the work
moving without pretending that a mock UI is a production feature.

The rule is simple: **prototype first, explicit status, thin data seam, then
contract/backend/integration when the frontend is stable.**

## Operating rules

1. A prototype is not a production feature. It must be behind a mode/flag and
   labeled as prototype data when it uses fixtures.
2. No fake authorization, moderation, audit, or security decision in
   production. Those features are prototype-only until the backend enforces
   them.
3. Do not write a full backend contract while the frontend is still changing.
   Write a short handoff note instead. Convert it to a contract when the
   frontend and architecture stabilize.
4. Components should consume data through one data module/hook, not direct
   mock arrays. When the backend arrives, swap the adapter; do not rewrite the
   UI.
5. Promotion to production requires explicit approval and an integration pass.
   A preview deployment is for UX/prototype review only.
6. Keep this doc updated. One central place is better than scattered notes.

## Feature status

Legend: **P** = prototype only, **R** = read-only/mock-safe, **W** = write or
security-critical, **S** = static/content, **M** = meta/audit.

| Doc / feature | Bucket | Production-safe now? | Status | Backend needed | Blockers / notes |
|---|---|---|---|---|---|
| `IMPLEMENTATION-COVERAGE.md` | M | N/A | Maintained | None for the doc | Backend directories are still placeholders; coverage is not a completion certificate. |
| `WELCOME-SECTION-MASTER-PROMPT.md` | S / UX | Yes for copy/UX only | Prototype / partial | None for copy | No CTAs, stats, streaks, or progress in Welcome. WORKSPACE/news/daily cards/navigation are out of scope for that task. |
| `notifications.md` | R | Not until API exists | **First slice finalized on mock** | Notification list, unread count, mark read, read-all, 30-day retention | See handoff notes below. Prototype mode: preview/local `mock`; production `unavailable` until API. |
| `player-notes.md` | W | No | Prototype only | Notes create/list, moderation/reporting, auth, durations | Moderation policy and suspicious-content screening must be defined before any production write path. |
| `profile-chess-journey.md` | R | Not until data exists | Prototype | Profile/game data, rating history, personal bests | Factual items need a source or player-entered label; no target dates without a defensible estimate. |
| `profile-highlights.md` | R | Not until data exists | Prototype | Highlights/personal bests/tournament results/rating milestones | Contextual labels required; locked/upcoming items must be clearly labeled. |
| `profile-information-and-verified-badge.md` | W | No | Prototype only | Owner/admin grant/revoke, roles, audit log | No self-service badge requests. Badge is owner/admin-assigned; enforcement must be server-side. |
| `profile-rating-analytics.md` | R | Not until data exists | Prototype | Rating history, distribution, milestones | Accessible table/alternatives, mobile-first, locked milestones labeled. |

Related branch code (not a separate doc): MaitronX English copy, voice
permission flow, attachment picker, Home WORKSPACE/Chess Media changes, and
the profile journey/activity/games/ratings preview improvements are frontend
prototypes using sample data. They keep the same prototype-only rules and must
not be promoted to production without an integration pass.

## First slice: notifications handoff notes

### Current prototype behavior

- Mock fixtures in `notificationsRepository.ts`.
- Groups: Today, Yesterday, Earlier (30-day history).
- Unread count, mark one read, mark all read.
- Empty state.
- Retention note: history is retained for 30 days in this preview.
- Data modes: `mock`, `api`, `unavailable`.
  - `VITE_DATA_MODE=mock` for preview/local fixtures.
  - `VITE_DATA_MODE=unavailable` for production until the API exists.
  - `VITE_DATA_MODE=api` later when the endpoint is ready.

### Data shape (view model)

```ts
type NotificationItem = {
  id: string | number
  category: string
  title: string
  message: string
  time: string            // display label; keep a createdAt for sorting
  date: 'Today' | 'Yesterday' | 'Earlier'
  icon: LucideIcon        // map from an API icon/key, not an icon component in JSON
  destination: string     // internal route
  read: boolean
}
```

The API should return `createdAt` (ISO) and an icon key; the frontend maps both
to the view model. Keep the UI independent of the raw transport shape.

### Proposed API (contract-lite)

- `GET /api/notifications` -> `{ items: NotificationItem[], unreadCount: number, nextCursor?: string }`
- `POST /api/notifications/{id}/read` -> `204`
- `POST /api/notifications/read-all` -> `204`
- Optional: `GET /api/notifications/unread-count` for badges/polling.

Server responsibilities: authenticate the user, scope notifications to that
user, enforce the 30-day retention window, return stable ordering, and return
the same unread count used by the UI.

### Behavior and edge cases

- Unread count updates after mark read/read-all; optimistic update with rollback
  on failure.
- Duplicate clicks are idempotent.
- Empty state when the user has no notifications.
- Loading state while fetching; error state with retry.
- 30-day retention enforced server-side; the UI should not invent old items.
- Time zones/relative time: store timestamps, format for the user's locale.
- Destination must be a valid internal route; external links need explicit
  handling and safety checks.
- Accessibility: unread state is not color-only; use a visible dot plus text/
  aria-label; announce count changes politely.
- Pagination/infinite scroll if the list exceeds the initial page.

### Acceptance criteria for the slice

1. Mock mode shows the three groups, unread count, mark read, mark all read, and
   the retention note.
2. `unavailable` mode shows an explicit backend-pending state and no fake list.
3. Removing the mock data module and wiring the API does not require UI
   restructuring.
4. Keyboard/screen-reader check passes; unread state is conveyed without color
   alone.
5. Loading/error/empty states are implemented or explicitly represented by the
   `unavailable` mode.
6. The status table and this doc are updated.

### Open questions

- Should notifications be real-time (SSE/WebSocket) or poll/refresh on focus?
- Is read state per device or per account?
- What is the exact retention rule (30 days from creation vs last read)?
- Which icon keys are allowed, and who owns the icon map?
- Are deep links external, and what is the safety policy?

## Workflow and gates

### Now (frontend still changing, backend not available)

1. Triage each doc into read-only/mock-safe, write/security, static, or meta.
2. Finalize one read-only slice on mock behind a mode/flag.
3. Add a data module/hook and a single source for fixtures.
4. Add the prototype label and the `unavailable` production state.
5. Write/update this doc with handoff notes and acceptance criteria.
6. Preview for UX approval; do not promote prototypes to production.

### When the frontend/architecture stabilizes

1. Convert handoff notes into a contract (types/OpenAPI/Zod).
2. Implement the backend against the contract; add contract tests and seed data.
3. Run the frontend against the API in staging (`VITE_DATA_MODE=api`).
4. Verify loading/error/empty, auth/roles, retention, and accessibility.
5. Promote with a feature flag; monitor and keep a rollback path.

### Definition of done for a slice

- Data has one source; components do not import fixtures directly.
- Mode/flag is explicit; prototype data is labeled; production shows the safe
  state when the backend is unavailable.
- Loading/empty/error or an explicit unavailable state exists.
- Accessibility and responsive checks pass.
- This doc and the feature status table are updated.
- Production promotion is a separate, approved step.
## Homepage (Home discovery) handoff notes

Status: **frontend ready for backend implementation / not finalized.**
Last updated: 2026-12-25

### Current prototype behavior

- Daily Chess Discovery section with rotating title across 12 categories
  (Puzzle, Player, Game, Move, Opening, Strategy, Tactic, Lesson, Endgame,
  History, Term, Quote) and a vertical auto-scrolling feed page.
- Tournaments row: 3 cards (Upcoming, Live, Past), each with sample
  tournaments and vertical auto-scroll.
- Calendar card with 10 layout variants (auto-rotating).
- Live Chess Rankings card with format switch (Bullet/Blitz/Rapid/Classical/Daily).
- Recent Chess Highlights, Featured Live Games (Bullet/Blitz/Rapid/Classical/Daily),
  Game History (scrollable, 30 games), Ratings (auto-scroll), Friends,
  Featured News.
- All data is sample/illustrative. No backend calls.

### Backend needed

- Daily content feed API (puzzle, player, game, move, opening, strategy, tactic,
  lesson, endgame, history, term, quote of the day).
- Tournament list API (upcoming/live/past).
- Calendar events API (verified schedule).
- Live rankings API (Bullet/Blitz/Rapid/Classical/Daily top-100).
- Highlights feed API.
- Game history API.
- Rating history API (Bullet/Blitz/Rapid/Classical/Daily).

### Blockers / notes

- Homepage is ready for backend, but **not finalized**. Changes and adjustments
  are expected after proceeding to the Play Page.
- Buttons, cards, and sections are in place; backend should swap mock data
  through the data seam without rewriting the UI.
- Promotion to production requires explicit approval and an integration pass.
- Preview deployment is for UX/prototype review only.
