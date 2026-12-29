# Feature-by-Feature Implementation Roadmap — CheckmaîtréX

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Fixed implementation sequence:** Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7  
**Status baseline:** all features `NOT STARTED` — no implementation started, no production changes  
**Preserved reference:** provider research D01-D59 and architecture deliverables domain-a … domain-y (read-only)

---

## 1. Roadmap principles

- Phases execute strictly in the fixed sequence above. A phase may only enter implementation after the previous phase passes its architecture approval gate (`ARCHITECTURE-APPROVAL-GATE.md`) and its checkpoint is preserved (`CHECKPOINT-AND-PROGRESS-PRESERVATION.md`).
- Every feature below is recorded at status `NOT STARTED` in `FEATURE-IMPLEMENTATION-LEDGER.md` and governed by `FEATURE-COMPLETION-CONTRACT.md`.
- No frontend component, backend service, API contract, database, or provider integration is implemented or modified by this roadmap. It is a preparation document only.
- Design baseline: dark theme only, premium dark liquid glass / glassmorphism, gold brand palette (`#A67C1E` / `#B38724`), original logo preserved, Android-first responsive. No light mode, no system mode, no automatic theme switching.

## 2. Phase 0 — Foundation (header/footer/shared)

Objective: establish the shared application shell that every later phase depends on.

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P0-01 Application header | Shell header containing the preserved CheckmaîtréX logo, primary navigation (Home, Play, Puzzles, Learn, Watch, More), user-action area, and theme indicator | NOT STARTED | None (Phase 0 entry) |
| P0-02 Application footer | Shell footer with copyright, brand attribution, legal links, version, and provider/architecture references | NOT STARTED | None (Phase 0 entry) |
| P0-03 Shared navigation shell | Consistent navigation state and active-route highlighting across all six modules | NOT STARTED | P0-01 |
| P0-04 Theme system (dark-only) | Dark-only theme enforcement; `cx-theme` localStorage key preserved; no light/system/auto switching | NOT STARTED | None (Phase 0 entry) |
| P0-05 Shared UI primitives | Reusable glass-morphism cards, buttons, gold edge accents, layout grid, responsive breakpoints | NOT STARTED | P0-04 |
| P0-06 Error and empty states | Shared not-found, loading, error, and empty-state components | NOT STARTED | P0-05 |
| P0-07 Accessibility foundation | Landmarks, labels, keyboard navigation, focus management per existing a11y practice | NOT STARTED | P0-05 |

Phase 0 exit: header/footer/shared shell complete and verified; architecture approval gate passed for Phase 0; checkpoint preserved.

## 3. Phase 1 — Home

Objective: implement and verify the Home module (daily content, daily quotes, chess corner).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P1-01 Home page layout | Home route and page component with dark liquid glass shell | NOT STARTED | P0-07 |
| P1-02 Daily Chess Quote | 7-category quote rotation with localStorage no-repeat history, HTTPS source validation | NOT STARTED | P0-07 |
| P1-03 Chess Corner libraries | Facts, tips, history entries with five-cycle deterministic rotation and Asia/Manila date logic | NOT STARTED | P0-07 |
| P1-04 Home content assembly | Daily editorial cards and module entry points wired into Home layout | NOT STARTED | P1-01, P1-02, P1-03 |
| P1-05 Home responsiveness | Android-first responsive QA for Home across device categories | NOT STARTED | P1-04 |
| P1-06 Home build validation | `validate-chess-corner`, `audit-daily-quotes`, `test-chess-corner-selector` pass for Home content | NOT STARTED | P1-05 |

Phase 1 exit: Home module complete and verified; gate passed; checkpoint preserved.

## 4. Phase 2 — Play

Objective: implement and verify the Play module (game modes, bot, friend, tournaments, coach).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P2-01 Play page layout | Play route and page component with game-mode shell | NOT STARTED | P1-06 |
| P2-02 Standard game mode | Standard chess mode using existing client-side chess engine WASM (`chess_core.wasm`) | NOT STARTED | P2-01 |
| P2-03 Bughouse mode | Bughouse variant gameplay | NOT STARTED | P2-01 |
| P2-04 Bot opponent | Client-side bot play via chess engine; no server-side engine | NOT STARTED | P2-02 |
| P2-05 Friend challenges | Friend challenge flow and send-challenge-link | NOT STARTED | P2-01 |
| P2-06 Tournament system | Tournament routes, details, and destination page | NOT STARTED | P2-01 |
| P2-07 Coach feature | Coach page and guidance surfaces | NOT STARTED | P2-01 |
| P2-08 Play persistence readiness | Placeholder backend directory (`play`) prepared for future API contract; no backend implemented | NOT STARTED | P2-07 |
| P2-09 Play responsiveness and QA | Responsive/behavior QA for all Play routes | NOT STARTED | P2-08 |

Phase 2 exit: Play module complete and verified; gate passed; checkpoint preserved.

## 5. Phase 3 — Puzzles

Objective: implement and verify the Puzzles module (modes, themes, levels, dashboard/history).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P3-01 Puzzles page layout | Puzzles route and page component | NOT STARTED | P2-09 |
| P3-02 Puzzle modes | Battle, Turbo, Rush, theme categories, X-Streak | NOT STARTED | P3-01 |
| P3-03 Level system | Puzzle levels, progression surface, dashboard | NOT STARTED | P3-02 |
| P3-04 Puzzle dashboard/history | Dashboard, history, theme detail, theme set, theme category routes | NOT STARTED | P3-03 |
| P3-05 Puzzle data integration | Puzzle data source and progression scaffolding (backend pending; placeholder directory `puzzles`) | NOT STARTED | P3-04 |
| P3-06 Puzzles responsiveness and QA | Responsive QA for all Puzzles routes | NOT STARTED | P3-05 |

Phase 3 exit: Puzzles module complete and verified; gate passed; checkpoint preserved.

## 6. Phase 4 — Learn

Objective: implement and verify the Learn module (courses, tools, 9 panel types, dictionary).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P4-01 Learn page layout | Learn route and page component | NOT STARTED | P3-06 |
| P4-02 Course navigator | Course navigator and learning tools surfaces | NOT STARTED | P4-01 |
| P4-03 Nine panel types | Achievements, Ask, Dashboard, Library, Masterclass, Notes, Opening Explorer, Practice, Quiz panels | NOT STARTED | P4-02 |
| P4-04 Dictionary | Learning dictionary surface | NOT STARTED | P4-03 |
| P4-05 Learn panel persistence | Panel completeness and persistence scaffolding (backend pending) | NOT STARTED | P4-04 |
| P4-06 Learn responsiveness and QA | Responsive QA for Learn routes and panels | NOT STARTED | P4-05 |

Phase 4 exit: Learn module complete and verified; gate passed; checkpoint preserved.

## 7. Phase 5 — Watch

Objective: implement and verify the Watch module (video/series cards, toolbar, preview modal, series navigation).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P5-01 Watch page layout | Watch route and page component | NOT STARTED | P4-06 |
| P5-02 Video/series cards | Video and series card components | NOT STARTED | P5-01 |
| P5-03 Toolbar and preview modal | Watch toolbar and preview modal | NOT STARTED | P5-02 |
| P5-04 Series navigation | Series navigation between videos | NOT STARTED | P5-03 |
| P5-05 Media source validity | Media source validity and playback QA (official embeds only; no scraping) | NOT STARTED | P5-04 |
| P5-06 Watch responsiveness and QA | Responsive QA for Watch routes | NOT STARTED | P5-05 |

Phase 5 exit: Watch module complete and verified; gate passed; checkpoint preserved.

## 8. Phase 6 — More

Objective: implement and verify the More module (settings, legal center, account settings, more menu).

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P6-01 More page layout | More route and page component with more menu | NOT STARTED | P5-06 |
| P6-02 Settings page | Settings page and settings sub-surfaces | NOT STARTED | P6-01 |
| P6-03 Legal center | Legal center pages | NOT STARTED | P6-01 |
| P6-04 Account settings | Account settings surface | NOT STARTED | P6-03 |
| P6-05 Destination/action completeness | Audit completeness of destinations and actions across More | NOT STARTED | P6-04 |
| P6-06 More responsiveness and QA | Responsive QA for More routes | NOT STARTED | P6-05 |

Phase 6 exit: More module complete and verified; gate passed; checkpoint preserved.

## 9. Phase 7 — Full integration

Objective: cross-module integration, shared features, end-to-end flows, production-readiness verification.

| Feature | Description | Status | Depends on |
|---------|-------------|--------|------------|
| P7-01 Shared features integration | Profile, Notifications, Search, Streak, Assistant (MaitronX) wired with placeholder backend directories | NOT STARTED | P6-06 |
| P7-02 Cross-module navigation | Unified navigation and state across Home, Play, Puzzles, Learn, Watch, More | NOT STARTED | P7-01 |
| P7-03 End-to-end flows | Critical user journeys across modules | NOT STARTED | P7-02 |
| P7-04 Backend contract readiness | API contracts, provider adapters, secrets, quotas prepared per `FRONTEND-BACKEND-INTEGRATION-CHECKLIST.md` (no backend implemented) | NOT STARTED | P7-03 |
| P7-05 Production-readiness verification | Build (`npm run build`), type check, CI validation pass; no production deploy | NOT STARTED | P7-04 |

Phase 7 exit: full integration complete and verified; architecture approval gate passed for Phase 7; final checkpoint preserved. No production changes.

## 10. Sequence enforcement

The sequence is fixed: P0 → P1 → P2 → P3 → P4 → P5 → P6 → P7. No phase may be implemented out of order, and no phase may skip its approval gate or checkpoint preservation. All features begin at `NOT STARTED`.

---
*Roadmap only — no implementation started, no production changes. Existing D01-D59 provider research and domain-a … domain-y architecture deliverables preserved unchanged.*