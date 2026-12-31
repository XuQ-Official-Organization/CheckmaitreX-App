# Performance Report — CheckmaîtréX App Public Entry

Date of report: 2026-12-30.

## 1. Changes made

- Route-level code splitting: 47 `React.lazy` imports in `frontend/app/routing/AppRoutes.tsx`, wrapped in `Suspense`.
- `three` is imported dynamically in `frontend/app/main.tsx` only when `#loader-scene` exists (the loader HTML has none, so it is not fetched on the public entry).
- Vite manual chunks: `three`, `react-vendor`, `chess-rules`, `icons`, `vendor`.
- The public entry CSS and JavaScript ship as their own chunks.

## 2. Before

- Single JavaScript bundle: 4,869 kB (gzip 634.84 kB).
- CSS bundle: 553.41 kB (gzip 84.38 kB).
- `npm run build` time: not recorded.

## 3. After (production build, 2026-12-30)

- `npm run build`: exit 0, 1,817 modules, 8.46 s, 92 assets.
- Initial public route (`/`):
  - `index-DHasm3BI.js` 24.79 kB (7.25 gz)
  - `react-vendor-B5mHacrv.js` 264.03 kB (83.82 gz)
  - `icons-gb9esmNA.js` 56.22 kB (11.24 gz)
  - `PublicEntryPage-Bpy53Zqe.js` 199.48 kB (45.67 gz)
  - `chess-rules-4YJtV_R7.js` 37.71 kB (13.15 gz)
  - Total: 582.23 kB raw, ~161.13 kB gzip.
- CSS on `/`:
  - `index-d6RNkmFm.css` 8.00 kB (2.31 gz)
  - `PublicEntryPage-BX--MCMw.css` 107.92 kB (18.18 gz)
  - Total: 115.92 kB raw, ~20.49 kB gzip.
- `three-BT1pP-6r.js` 704.89 kB (181.19 gz) is not fetched on the public entry.
- `HomePage-B9UxpeeK.js` 3,429.88 kB (271.22 gz) loads only on `/home`.

## 4. Browser measurements (production bundle via vite preview, port 3001)

- Desktop 1440×900: FCP 1,192 ms, DCL 1,161 ms, load 1,161 ms.
- `/home` ready: ~3.5 s in the cloud browser (includes the 3.43 MB chunk).
- Single run in a cloud browser; not a full Lighthouse or network benchmark.

## 5. Budget proposal

- Initial public route JavaScript: ≤ 200 kB gzip. Current: ~161 kB gzip. Pass.
- Initial public route CSS: ≤ 35 kB gzip. Current: ~20.5 kB gzip. Pass.
- Remaining: split the 3.43 MB `HomePage` chunk for the authenticated app.

## 6. Production reference

- Production JS: 325,216 bytes. Production CSS: 41,712 bytes. These are the older pre-entry bundles.
