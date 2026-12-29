# Application Header and Footer Specification — CheckmaîtréX

**Phase:** Phase 0 — Foundation (header/footer/shared)  
**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Preparation branch:** `docs/backend-provider-preparation`  
**Status:** specification only — no implementation started, no production changes  
**Preserved reference:** provider research D01-D59 and architecture deliverables domain-a … domain-y (read-only)

---

## 1. Purpose

Specify the application header and footer for Phase 0 Foundation. The header and footer form the persistent shell shared by all six navigation modules (Home, Play, Puzzles, Learn, Watch, More) and the five shared features (Profile, Notifications, Search, Streak, Assistant). This document is a preparation specification; no component, style, or route is implemented or modified by it.

## 2. Design baseline (preserved, not created)

The following existing approved design decisions apply and must not be altered by this specification:

- **Dark theme only.** No light mode, no system mode, no automatic theme switching. Theme preference stored in `localStorage` as `cx-theme` (`dark`, `light`, or `system`); the application enforces dark exclusively.
- **Premium dark liquid glass / glassmorphism.** In-house CSS glass implementation (replacing simple-liquid-glass), gold opacity 0.05, blur 1px, gold edges.
- **Gold brand palette.** Primary gold `#A67C1E`, secondary gold `#B38724`, used for outlines, edges, highlights, borders.
- **Original logo preserved.** Asset `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png` (also `favicon.png` at root) must be preserved exactly as-is.
- **Android-first responsive.** Mobile-first CSS with Tailwind breakpoints; tested across phones, tablets, laptops, desktops.
- **Accessibility.** Landmarks, labels, keyboard navigation, focus management per existing a11y practice (axe-clean target).

## 3. Application header

### 3.1 Placement and persistence

The header is persistent (sticky/fixed top shell) and rendered on every route of all six modules and shared features.

### 3.2 Header contents (left to right)

| Region | Element | Specification | Status |
|--------|---------|---------------|--------|
| Header start | CheckmaîtréX logo | Preserved original logo asset; links to Home route; `alt` text per a11y | NOT STARTED |
| Header start | Brand wordmark | "CheckmaîtréX" text adjacent to logo, gold accent | NOT STARTED |
| Header center | Primary navigation | Six module links: Home, Play, Puzzles, Learn, Watch, More; active route highlighted | NOT STARTED |
| Header center | Navigation behavior | Keyboard navigable, focus visible, ARIA landmarks (`<nav>`), current-page `aria-current` | NOT STARTED |
| Header end | Theme indicator | Dark-only theme badge/indicator; no light/system toggle UI | NOT STARTED |
| Header end | User actions | Reserved area for future auth/profile actions (not implemented in this phase) | NOT STARTED |
| Header end | Overflow/menu | Responsive menu trigger for narrow viewports (Android-first) | NOT STARTED |

### 3.3 Header constraints

- No user authentication UI is implemented in Phase 0; the user-actions region is reserved and marked NOT APPLICABLE until auth scope is approved.
- The header must not reference or connect any provider; no provider secrets, keys, or endpoints appear in the header.
- Header height, spacing, and glass treatment follow the liquid glass design tokens; gold edge accents applied per brand palette.

## 4. Application footer

### 4.1 Placement and persistence

The footer is rendered at the bottom of every route, below module content, and remains visible on short pages via layout flow (not necessarily fixed).

### 4.2 Footer contents

| Region | Element | Specification | Status |
|--------|---------|---------------|--------|
| Footer start | Brand attribution | CheckmaîtréX brand name and preserved logo mark (small) | NOT STARTED |
| Footer start | Copyright | Copyright line with current year | NOT STARTED |
| Footer middle | Legal links | Legal center, terms, privacy, consent/retention links (More module targets) | NOT STARTED |
| Footer middle | Version/build | Application version and build reference (read-only, no deploy metadata) | NOT STARTED |
| Footer end | Architecture/provider references | Links to `docs/backend-preparation/PROVIDER-REGISTRY.md` and architecture deliverables (documentation only) | NOT STARTED |
| Footer end | Accessibility statement | Link to accessibility conformance information | NOT STARTED |

### 4.3 Footer constraints

- Footer links point to documentation or future More-module pages; no live data, no provider integration.
- Footer uses dark liquid glass treatment consistent with the header.
- No social tracking scripts, no third-party widgets, no provider SDKs in the footer.

## 5. Shared shell components (Phase 0 foundation)

| Component | Specification | Status |
|-----------|---------------|--------|
| Shell layout | Outer layout composing header + main (route outlet) + footer | NOT STARTED |
| Route outlet | `AppRoutes.tsx` mapping preserved; header/footer wrap all routes | NOT STARTED |
| Active-route indicator | Navigation link highlights current route | NOT STARTED |
| Glass shell surface | Liquid glass background, blur, gold edge, dark theme | NOT STARTED |
| Responsive breakpoint | Android-first mobile layout; header/footer adapt by Tailwind breakpoint | NOT STARTED |
| Empty/error shell | Shared empty-state and error-state surfaces within main | NOT STARTED |

## 6. Responsive and accessibility requirements

- Header and footer must be usable on Android phones first, then iPhones, tablets, laptops, desktops.
- All interactive header/footer controls are keyboard accessible with visible focus.
- ARIA labels on logo, navigation, theme indicator, and menu trigger.
- Color contrast meets the existing gold-on-dark palette requirements (axe-clean).
- No automatic motion; respects reduced-motion preference.

## 7. Verification and gate criteria

Before Phase 0 exits to Phase 1:

- [ ] Header renders the preserved logo, brand, six module navigation links, theme indicator, and user-actions region on every route.
- [ ] Footer renders copyright, legal links, version, and documentation references.
- [ ] Dark-only theme enforced; no light/system/auto switching present.
- [ ] Header/footer pass existing a11y checks (landmarks, labels, focus).
- [ ] Responsive layout verified on Android-first breakpoint and up.
- [ ] No provider secrets, keys, or endpoints in header/footer source.
- [ ] Architecture approval gate passed for Phase 0; checkpoint preserved.

## 8. Status summary

All header/footer/shared-shell features above are `NOT STARTED`. This specification does not implement any of them. Existing provider research (D01-D59) and the 25 architecture deliverables (domain-a … domain-y) are preserved unchanged.

---
*Specification only — no implementation started, no production changes.*