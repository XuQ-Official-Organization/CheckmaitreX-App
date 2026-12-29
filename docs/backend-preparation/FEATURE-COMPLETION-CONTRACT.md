# Feature Completion Contract — CheckmaîtréX

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Applies to:** every feature in Phases 0–7  
**Status baseline:** all features `NOT STARTED` — no implementation started, no production changes  
**Preserved reference:** provider research D01-D59 and architecture deliverables domain-a … domain-y (read-only)

---

## 1. Purpose

This contract defines what "complete" means for each CheckmaîtréX feature and the status vocabulary used to report it. It is the single source of truth for feature completion across the fixed implementation sequence (Phase 0 → Phase 7). It is a preparation document; no feature is implemented or modified by it.

## 2. Status vocabulary

| Status | Definition | Evidence required to claim |
|--------|------------|----------------------------|
| `VERIFIED` | Feature implemented AND independently verified through testing, audit, or proof against its completion criteria. | Test results, audit script output, CI build pass, reviewer sign-off, preserved checkpoint SHA. |
| `IMPLEMENTED-NOT-VERIFIED` | Code exists for the feature, but end-to-end functionality is not certified. | Source present; explicit statement of what is uncertified; plan to reach VERIFIED. |
| `IN PROGRESS` | Work is actively underway on the feature. | Current branch/commit, owner, expected completion date. |
| `BLOCKED` | Feature cannot proceed due to an unresolved dependency, missing approval, or failed gate. | Blocker description, owner, unblock condition, gate reference. |
| `NOT APPLICABLE` | Item does not apply to this module, phase, or feature. | Reason recorded (e.g., "no auth UI in Phase 0"). |
| `NOT STARTED` | No work has begun; feature is approved to begin only after phase entry gate. | None required; this is the default baseline for all features in this mission. |

**Baseline for this mission:** every feature in Phases 0–7 is `NOT STARTED`. No feature may move to `IN PROGRESS` until its phase passes the architecture approval gate and its checkpoint is preserved.

## 3. Universal completion criteria

A feature may only be claimed `VERIFIED` when ALL applicable items below are satisfied:

### 3.1 Implementation
- [ ] Source code present and committed on the correct phase branch.
- [ ] TypeScript clean (`tsc -b` passes).
- [ ] Vite build passes (`npm run build`).
- [ ] Design baseline preserved: dark-only liquid glass, gold palette, preserved logo, Android-first responsive.

### 3.2 Verification
- [ ] Relevant audit/validation scripts pass (e.g., `validate-chess-corner`, `audit-daily-quotes`, `test-chess-corner-selector`).
- [ ] Accessibility checks pass (axe-clean target, landmarks, labels, focus).
- [ ] Responsive QA passed on Android-first breakpoint and up.
- [ ] No fabricated backend integrations or live data.

### 3.3 Governance
- [ ] Architecture approval gate passed for the feature's phase.
- [ ] Checkpoint preserved (commit SHA recorded; branch/tag snapshot).
- [ ] Owner approval recorded.
- [ ] No production changes; no provider account created/connected/activated.

### 3.4 Backend integration (where applicable)
- [ ] Frontend-backend integration checklist fully satisfied.
- [ ] Provider pre-integration checks satisfied (permanent free, no card, no overage).
- [ ] Server-side adapter only; no credentials in frontend.
- [ ] Quota monitoring and hard-stop behavior defined.
- [ ] Unit tests with mocked provider responses; integration tests against sandbox accounts only.

## 4. Per-phase completion criteria

### Phase 0 — Foundation (header/footer/shared)
- Header renders preserved logo, brand, six module navigation links, theme indicator, user-actions region on every route.
- Footer renders copyright, legal links, version, documentation references.
- Dark-only theme enforced; no light/system/auto switching.
- Accessibility and responsive checks pass.
- No provider secrets in header/footer.

### Phase 1 — Home
- Home page layout, daily Chess Quote (7-category rotation, localStorage no-repeat history, HTTPS source validation).
- Chess Corner libraries (facts/tips/history, five-cycle rotation, Asia/Manila date logic).
- `validate-chess-corner`, `audit-daily-quotes`, `test-chess-corner-selector` pass.

### Phase 2 — Play
- Play page layout; Standard, Bughouse, bot opponent, friend challenges, tournament system, coach, challenge-link routes.
- Client-side chess engine WASM (`chess_core.wasm`) used; no server-side engine.
- Responsive/behavior QA for all Play routes.

### Phase 3 — Puzzles
- Puzzles page layout; Battle, Turbo, Rush, theme categories, X-Streak modes.
- Level system, dashboard, history, theme detail/set/category routes.
- Responsive QA for all Puzzles routes.

### Phase 4 — Learn
- Learn page layout; course navigator; learning tools.
- Nine panel types: Achievements, Ask, Dashboard, Library, Masterclass, Notes, Opening Explorer, Practice, Quiz.
- Dictionary surface.
- Responsive QA for Learn routes and panels.

### Phase 5 — Watch
- Watch page layout; video/series cards; toolbar; preview modal; series navigation.
- Media source validity and playback QA (official embeds only; no scraping).
- Responsive QA for Watch routes.

### Phase 6 — More
- More page layout; more menu; settings page; legal center; account settings.
- Destination/action completeness audit.
- Responsive QA for More routes.

### Phase 7 — Full integration
- Shared features (Profile, Notifications, Search, Streak, Assistant) integrated with placeholder backend directories.
- Cross-module navigation and end-to-end flows.
- Backend contract readiness per integration checklist (no backend implemented).
- Build, type check, CI validation pass; no production deploy.

## 5. Status transition rules

| From → To | Condition |
|-----------|-----------|
| `NOT STARTED` → `IN PROGRESS` | Phase entry gate passed; checkpoint preserved; owner assigned. |
| `IN PROGRESS` → `VERIFIED` | All universal + per-phase criteria met; evidence attached; gate sign-off. |
| `IN PROGRESS` → `IMPLEMENTED-NOT-VERIFIED` | Code complete but verification criteria not yet satisfied. |
| `IN PROGRESS` → `BLOCKED` | Unresolved dependency or failed gate; blocker recorded. |
| `BLOCKED` → `IN PROGRESS` | Blocker resolved; gate re-passed. |
| `IMPLEMENTED-NOT-VERIFIED` → `VERIFIED` | Verification criteria satisfied. |
| Any → `NOT APPLICABLE` | Item does not apply; reason recorded. |

No status may skip `IN PROGRESS` except `NOT STARTED` → `NOT APPLICABLE`.

## 6. Contract governance

- This contract is owned by the backend engineer and reviewed by the architecture reviewer and product owner.
- Status changes are recorded in `FEATURE-IMPLEMENTATION-LEDGER.md` with commit SHA and date.
- No status change implies production deployment; production release remains owner-approved and gated.

## 7. Status summary

All features in Phases 0–7 are `NOT STARTED`. This contract defines the criteria but implements nothing.

---
*Contract only — no implementation started, no production changes.*