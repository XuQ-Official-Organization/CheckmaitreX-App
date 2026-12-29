# Implementation Dependency Matrix — CheckmaîtréX

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Fixed sequence:** Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7  
**Status baseline:** all features `NOT STARTED` — no implementation started, no production changes  
**Preserved reference:** provider research D01-D59 and architecture deliverables domain-a … domain-y (read-only)

---

## 1. Purpose

Map the dependencies between features and phases so that no phase begins implementation before its prerequisites are satisfied. This is a preparation document; no dependency is implemented or activated by it.

## 2. Phase-level dependency matrix

| Phase | Name | Depends on (must be gate-passed + checkpoint-preserved) | Enables |
|-------|------|--------------------------------------------------------|---------|
| Phase 0 | Foundation (header/footer/shared) | None (Phase 0 entry) | Phase 1 |
| Phase 1 | Home | Phase 0 | Phase 2 |
| Phase 2 | Play | Phase 1 | Phase 3 |
| Phase 3 | Puzzles | Phase 2 | Phase 4 |
| Phase 4 | Learn | Phase 3 | Phase 5 |
| Phase 5 | Watch | Phase 4 | Phase 6 |
| Phase 6 | More | Phase 5 | Phase 7 |
| Phase 7 | Full integration | Phase 6 | None (final phase) |

**Rule:** the sequence is fixed and linear. No phase may be implemented out of order. No phase may skip its architecture approval gate (`ARCHITECTURE-APPROVAL-GATE.md`) or checkpoint preservation (`CHECKPOINT-AND-PROGRESS-PRESERVATION.md`).

## 3. Cross-feature dependency matrix

| Feature ID | Feature | Phase | Depends on | Status |
|------------|---------|-------|------------|--------|
| P0-01 | Application header | 0 | None | NOT STARTED |
| P0-02 | Application footer | 0 | None | NOT STARTED |
| P0-03 | Shared navigation shell | 0 | P0-01 | NOT STARTED |
| P0-04 | Theme system (dark-only) | 0 | None | NOT STARTED |
| P0-05 | Shared UI primitives | 0 | P0-04 | NOT STARTED |
| P0-06 | Error and empty states | 0 | P0-05 | NOT STARTED |
| P0-07 | Accessibility foundation | 0 | P0-05 | NOT STARTED |
| P1-01 | Home page layout | 1 | P0-07 | NOT STARTED |
| P1-02 | Daily Chess Quote | 1 | P0-07 | NOT STARTED |
| P1-03 | Chess Corner libraries | 1 | P0-07 | NOT STARTED |
| P1-04 | Home content assembly | 1 | P1-01, P1-02, P1-03 | NOT STARTED |
| P1-05 | Home responsiveness | 1 | P1-04 | NOT STARTED |
| P1-06 | Home build validation | 1 | P1-05 | NOT STARTED |
| P2-01 | Play page layout | 2 | P1-06 | NOT STARTED |
| P2-02 | Standard game mode | 2 | P2-01 | NOT STARTED |
| P2-03 | Bughouse mode | 2 | P2-01 | NOT STARTED |
| P2-04 | Bot opponent | 2 | P2-02 | NOT STARTED |
| P2-05 | Friend challenges | 2 | P2-01 | NOT STARTED |
| P2-06 | Tournament system | 2 | P2-01 | NOT STARTED |
| P2-07 | Coach feature | 2 | P2-01 | NOT STARTED |
| P2-08 | Play persistence readiness | 2 | P2-07 | NOT STARTED |
| P2-09 | Play responsiveness and QA | 2 | P2-08 | NOT STARTED |
| P3-01 | Puzzles page layout | 3 | P2-09 | NOT STARTED |
| P3-02 | Puzzle modes | 3 | P3-01 | NOT STARTED |
| P3-03 | Level system | 3 | P3-02 | NOT STARTED |
| P3-04 | Puzzle dashboard/history | 3 | P3-03 | NOT STARTED |
| P3-05 | Puzzle data integration | 3 | P3-04 | NOT STARTED |
| P3-06 | Puzzles responsiveness and QA | 3 | P3-05 | NOT STARTED |
| P4-01 | Learn page layout | 4 | P3-06 | NOT STARTED |
| P4-02 | Course navigator | 4 | P4-01 | NOT STARTED |
| P4-03 | Nine panel types | 4 | P4-02 | NOT STARTED |
| P4-04 | Dictionary | 4 | P4-03 | NOT STARTED |
| P4-05 | Learn panel persistence | 4 | P4-04 | NOT STARTED |
| P4-06 | Learn responsiveness and QA | 4 | P4-05 | NOT STARTED |
| P5-01 | Watch page layout | 5 | P4-06 | NOT STARTED |
| P5-02 | Video/series cards | 5 | P5-01 | NOT STARTED |
| P5-03 | Toolbar and preview modal | 5 | P5-02 | NOT STARTED |
| P5-04 | Series navigation | 5 | P5-03 | NOT STARTED |
| P5-05 | Media source validity | 5 | P5-04 | NOT STARTED |
| P5-06 | Watch responsiveness and QA | 5 | P5-05 | NOT STARTED |
| P6-01 | More page layout | 6 | P5-06 | NOT STARTED |
| P6-02 | Settings page | 6 | P6-01 | NOT STARTED |
| P6-03 | Legal center | 6 | P6-01 | NOT STARTED |
| P6-04 | Account settings | 6 | P6-03 | NOT STARTED |
| P6-05 | Destination/action completeness | 6 | P6-04 | NOT STARTED |
| P6-06 | More responsiveness and QA | 6 | P6-05 | NOT STARTED |
| P7-01 | Shared features integration | 7 | P6-06 | NOT STARTED |
| P7-02 | Cross-module navigation | 7 | P7-01 | NOT STARTED |
| P7-03 | End-to-end flows | 7 | P7-02 | NOT STARTED |
| P7-04 | Backend contract readiness | 7 | P7-03 | NOT STARTED |
| P7-05 | Production-readiness verification | 7 | P7-04 | NOT STARTED |

## 4. Shared-feature dependency notes

Shared features (Profile, Notifications, Search, Streak, Assistant) have backend placeholder directories (`.gitkeep` only) and depend on Phase 7 shared-features integration before any backend contract is prepared. Their frontend source structures exist but data integration is not certified; they do not block module phases but must be resolved before Phase 7 `VERIFIED`.

## 5. Provider and architecture dependencies

- Provider integrations depend on the free-tier-only policy and pre-integration checks in `FRONTEND-BACKEND-INTEGRATION-CHECKLIST.md` (no provider connected).
- Architecture dependencies reference domain-a … domain-y deliverables (read-only); no architecture deliverable is modified by this matrix.
- The unresolved backup/restore gap (PROVIDER-REGISTRY.md §8) is a dependency for production readiness but not for phase implementation; it remains `NOT STARTED` / unresolved.

## 6. Dependency validation gate

Before any feature moves `NOT STARTED` → `IN PROGRESS`:
- [ ] All features listed in "Depends on" are `VERIFIED` or `NOT APPLICABLE`.
- [ ] The parent phase's architecture approval gate has passed.
- [ ] The parent phase's checkpoint is preserved.
- [ ] Owner approval recorded.

## 7. Status summary

All features across all phases are `NOT STARTED`. No dependency is implemented or activated. This matrix governs sequencing only.

---
*Matrix only — no implementation started, no production changes.*