# DESIGN_DECISIONS.md

## Design System Direction

### Dark-Only Design
- **Decision:** Dark Theme ONLY.
- **Scope:** Entire application - no light mode, no system mode, no automatic theme switching.
- **Enforcement:** CSS-level enforcement; all page components designed for dark theme exclusively.
- **LocalStorage:** Theme preference stored as `cx-theme` with values `dark`, `light`, or `system`, but only `dark` is the rendered default and no auto-switching logic exists.

### Premium Dark Liquid Glass / Glassmorphism
- **Decision:** Premium Dark Liquid Glass direction (in-house CSS implementation).
- **Replaces:** Previous "simple-liquid-glass" approach (refactored in commit be8b2f05).
- **Key Visual Features:**
  - Gold opacity: 0.05 (global CSS `--cx-glass-opacity: 0.05`)
  - Blur: 1px (global CSS `--cx-glass-blur: 1px`)
  - Gold edges: `#A67C1E` and `#B38724` (gold outlines on glass surfaces)
  - Dark background base: `#101214` (root theme-color, also used in HomePage meta)
  - Light theme fallback: `#F3F1EB` (meta theme-color, not rendered)
- **Implementation:** Per-page CSS files (HomePage.css, PlayPage.css, etc.) and global.css implement the liquid glass aesthetic with gold accenting.

### Gold Brand Palette
- **Primary gold:** `#A67C1E`
- **Secondary gold:** `#B38724`
- **Usage:** Outlines, edges, highlights, borders, accent elements across all pages.
- **Consistency:** Gold color specifications repeated across multiple CSS files to ensure visual consistency (per audit findings).
- **Palette scope:** All gold-related CSS values should remain consistent with `#A67C1E` and `#B38724` as the authoritative gold tones.

### Official Logo Preservation
- **Asset:** `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png`
- **Requirement:** Preserve the original official logo asset exactly as-is.
- **Usage:** Displayed on application pages as the official CheckmaîtreX branding.
- **Format:** PNG format, must not be replaced, modified, or supplemented with alternative logos.

### Android-First Responsive Design
- **Decision:** Android-first responsive design requirement.
- **Approach:** Mobile-first CSS with Tailwind breakpoints.
- **Target Devices:** Android phones, iPhones, tablets, laptops, desktops.
- **Responsivity:** All six navigation modules (Home, Play, Puzzles, Learn, Watch, More) must render correctly across the device spectrum.
- **Status:** QA pending per IMPLEMENTATION-COVERAGE.md - "CSS/page files exist; Test Android, iPhone, tablet, laptop and desktop."

### Accessibility Requirements
- Per IMPLEMENTATION-COVERAGE.md: Functional QA should "Exercise all navigation, controls, empty/error states and persistence."
- Per IMPLEMENTATION-COVERAGE.md: Responsive QA should test "Android, iPhone, tablet, laptop and desktop."
- No certified accessibility audit completed (per IMPLEMENTATION-COVERAGE.md: "Security: Not certified by this inventory").
- No specific WCAG compliance claims made in any documentation.

### Design-System Constraints
- **Gold palette consistency:** All gold shades must use `#A67C1E` (primary) and `#B38724` (secondary) as the authoritative values.
- **Dark-only enforcement:** No CSS rules permitting light theme rendering.
- **Glass morphism foundation:** All glass effects derive from the in-house implementation (not the previous simple-liquid-glass approach).
- **Logo integrity:** The official CheckmaîtreX logo asset must not be modified or replaced.
- **Theme consistency:** All page CSS, meta tags, and LocalStorage theme preference must align with dark-only direction.

## Declined / Not Approved Design Directions

### Light Mode
- **Status:** NOT APPROVED - Explicitly decided against (Dark Theme ONLY decision).
- **Reference:** Design decision to preserve dark-only direction; no light mode implementation exists.

### System Theme Mode
- **Status:** NOT APPROVED - Explicitly decided against (Dark Theme ONLY decision).
- **Reference:** Theme preference LocalStorage `cx-theme` does not automatically sync with `prefers-color-scheme` for persistent mode.

### Automatic Theme Switching
- **Status:** NOT APPROVED - Explicitly decided against (Dark Theme ONLY decision).
- **Reference:** No automatic theme switching logic in any component or page.

### Simple Liquid Glass (Replaced by Premium Dark Liquid Glass)
- **Status:** SUPERSEDED - Replaced by in-house CSS glass implementation in commit be8b2f05.
- **Reference:** Commit be8b2f05 "refactor(ui): replace simple-liquid-glass with in-house CSS glass" formally superseded the earlier approach.

### Any Backend or Live Data Integration
- **Status:** NOT APPROVED - Explicitly decided against (see "Do not fabricate backend integrations or live data" decision).
- **Reference:** Production application is purely static frontend with no backend integrations.