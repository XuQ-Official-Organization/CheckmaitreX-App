# Bug and Error Register — CheckmaîtréX App Public Entry

Date of register: 2026-12-30. Status values: Fixed, Open, Documented limitation.

## Already fixed in earlier work

| ID | Issue | Status |
|---|---|---|
| BUG-01 | Board target position and 3D hit-testing | Fixed |
| BUG-02 | Logo black square / asset path | Fixed |
| BUG-03 | Watch caption and stage copy | Fixed |
| BUG-04 | Stage labels and counts | Fixed |

## Fixed in this phase

| ID | Issue | Fix |
|---|---|---|
| BUG-05 | Only nine intro stages; "First Move" missing | Added `Scene03FirstMove.tsx`; renumbered scenes |
| BUG-06 | Product name not consistently "CheckmaîtréX App" | Naming pass across intro, landing, nav, footer, metadata, Sidebar |
| BUG-07 | Fake stats (`09 acts`, `45 variants preview`) | Replaced with verified `10 cinematic stages`, `06 core modules`, `05 rating formats` |
| BUG-08 | Hand-typed and impossible chess positions | All boards generated from chess.js |
| BUG-09 | Knight at g1 claimed three legal moves including e2 | Corrected to f3 and h3 |
| BUG-10 | Single 4.87 MB JavaScript bundle | Route-level lazy loading and manual chunks |
| BUG-11 | `three` imported at startup | Dynamic import only when loader canvas exists |
| BUG-12 | Registry overstated distinctness via JSON signature only | Added behavior-family count and honest gap note |
| BUG-13 | Registry lacked desktop/mobile/status fields | Added those columns |
| BUG-14 | Auth bypass not wired | `AuthBoundaryContext` path kept |
| BUG-15 | Sidebar sublabel said `OFFICIAL WEB PLATFORM` | Changed to `OFFICIAL WEB APP PLATFORM` |
| BUG-16 | `AppRoutes` lazy transform dropped the router import during an edit | Caught by `tsc -b`; restored import |
| BUG-18 | 1,000+ animations not reached (was 653 catalogued) | Fixed: 1,056 registered (intro 624, landing 432), 52 behavior families, 0 duplicate signatures; added tap/exit layer for intro and hover layer for landing |

## Open items

| ID | Issue | Notes |
|---|---|---|
| BUG-17 | `HomePage` chunk is 3.43 MB | Needs code splitting; not in scope for the public entry |
| BUG-19 | Stylized piece set is not Staunton | Owner decision |
| BUG-20 | No real auth/session backend | Frontend only by design |
| BUG-21 | Screen-reader, contrast, 200% zoom, and full tab-order audit not run | Documented in accessibility report |
| BUG-22 | Firefox/WebKit and physical devices not tested | Documented limitation |

## Test and build results

- `npm run test:public-entry`: 34/34 passed, 0 failed.
- `npm run audit:chess`: 10/10 passed, 0 failed.
- `npm run build:animation-registry`: 23 scopes, 353 targets, 0 duplicate signatures.
- `npm run build`: exit 0.
- `npx tsc -b`: clean.
