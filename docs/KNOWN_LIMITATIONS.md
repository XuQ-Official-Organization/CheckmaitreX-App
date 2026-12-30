# KNOWN_LIMITATIONS.md

## Existing Defects

### No Backend/API Implementation
- All seven backend directories (Home, Play, Puzzles, Shared Assistant, Shared Profile, Shared Search, Shared Streak) contain only `.gitkeep` placeholder markers.
- No API contracts, no authentication, no persistence, no authorization, no migrations, no external integrations.
- This is a verified defect - the application has no runtime backend capability.

### Theme System Limitations
- LocalStorage `cx-theme` preference does not persist across sessions without LocalStorage.
- No server-side theme state - theme preference is client-side only.
- No automatic sync with `prefers-color-scheme` for persistent mode.
- "Light" and "system" LocalStorage values exist but are never rendered (dark-only enforcement).

### Content Update Requires Redeploy
- All content (daily quotes, chess corner data) is bundled at build time.
- Updating quotes or chess data requires rebuild and redeployment.
- No CMS, no runtime content management, no database-backed content.

### Responsiveness Gaps
- Per IMPLEMENTATION-COVERAGE.md: Responsive QA is pending across device categories.
- Specifically: "Test Android, iPhone, tablet, laptop and desktop."
- No automated responsive test suite.

### Functional QA Gaps
- Per IMPLEMENTATION-COVERAGE.md: "Functional QA: Routes/components exist; Exercise all navigation, controls, empty/error states and persistence."
- End-to-end navigation not exhaustively tested.
- Empty/error state handling not certified.
- Persistence behavior (localStorage, etc.) not fully verified.

### Security Uncertified
- Per IMPLEMENTATION-COVERAGE.md: "Security: Not certified by this inventory."
- No AuthN/AuthZ assessment.
- No input validation review.
- No abuse controls, privacy assessment, or secrets review.

### TypeScript/CI Verification
- "Confirm latest branch CI result" per IMPLEMENTATION-COVERAGE.md - not independently verified.
- Build script `npm run build` invokes multiple checks but last CI result is unconfirmed.

### Chess Corner Data Completeness
- Current counts: 398 facts, 932 tips, 197 history entries.
- Targets: 10,000 facts, 10,000 tips, 1,500 history entries.
- Large gap between current and target - content expansion required.

### Puzzle Data and Progression
- Puzzle modes exist in source but scoring, progression, and persistence not certified.
- No backend for puzzle game state or results.

### Learn Module Panel Completeness
- 9 panel types defined but panel completeness and persistence not certified.
- Some panels may have placeholder or incomplete implementations.

### Watch Module Media Validity
- Video/series cards exist but media source validity and playback QA pending.
- No certified playback functionality.

### Tournament and Multiplayer Persistence
- Tournament system, friend challenges, and multiplayer modes exist.
- Live gameplay, persistence, and multiplayer backend not certified.

## Known Limitations (Incomplete Integrations)

### Daily Editorial Content
- JSON files bundled at build time - no runtime content management.
- Content expansion requires rebuild and redeploy.

### Chess Corner Content Rotation
- Five-cycle rotation guaranteed but library sizes are small relative to targets (398/10000 facts, 932/10000 tips, 197/1500 history).
- Rotation logic is client-side only.

### Profile Features
- Avatar/cover selection, visibility settings, title application - no backend persistence.
- Achievement display has no integration with backend services.

### Search Functionality
- Search page source present but no data backend.
- No search query processing or result rendering with real data.

### Notification System
- Notification page source present but no backend integration for sending/receiving notifications.

### Streak Tracking
- Streak badge component present but no backend tracking of user streaks.

### Assistant AI Integration
- MaitronX AI assistant page present but no backend AI service integration.
- Client-side only - no API calls to AI provider.

## Failed or Unavailable Functionality

### GitHub Pages Deployment
- Previously deployed to GitHub Pages.
- Discontinued in favor of Vercel-only deployment (commit `2dab00b4`: "Remove GitHub Pages workflow and dev-changes branch (Vercel-only deployment)").
- GitHub Pages workflow removed from `.github/workflows/`.

### Any Backend Runtime
- No Node.js runtime, no Python runtime, no database, no server-side anything in production deployment.
- Vercel deployment is purely static.

### Light Mode Rendering
- No light mode CSS or UI implementation exists in the source tree.
- All page designs, CSS, and meta tags are dark-themed only.

### System Mode Support
- No code to sync theme with `prefers-color-scheme` media query for persistent mode.
- Theme preference is static LocalStorage value.

### Automatic Theme Switching
- No logic to automatically switch themes based on time of day, user preference changes, or system settings.

### Database-Backed Content Management
- No database of any kind in the deployment.
- Content management via Git repository and rebuilds only.

### Real-Time Features
- No WebSocket, long-polling, or real-time communication capabilities.
- All functionality is request-response or client-side only.

## Unverified Production Behavior

### Any Feature Not Yet Audited
- Per IMPLEMENTATION-COVERAGE.md: "Do not mark a feature complete based only on a rendered page."
- Any feature without explicit audit script validation or CI check.
- Any feature where the implementation has not been exercised end-to-end.

### Production Deployment Without Approval
- Per IMPLEMENTATION-COVERAGE.md s.3, 5, 6: No merge, production deployment, or destructive edit without explicit approval.
- Any feature merged or deployed without following the approval process.

### Cross-Temporal Behavior
- Daily quote behavior across date changes (rollover at midnight Asia/Manila).
- Chess Corner five-cycle rotation across month/year boundaries.
- DST transition behavior (verified by test script but not in production deployment audit).

### Third-Party Resource Availability
- External HTTPS source URLs for daily quotes and chess corner data - availability unverified.
- Chess WASM module loading under network restrictions.
- Favicon and asset path resolution in different deployment contexts.