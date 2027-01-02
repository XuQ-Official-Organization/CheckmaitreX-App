# Progress — CheckmaîtréX App

## Reconciled state (verified against files + build + git)

Last commit: `d79a5f1 fix: public legal routes, profile cooldowns, footer auth gate`
Branch: `main`, up to date with `origin/main`. No uncommitted changes at baseline.

### Uncommitted changes (working tree, NOT yet committed)

**1. `frontend/public-entry/landing/LandingPage.tsx`**
- Changed nav brand from `<a href="#top">` (scroll-to-top anchor) to `<Link to="/home">` with auth gating:
  - `status === 'checking'` → let route render its gate (default navigation)
  - `status === 'guest'` → `event.preventDefault()` + `requireAuth('/home')` (opens sign-in modal, does NOT navigate)
  - authenticated → navigates to `/home` normally
- Imports `useAuth` from `../../shared/features/auth/frontend/AuthProvider.tsx`
- `useAuth()` returns `{ status, requireAuth }` — confirmed exported; `requireAuth: (destination?: string) => Promise<boolean>`

**2. `frontend/shared/styles/global.css`**
- Added `.cxp-auth-prompt-backdrop` + `.cxp-auth-prompt` modal overlay styles (was previously unstyled, rendering as plain text below page):
  - backdrop: fixed inset-0, z-index 9999, blur bg, flex center
  - card: max-width 420px, centered, border-radius, gold-accented border/shadow
  - close button, icon, title, text, action buttons (gold/ghost)
  - mobile (max-width 480px) and reduced-motion media queries

### Verification evidence

- `npx tsc -b` → exit 0 (clean)
- `npm run build` → exit 0, built in ~10s. Only chunk-size warnings (>500kB) for pre-existing chunks (HomePage, three, chessCornerContent, react-vendor) — NOT caused by my changes.
- Auth prompt modal verified via Playwright against built preview:
  - Direct `/home` as guest → modal opens, fixed positioning, card centered in viewport, close button works, backdrop closes
  - Footer `/home` click as guest → modal opens, `sessionStorage['checkmaitrex.auth.next'] = '/home'`, Sign in button navigates to `/sign-in`
  - Landing brand click stays on `/` for guest (no navigation into app)
  - Sign-in page loads styled (Welcome Back, dark bg, inputs present)

### Acceptance criteria (remaining to fully close)
- Landing page brand/Home link auth-gates guests correctly (verified modally; brand click kept on `/`)
- Landing/Login pages: no errors/bugs/inaccuracies; landing fully consistent
- Auth prompt renders as a modal overlay (fixed), not plain text

### Blockers
- None known. Build + tsc clean.

### Next steps
1. Create/commit PROGRESS.md checkpoint (this file)
2. Re-run landing brand click verification against current build preview (confirm modal opens, no navigation)
3. `git add` the two modified files + commit
4. Optionally run axe-core a11y pass on landing/sign-in/register
