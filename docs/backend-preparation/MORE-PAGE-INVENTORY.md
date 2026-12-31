# More Page Inventory — Complete Destination, Action, Setting and Related-Feature Map

**Repository:** `XuQ-Official-Organization/CheckmaitreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Baseline HEAD before remediation edits:** `164bcf3e87864ca001bc2aab1f507060b0108f08`  
**Inventory date:** 2026-12-30  
**Status:** Documentation/inventory only. No application implementation, no commit/push, no staging/production change, no provider activation, no secret change.

---

## 1. Purpose and scope

This inventory completes the More Page audit that the four roadmap entries P6-01…P6-04 do not cover. It enumerates every planned More destination, action, setting and related feature found in documentation, source structure and routes; maps each to frontend, backend, database, APIs, integrations, security, testing and verification; and records what must be preserved, what is preview-only/blocked, and what remains an implementation gap.

**Key correction:** P6-01…P6-04 are only four of many More capabilities. They are not assumed complete. P6-05 is the completeness audit that must consume this inventory. No existing functionality is removed or reparented; disabled/coming-soon, preview-only and legacy/blocked items are inventoried explicitly.

**Evidence inspected:**

- `frontend/more/frontend/pages/MorePage.tsx`
- `frontend/more/frontend/pages/SettingsPage.tsx`
- `frontend/more/frontend/pages/AccountSettingsPage.tsx`
- `frontend/more/frontend/pages/LegalCenterPage.tsx`
- `frontend/app/routing/AppRoutes.tsx`
- `frontend/shared/data/repository.ts`
- `frontend/app/main.tsx` (theme initialization)
- `docs/backend-preparation/FEATURE-BY-FEATURE-IMPLEMENTATION-ROADMAP.md`
- `docs/backend-preparation/FEATURE-IMPLEMENTATION-LEDGER.md`
- `docs/backend-preparation/FEATURE-COMPLETION-CONTRACT.md`
- `docs/backend-preparation/IMPLEMENTATION-DEPENDENCY-MATRIX.md`

**Current reality:** the frontend is a local-first/preview build. Backend directories are `.gitkeep` placeholders; there is no runtime API, no hosted database, no authentication, no provider integration and no live account. Account/security/delete actions are intentionally disabled behind informational dialogs. The More Page itself is a navigation/showcase UI, not a completed settings backend.

---

## 2. Status and verification vocabulary

| Term | Meaning |
|---|---|
| **Available route** | Route exists and renders; behavior may still be preview-only. |
| **Preview-only** | UI exists but backend/auth/database integration does not; actions show informational dialogs or do not persist server-side. |
| **Coming soon / disabled** | MorePage card is disabled; no route/implementation exists. |
| **Legacy / blocked** | Control exists only as legacy behavior (for example the Light/System theme selector) and must not be honored or reintroduced under the dark-only policy. |
| **Draft legal** | Legal document is a preliminary draft, not effective/approved. |
| **NOT VERIFIED** | No automated/e2e/responsive/a11y/security verification has been recorded for this item. |
| **VERIFIED** | Implemented and independently verified with evidence; none of the More items is VERIFIED in this documentation mission. |

---

## 3. Route inventory (More-related and reachable)

| Route | Component | Purpose | Notes |
|---|---|---|---|
| `/more` | `MorePage` | More hub with 4 sections / 23 items | 7 cards navigate; 16 disabled/coming-soon |
| `/settings` | `SettingsPage` | Preferences hub with 7 categories | Account, Appearance, Gameplay, Notifications, Privacy & Safety, Accessibility, About |
| `/settings/account` | `AccountSettingsPage` | Account profile/security/recovery/membership/control preview | All sensitive actions are preview/dialog-only |
| `/legal` | `LegalCenterPage` | Legal document list and 11 drafts | Draft, not effective |
| `/terms` | `LegalCenterPage` | Alias → Terms of Service | Alias handled in `routeAliases` |
| `/privacy` | `LegalCenterPage` | Alias → Privacy Policy | Alias |
| `/cookies` | `LegalCenterPage` | Alias → Cookie Policy | Alias |
| `/copyright` | `LegalCenterPage` | Alias → Copyright and IP Policy | Alias |
| `/licenses` | `LegalCenterPage` | Alias → Open-Source Licenses / Third-Party Notices | Alias |
| `/community-guidelines` | `LegalCenterPage` | Alias → Community Guidelines | Alias |
| `/fair-play` | `LegalCenterPage` | Alias → Fair Play Policy | Alias |
| `/child-safety` | `LegalCenterPage` | Alias → Children's Privacy and Safety Policy | Alias |
| `/membership-terms` | `LegalCenterPage` | Alias → Membership Terms | Alias |
| `/refund-policy` | `LegalCenterPage` | Alias → Refund and Cancellation Policy | Alias |
| `/ai-policy` | `LegalCenterPage` | Alias → AI Usage Policy | Alias |
| `/corporate` | `Navigate` | Redirect to `/more` | Preserve existing redirect |
| `/liquid-glass-lab` | `LiquidGlassLabPage` | Design lab linked from Settings → Appearance | Related More/settings destination; not a More card |
| `/profile` | `ProfilePage` | Profile target for More "Profile" | Shared feature preview |
| `/profile/edit` | `EditProfilePage` | Edit profile target | Shared feature preview |
| `/profile/ratings` | `ProfileRatingsPage` | Stats target for More "Stats" | Shared feature preview |
| `/profile/achievements` | `ProfileAchievementsPage` | Achievements target for More "Achievements" | Shared feature preview |
| `/profile/friends` | `ProfileFriendsPage` | Friends target for More "Friends" | Shared feature preview |
| `/notifications` | `NotificationsPage` | Notifications target for Settings "Notifications" | Shared feature |
| `/search` | `SearchPage` | Search related feature | Shared feature |
| `/streak` | `StreakPage` | Streak related feature | Shared feature |
| `/maitronx` | `MaitronXPage` | Assistant/MaitronX related feature | Shared feature |
| `/play/local` | `LocalGamePage` | Gameplay target from Settings | Play module |
| `/play/tournaments` | `PlayTournamentsPage` | Tournaments target from More | Play module |
| `/legal/:slug` | — | Component supports `initialSlug` and `/legal/:slug`, **but AppRoutes does not define this route** | Implementation gap: direct `/legal/<slug>` currently resolves to the list/404 behavior; use the aliases above unless the route is added in an owner-approved implementation |

**Route-alias note:** `LegalCenterPage` maps `/terms`, `/privacy`, `/cookies`, `/copyright`, `/licenses`, `/community-guidelines`, `/fair-play`, `/child-safety`, `/membership-terms`, `/refund-policy`, and `/ai-policy` to their document slugs. It also computes a slug from the last path segment and accepts an `initialSlug` prop, but the app router only declares `/legal` and the aliases above; `/legal/:slug` is not declared.

---

## 4. MorePage item inventory (23 items, 4 sections)

Mapping columns: Frontend / Backend / Database / APIs / Integrations / Security / Testing / Verification.

| # | Section | Item | Description / path status | Frontend | Backend | Database | APIs | Integrations | Security | Testing | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Play & Improve | Analysis | Review/analyze positions; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control; no auth/secrets | Disabled-state/route smoke; a11y | Coming soon — NOT VERIFIED |
| 2 | Play & Improve | Explorer | Openings/positions; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 3 | Play & Improve | Practice | Focused training; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 4 | Play & Improve | Insights | Playing patterns; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 5 | Play & Improve | Vision | Chessboard awareness; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 6 | Play & Improve | Solo Chess | Individual challenges; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 7 | Competition & Community | Events | Upcoming chess events; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 8 | Competition & Community | Tournaments | `/play/tournaments` | `MorePage.tsx` card → `PlayTournamentsPage` | placeholder `.gitkeep` only | none | none | none | Public/preview route; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| 9 | Competition & Community | Leaderboard | Rankings; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 10 | Competition & Community | Friends | `/profile/friends` | `MorePage.tsx` card → `ProfileFriendsPage` | placeholder `.gitkeep` only | `cx-profile-preview` (local preview) | none | none | Preview-only; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| 11 | Competition & Community | Messages | Player communication; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 12 | Competition & Community | Forums | Chess discussions; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 13 | Competition & Community | Clubs & Teams | Communities; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 14 | Media & Information | Articles | Chess articles/guides; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 15 | Media & Information | News | Chess news; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 16 | Media & Information | Downloads | Chess resources; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 17 | Media & Information | Help Center | Help/platform info; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 18 | Media & Information | Legal Center | `/legal` | `MorePage.tsx` card → `LegalCenterPage` | placeholder | none | none | none | Draft legal; public/preview; no auth | Route smoke; draft banner; responsive; a11y | Preview/draft — NOT VERIFIED |
| 19 | Your Account | Membership | Membership; no route | `MorePage.tsx` card (disabled) | none | none | none | none | Disabled control | Disabled-state/route smoke | Coming soon — NOT VERIFIED |
| 20 | Your Account | Profile | `/profile` | `MorePage.tsx` card → `ProfilePage` | placeholder `.gitkeep` only | `cx-profile-preview` (local preview) | none | none | Preview-only; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| 21 | Your Account | Stats | `/profile/ratings` | `MorePage.tsx` card → `ProfileRatingsPage` | placeholder `.gitkeep` only | `cx-profile-preview` (local preview) | none | none | Preview-only; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| 22 | Your Account | Achievements | `/profile/achievements` | `MorePage.tsx` card → `ProfileAchievementsPage` | placeholder `.gitkeep` only | `cx-profile-preview` (local preview) | none | none | Preview-only; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| 23 | Your Account | Settings | `/settings` | `MorePage.tsx` card → `SettingsPage` | placeholder `.gitkeep` only | `cx-theme`, `cx-board-theme`, `cx-motion` (local preferences) | none | none | Local-only; legacy theme control blocked | Route smoke; settings behavior; responsive; a11y | Preview — NOT VERIFIED |

**Summary:** 23 cards; 7 available routes (items 8, 10, 18, 20, 21, 22, 23); 16 disabled/coming-soon (items 1–7, 9, 11–17, 19). No item is verified.

---

## 5. Settings, account and legal inventory with integration mapping

### 5.1 SettingsPage categories and controls

| Area | Control/action | Target/behavior | Frontend | Backend | Database | APIs | Integrations | Security | Testing | Verification |
|---|---|---|---|---|---|---|---|---|---|---|
| Settings hub | 7 category cards | Account → `/settings/account`; Appearance expands; Gameplay → `/play/local`; Notifications → `/notifications`; Privacy & Safety expands; Accessibility expands; About → `/legal` | `SettingsPage.tsx` | placeholder `.gitkeep` | local preference keys only | none | none | Local-only; no auth | Route/navigation smoke; responsive; a11y | Preview — NOT VERIFIED |
| Account | Open Account Settings | `/settings/account` | `SettingsPage.tsx` → `AccountSettingsPage` | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Appearance | Theme selector | Dark/Light/System; legacy light/system blocked/non-normative; canonical dark-only | `SettingsPage.tsx` `initialThemeChoice`/`applyTheme` | none | `cx-theme` (legacy; must be quarantined/migrated to dark) | none | none | Legacy/blocked; no light/system/auto UI | Theme resolution test (must stay dark); legacy-value quarantine test | NOT VERIFIED — legacy control must be removed/disabled in owner-approved implementation |
| Appearance | Chessboard theme | Classic warm / Midnight / Forest | `SettingsPage.tsx` `applyBoardTheme` | none | `cx-board-theme` | none | none | Local preference | Persistence/applied-theme test | NOT VERIFIED |
| Appearance | Glass quality | Read-only auto-detected low/medium/high | `SettingsPage.tsx` | none | none | none | none | Local device hint | Display/responsive check | NOT VERIFIED |
| Appearance | Open Liquid Glass lab | `/liquid-glass-lab` | `SettingsPage.tsx` → `LiquidGlassLabPage` | placeholder | none | none | none | Public/preview | Route smoke; interaction verification | Preview — NOT VERIFIED |
| Gameplay | Play locally | `/play/local` | `SettingsPage.tsx` → `LocalGamePage` | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Notifications | Notifications | `/notifications` | `SettingsPage.tsx` → `NotificationsPage` | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Privacy & Safety | Export my data (JSON) | Download `checkmaitrex-data.json` via `repository().exportAll()` | `SettingsPage.tsx` | none | reads `cx-data-schema-v1`, `cx-game-history-v1`, `cx-puzzle-progress-v1`, `cx-watch-later-v1`, preferences | none | none | Client-side only; no secrets; export includes preferences | Export/parse test; file download; a11y | NOT VERIFIED |
| Privacy & Safety | Import data file | Parse JSON, `repository().importAll`, report counts | `SettingsPage.tsx` | none | writes local repository keys | none | none | Client-side; validate/sanitize; malformed-file handling | Import valid/invalid test; quota/quarantine | NOT VERIFIED |
| Privacy & Safety | Clear local data | Confirm dialog, `repository().clearUserData()` | `SettingsPage.tsx` | none | removes local keys | none | none | Destructive local action; confirm; no server data | Clear/confirm test; reload persistence | NOT VERIFIED |
| Accessibility | Reduce motion toggle | Set `cx-motion` / `data-motion='reduced'` | `SettingsPage.tsx` `applyReduceMotion` | none | `cx-motion` | none | none | Local preference; respects reduced-motion | Toggle/persistence test; reduced-motion QA | NOT VERIFIED |
| About | Legal center | `/legal` | `SettingsPage.tsx` → `LegalCenterPage` | placeholder | none | none | none | Draft legal | Route smoke; draft banner | Preview/draft — NOT VERIFIED |

### 5.2 AccountSettingsPage sections, fields and actions

| Section | Fields/rows | Actions | Behavior | Frontend | Backend | Database | APIs | Integrations | Security | Testing | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Account overview | Avatar/name/username from `cx-profile-preview` | Edit Profile → `/profile/edit` | Preview identity | `AccountSettingsPage.tsx` | placeholder | `cx-profile-preview` | none | none | Preview-only; no auth | Route smoke; render test | Preview — NOT VERIFIED |
| Account Information | CMX Account ID "Not assigned"; creation date "Not available"; type "Preview Account"; status "Local Preview" | none | Static preview | same | placeholder | `cx-profile-preview` | none | none | No sensitive data | Static render | Preview — NOT VERIFIED |
| Personal Information | First/Last name, Country, Location from preview | Edit Personal Information → `/profile/edit` | Preview | same | placeholder | `cx-profile-preview` | none | none | Preview-only | Render/edit link smoke | Preview — NOT VERIFIED |
| Connected Accounts | Gmail Account "Not connected" / Connect; CMX Account "Not connected" / Connect; Last Connected note | Connect actions | Show informational dialog; no connection | same | placeholder | none | none | none | Disabled/preview; no OAuth/secrets | Dialog/route smoke | Preview — NOT VERIFIED |
| Account Security | 2FA "Not configured" / Set Up; Change Password "Last Password Change: Not available" / Change; Login Activity "No activity records" / View; Active Sessions "No session records" / View; Trusted Devices "No trusted devices" / View | Set Up/Change/View | Informational dialogs; no changes | same | placeholder | none | none | none | Security-critical but disabled; no secrets/tokens | Dialog/route smoke; a11y | Preview — NOT VERIFIED |
| Membership | Current membership "No membership data"; tier "Not available"; status "Not verified"; expiration "Not available" | Manage Membership | Informational dialog | same | placeholder | none | none | none | No payment/KYC data | Dialog/route smoke | Preview — NOT VERIFIED |
| Account Recovery | Recovery Email "Not added"; Email Verification "Not verified" | Account Recovery Options → Manage | Informational dialog | same | placeholder | none | none | none | Preview-only; no recovery flow | Dialog/route smoke | Preview — NOT VERIFIED |
| Legal & Policies | Legal Center action | View → `/legal` | Navigation | same | placeholder | none | none | none | Draft legal | Route smoke | Preview/draft — NOT VERIFIED |
| Account Control | Deactivate Account (warning) / Deactivate; Delete Account (warning) / Delete | Deactivate/Delete | Informational dialog; explicitly no account/data changes | same | placeholder | none | none | none | Destructive actions disabled/preview; no deletion | Dialog/route smoke; warning/a11y | Preview — NOT VERIFIED |
| Footer note | Preview disclaimer | none | States backend integration required | same | placeholder | none | none | none | n/a | Content/render check | Preview — NOT VERIFIED |
| Generic dialog | Title/description/warning; close X; backdrop click; Got It | Close | Reusable preview dialog | `AccountSettingsPage.tsx` | none | none | none | none | Accessible dialog role/aria-modal; focus handling per component | Dialog open/close/escape/a11y | NOT VERIFIED |

### 5.3 LegalCenterPage documents (11)

| Document | Category | Route/alias | Status | Frontend | Backend | Database | APIs | Integrations | Security | Testing | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Terms of Service | General Legal | `/legal`, `/terms` | Draft 0.1, not effective | `LegalCenterPage.tsx` | placeholder | none | none | none | Draft notice; public/preview; no auth | Route/alias smoke; draft banner | Draft — NOT VERIFIED |
| Privacy Policy | General Legal | `/legal`, `/privacy` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; data-practice caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Cookie Policy | General Legal | `/legal`, `/cookies` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; localStorage caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Copyright and Intellectual Property Policy | Intellectual Property | `/legal`, `/copyright` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; ownership caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Open-Source Licenses and Third-Party Notices | Intellectual Property | `/legal`, `/licenses` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; license attribution | Route/alias smoke | Draft — NOT VERIFIED |
| Community Guidelines | User and Community Protection | `/legal`, `/community-guidelines` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; moderation/conduct caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Fair Play Policy | User and Community Protection | `/legal`, `/fair-play` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; cheating/fair-play caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Children's Privacy and Safety Policy | User and Community Protection | `/legal`, `/child-safety` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; child-safety/age caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Membership Terms | Commercial Policies | `/legal`, `/membership-terms` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; membership/payment caveats | Route/alias smoke | Draft — NOT VERIFIED |
| Refund and Cancellation Policy | Commercial Policies | `/legal`, `/refund-policy` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; refund/cancellation caveats | Route/alias smoke | Draft — NOT VERIFIED |
| AI Usage Policy | Technology and AI | `/legal`, `/ai-policy` | Draft 0.1, not effective | same | placeholder | none | none | none | Draft; AI/privacy caveats | Route/alias smoke | Draft — NOT VERIFIED |

---

## 6. Related shared features and cross-module destinations

| Related feature | More/Settings connection | Routes | Frontend | Backend | Database | APIs | Integrations | Security | Testing | Verification |
|---|---|---|---|---|---|---|---|---|---|---|
| Profile | More Profile/Stats/Achievements; Settings Account → Edit Profile | `/profile`, `/profile/edit`, `/profile/ratings`, `/profile/achievements`, `/profile/friends` | Shared profile pages | placeholder `.gitkeep` | `cx-profile-preview` | none | none | Preview-only; no auth | Route smoke; responsive; a11y | Preview — NOT VERIFIED |
| Notifications | Settings Notifications; More Messages/Events coming soon | `/notifications` | Shared notifications page | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Search | More search-related coming soon; shared search feature | `/search` | Shared search page | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Streak | More/streak related; shared streak feature | `/streak` | Shared streak page | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Assistant / MaitronX | More coming soon; shared assistant | `/maitronx` | Shared MaitronX page | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Play | Settings Gameplay → `/play/local`; More Tournaments → `/play/tournaments` | `/play/local`, `/play/tournaments` | Play pages | placeholder | none | none | none | Preview-only | Route smoke | Preview — NOT VERIFIED |
| Liquid Glass lab | Settings Appearance → lab | `/liquid-glass-lab` | Lab page | placeholder | none | none | none | Public/preview | Route/interaction smoke | Preview — NOT VERIFIED |

---

## 7. Gaps, risks and preservation rules

1. **Four roadmap entries are not a complete inventory.** P6-01…P6-04 cover layout, settings, legal and account surfaces at a high level; P6-05 must use this inventory to audit all 23 cards, 7 navigable routes, 7 settings categories/sub-settings, account actions and 11 legal documents.
2. **No backend/database/API exists.** All backend directories are `.gitkeep`; data is local-first via `frontend/shared/data/repository.ts` and `localStorage` keys `cx-data-schema-v1`, `cx-game-history-v1`, `cx-puzzle-progress-v1`, `cx-watch-later-v1`, `cx-theme`, `cx-board-theme`, `cx-motion`, and `cx-profile-preview`.
3. **Sensitive actions are preview-only.** Connect Gmail/CMX, 2FA, password change, login activity, active sessions, trusted devices, membership management, recovery, deactivate and delete are informational dialogs. No account changes or deletions occur.
4. **Legacy theme selector is blocked.** The Dark/Light/System selector and `applyTheme` system-to-light resolution are legacy/non-normative. Owner-approved implementation must remove/disable the selector and quarantine/migrate `cx-theme` to dark; this inventory does not change application code.
5. **Legal documents are drafts.** All 11 are Draft 0.1, not effective; they must not be presented as approved legal terms.
6. **`/legal/:slug` is not routed.** The component supports slugs/aliases, but the router declares `/legal` plus the 11 aliases; direct `/legal/<slug>` is an implementation gap, not a broken existing destination.
7. **No existing functionality is removed.** Coming-soon/disabled cards remain disabled; preview routes remain preview-only; corporate redirect remains; aliases remain; local data actions remain available (with confirmation).
8. **Scale/security caveats.** More/settings features are non-critical UI; any future backend must follow the free-only policy, no secrets in client, least privilege, rate limiting, audit logs and the Domain T/S capacity/validation gates.

---

## 8. Verification plan and acceptance criteria for P6-05

- [ ] Every MorePage card is classified as available route, preview-only, coming-soon/disabled, or legacy/blocked; counts match 23/7/16.
- [ ] Every settings category/control and account section/action is listed with behavior and persistence/local-storage key.
- [ ] All 11 legal documents and 5 categories are listed with routes/aliases and draft status.
- [ ] Each feature maps to frontend, backend, database, APIs, integrations, security, testing and verification.
- [ ] No existing route, alias, redirect, card or action is removed or reparented.
- [ ] Responsive QA at Android-first breakpoint and up; keyboard/focus/ARIA checks; disabled-state checks; legacy theme quarantine test; local export/import/clear tests; legal draft banner checks.
- [ ] Explicit statement that no backend/database/API/provider integration exists and no implementation has started.
- [ ] Results recorded in `FEATURE-IMPLEMENTATION-LEDGER.md` and the completion contract; no `VERIFIED` status without evidence.

---

## 9. Preservation and change status

- This inventory is documentation only. It does not modify application code, remove functionality, or change routes.
- No commit, push, merge, rebase, force-push, staging write, production change, provider activation, secret change or external MCP execution was performed.
- Baseline HEAD before edits: `164bcf3e87864ca001bc2aab1f507060b0108f08`; production `main`: `2dab00b404bd1816fc804b38529ca1840ba7ca70`; merge base: `0f3e1d92b5eecc0a29d9f4414a8e2ddc93c8f493`.
- See `AUDIT-DISCREPANCY-REGISTER.md` (DISC-006, DISC-016, DISC-017) and `POST-AUDIT-REMEDIATION-REPORT.md`.

---
*More Page inventory only — no implementation started, no production changes, no commit/push without explicit owner approval.*