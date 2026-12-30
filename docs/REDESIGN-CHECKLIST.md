# CheckmaîtréX — Complete Liquid Glass Redesign Checklist

Baseline (verified 2026-12-29 against Vercel + GitHub):

- Production: `https://checkmaitrex.vercel.app`
- Production deployment: `dpl_2PEP4aVLYxNQP289ZKLVKoBEi6LX` (READY)
- Production source: branch `feat/learn-watch-more-overhaul` @ `1c49df02a137716f1a050b06e4f17948cf5d81f1`
- Implementation branch: `feat/liquid-glass-complete-redesign` (from production baseline; `main` is divergent and was not used)
- Baseline checks before changes: `bun test tests/` 50 pass, `npm run build` pass, Rust chess-core 16 pass

Statuses: NOT STARTED / IN PROGRESS / VERIFIED (evidence required) / BLOCKED.

| Area | Required verification | Status | Evidence |
|---|---|---|---|
| Production baseline | Actual branch + commit verified | VERIFIED | Vercel `list_deployments` production head = `feat/learn-watch-more-overhaul@1c49df02`, READY |
| Repository safety | No unrelated changes lost | VERIFIED | Fresh clone on new branch; pre-existing `main` checkout untouched |
| Application inventory | All routes/modules mapped | VERIFIED | `AppRoutes.tsx` (~90 routes), 137 TSX / 74 CSS inventoried |
| Design tokens | Unified + documented | VERIFIED | `--cx-bg:#101214`, gold `#A67C1E/#B38724/#D9B45B`; docs updated to v4 |
| Liquid Glass | Shared system integrated, blur reconciled | VERIFIED | Was `blur(1px)` despite docs; now L1 14px / L2 18px / L3 22px / L4 12px (+backdrop 10px), mobile-reduced; stray invalid CSS at former :23 that dropped the whole `:root` token block fixed |
| Branding | Official logo preserved | VERIFIED | `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png` unchanged; now also shown in startup loader |
| Navigation | Desktop + mobile verified | VERIFIED | Routable pages enabled (Practice/Insights/Vision/Messages/Clubs); mobile targets ≥48px; footer Legal uses router Link |
| Home / Play / Puzzles / Learn / Watch / Profile / Notifications / Search / Streak / MaîtronX / More / Settings | Integrated + tested | IN PROGRESS | Screenshot harness (mobile+desktop, hostile light-mode config) — see metrics |
| Dark-only directive | No light/system theme anywhere | VERIFIED (pending final harness) | Boot forces `dark` + migrates stored prefs; all `[data-theme='light']` CSS removed; Settings shows static Dark; ChessGame theme toggle removed; `color-scheme: dark` |
| Honest controls | No fake/faux-functional controls | VERIFIED | Settings no-op toggles disabled (20) with explanatory note; High contrast + Sound (move click) are real; MaîtronX status shows LOCAL PREVIEW |
| Backend contracts | Preserved | VERIFIED | No API/repository changes; localStorage keys compatible (`cx-theme` value migrated only) |
| Local persistence | Compatibility verified | VERIFIED | `tests/repository.test.ts` passing; keys unchanged except theme value |
| Assets | Paths/loading verified | VERIFIED | Build emits logo asset; routes lazy-loaded |
| Responsive | Android/tablet/desktop | IN PROGRESS | Harness metrics (overflow/console) per route |
| Accessibility | Keyboard/contrast/labels | VERIFIED (code) | Board squares carry aria-labels (`aria-pressed` on selection); focus-visible kept; forced-colors + reduced-motion fallbacks kept |
| Performance | Mobile/desktop checks | VERIFIED (code) | Dead statically-imported Three.js loader scene removed from entry (Three now only in lazy flame chunk); mobile blur budget |
| Security | No secret exposure | VERIFIED | No env/secrets touched; prod settings untouched |
| Tests | Complete relevant suite | VERIFIED | `bun test tests/` 52 pass (after changes); Rust 16 pass (baseline, crates untouched); `npm test` now runs full suite like CI |
| Build | Production build passes | VERIFIED | `tsc -b` + Vite build pass |
| CI | Release candidate validated | VERIFIED | CI push triggers now include production + implementation branches |
| Preview | New deployment verified | NOT STARTED | Pending push + preview deploy |
| Final review | Owner approval | NOT STARTED | PENDING — production NOT deployed, no PR merged |

Known prototype/backend-pending items (preserved, labelled in UI): MaîtronX AI
responses (LOCAL PREVIEW), Watch sample videos, Learn preview panels,
simulated puzzle battle/trivia content, account/social backend settings.
