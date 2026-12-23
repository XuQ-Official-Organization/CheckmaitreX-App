# Performance Report — Liquid Glass v3

Measurements are from this environment (headless Chromium, software
rendering, shared CI-class CPU). They are comparative signals, not
physical-device guarantees.

## Bundle size (production build, `bun run build`)

| Asset | Raw | Gzip |
|---|---|---|
| JS (`dist/assets/index-*.js`) | 4.6 MB | **622,019 bytes** |
| CSS (`dist/assets/index-*.css`) | 462 KB | **71,789 bytes** |
| WASM (`/wasm/chess-core/chess_core_bg.wasm`) | 61 KB | (served flat) |

For comparison, the pre-overhaul build measured 618,269 bytes JS gzip /
70,393 bytes CSS gzip. The v3 engine (quality tiers, touch hook,
refraction filter component, lab page) adds roughly **+0.6% JS** and
**+2% CSS** — the lab and filter are small; the dominant cost remains
Three.js (loader) plus all routes in one chunk. Route-level code
splitting is still future work (documented limitation, unchanged).

## Rendering strategy (why it stays cheap on Android)

- **No WebGL/WebGPU context is used for glass.** The loader's Three.js
  scene is the only WebGL consumer and it already fails soft. This
  eliminates GL context-loss handling for glass entirely and avoids a
  persistent full-screen canvas (the liquidGL approach).
- **Refraction is selective:** SVG `backdrop-filter: url(...)`
  displacement applies only to `.glass-refract` surfaces (nav, modal,
  board frame, lab pucks) and only on the `high` quality tier in
  Chromium. Everywhere else the compositor does ordinary blur.
- **Quality tiers** (`glassQuality.ts`, set before first paint):
  - `low` — Save-Data, reduced-motion, ≤2 cores or ≤1 GiB RAM:
    backdrop-filter disabled, opaque surfaces, no deformation.
  - `medium` — default for unknown/mid devices: blur only.
  - `high` — ≥8 cores and ≥4 GiB: blur + SVG refraction.
- **Static atmosphere:** Level-0 ambient gradients are painted once;
  there are no animated background layers competing with scroll.
- **Touch illumination is rAF-throttled** and only writes two CSS
  variables on the pressed element (no layout thrash, no global listeners
  beyond the pressed control's pointer capture).

## Runtime measurements (headless Chromium, CDP)

| Signal | Result | Conditions |
|---|---|---|
| FPS during programmatic scroll | ~42–52 fps | Android-emulated Chrome (Pixel UA, touch emulation), software rendering |
| JS heap after load + a played move | ~13.5 MB | `Performance.getMetrics` JSHeapUsedSize |
| Console errors across 28 route captures | 0 | Production build, desktop + mobile viewports |
| Horizontal overflow across 28 captures | 0 | `scrollWidth ≤ innerWidth` per route |

Headless/software fps understates a real GPU device and overstates
nothing about thermals or battery; treat these as regression signals.

## What to measure on a physical Android device (owner checklist)

1. Chrome `chrome://triage` / Performance panel recording while scrolling
   Home and playing a timed game (target: stable 60 fps, no long tasks
   from glass).
2. Touch latency: press-and-drag on a GlassButton and on board squares.
3. Battery/thermal: 5-minute free-play session with quality forced to
   `high` vs `medium` (Settings/Lab tier switcher).
4. WebGL context stability is only relevant to the loader scene; glass
   itself has no context to lose.

## Known performance limitations

- Single JS chunk (no route-level splitting yet).
- Backdrop blur on many legacy cards was deliberately avoided; some
  surfaces use translucent gradients without blur, which is the cheaper
  Android path but slightly less "glassy" than desktop.
- The Lab's animated-gradient tile is a demo surface only and is not
  present in gameplay routes.
