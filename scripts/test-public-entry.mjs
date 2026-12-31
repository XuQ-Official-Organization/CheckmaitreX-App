#!/usr/bin/env node
/**
 * Public-entry tests: lifecycle logic, intro scene progression, animation
 * catalog integrity, routing/public-entry invariants, and static checks for
 * the in-memory session and reduced-motion handling.
 *
 * Run with: npm run test:public-entry
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = (rel) => readFileSync(join(ROOT, rel), 'utf8')
const importTs = (rel) => import(pathToFileURL(join(ROOT, rel)).href)

const results = []
async function test(name, fn) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`PASS  ${name}`)
  } catch (error) {
    results.push({ name, ok: false, error })
    console.log(`FAIL  ${name}`)
    console.log(`      ${String(error?.message ?? error).split('\n').join('\n      ')}`)
  }
}

const { resolveEntryView } = await importTs('frontend/public-entry/lifecycle/entryResolution.ts')
const { INTRO_SCENES, advanceIntroScene } = await importTs('frontend/public-entry/intro/introSequence.ts')
const catalog = await importTs('frontend/public-entry/motion/catalog.ts')
const registry = await importTs('scripts/build-animation-registry.mjs')
const { collectSourceInventory, validateCatalog } = registry

/* ------------------------------------------------------------------ */
/* Lifecycle: visitor resolution                                       */
/* ------------------------------------------------------------------ */

await test('unauthenticated visitor with a fresh session sees the cinematic intro', () => {
  assert.equal(resolveEntryView('unauthenticated', false), 'cinematic-intro')
})

await test('unauthenticated visitor after intro completion sees the landing page', () => {
  assert.equal(resolveEntryView('unauthenticated', true), 'landing')
})

await test('authenticated user bypasses intro and landing even before intro completion', () => {
  assert.equal(resolveEntryView('authenticated', false), 'redirect-home')
})

await test('authenticated user still redirects to Home after a completed intro', () => {
  assert.equal(resolveEntryView('authenticated', true), 'redirect-home')
})

await test('entry resolution only depends on status + completion (exhaustive truth table)', () => {
  const table = [
    ['unauthenticated', false, 'cinematic-intro'],
    ['unauthenticated', true, 'landing'],
    ['authenticated', false, 'redirect-home'],
    ['authenticated', true, 'redirect-home'],
  ]
  for (const [status, completed, expected] of table) {
    assert.equal(resolveEntryView(status, completed), expected, `${status}/${completed}`)
  }
})

/* ------------------------------------------------------------------ */
/* Intro sequence                                                      */
/* ------------------------------------------------------------------ */

await test('intro defines ten ordered stages with unique ids, scopes and tap targets', () => {
  assert.equal(INTRO_SCENES.length, 10)
  assert.deepEqual(
    INTRO_SCENES.map((scene) => scene.id),
    ['opening', 'world', 'first', 'play', 'learn', 'watch', 'identity', 'community', 'ecosystem', 'finale'],
  )
  assert.deepEqual(
    INTRO_SCENES.map((scene) => scene.scope),
    ['intro-opening', 'intro-world', 'intro-first', 'intro-play', 'intro-learn', 'intro-watch', 'intro-identity', 'intro-community', 'intro-ecosystem', 'intro-finale'],
  )
  assert.equal(new Set(INTRO_SCENES.map((s) => s.id)).size, 10)
  assert.equal(new Set(INTRO_SCENES.map((s) => s.scope)).size, 10)
  assert.equal(new Set(INTRO_SCENES.map((s) => s.targetMotion)).size, 10)
  for (const scene of INTRO_SCENES) {
    for (const field of ['act', 'kicker', 'title', 'body', 'hint', 'targetLabel', 'targetMotion', 'scope']) {
      assert.ok(scene[field] && scene[field].trim().length > 0, `${scene.id}.${field}`)
    }
  }
})

await test('advancing the intro moves stage by stage and completes at the grand reveal', () => {
  let index = 0
  for (let expected = 1; expected <= 9; expected += 1) {
    const step = advanceIntroScene(index)
    assert.equal(step.completed, false)
    assert.equal(step.nextIndex, expected)
    index = step.nextIndex
  }
  const finale = advanceIntroScene(index)
  assert.deepEqual(finale, { nextIndex: 9, completed: true })
})

await test('a negative scene index is clamped to the opening scene', () => {
  assert.deepEqual(advanceIntroScene(-3), { nextIndex: 0, completed: false })
})

/* ------------------------------------------------------------------ */
/* Lifecycle: in-memory session and auth boundary                      */
/* ------------------------------------------------------------------ */

await test('intro completion lives in React state only (no storage / cookies)', () => {
  const session = src('frontend/public-entry/lifecycle/PublicEntrySession.tsx')
  assert.match(session, /useState\(false\)/)
  assert.match(session, /createContext/)
  for (const forbidden of ['localStorage', 'sessionStorage', 'document.cookie', 'indexedDB']) {
    assert.ok(!session.includes(forbidden), `PublicEntrySession must not use ${forbidden}`)
  }
})

await test('public entry never trusts a fabricated authenticated flag', () => {
  const page = src('frontend/public-entry/PublicEntryPage.tsx')
  assert.match(page, /auth\.source === 'backend-session'/)
  assert.match(page, /resolveEntryView\(authStatus, introCompleted\)/)
  assert.match(page, /<Navigate to="\/home" replace \/>/)
  assert.ok(!page.includes('localStorage'))
})

await test('auth boundary defaults to unauthenticated with no source', () => {
  const boundary = src('frontend/public-entry/lifecycle/authBoundary.ts')
  assert.match(boundary, /status: 'unauthenticated'/)
  assert.match(boundary, /source: 'none'/)
  assert.match(boundary, /createContext<AuthBoundaryState>\(DEFAULT_AUTH_STATE\)/)
})

/* ------------------------------------------------------------------ */
/* Motion catalog + registry                                           */
/* ------------------------------------------------------------------ */

const inventory = collectSourceInventory()

await test('animation catalog passes scope, target, trigger, uniqueness and reduced-motion checks', () => {
  const errors = validateCatalog(catalog, inventory)
  assert.deepEqual(errors, [])
})

await test('animation catalog meets the 1,000-animation target and keeps every floor', () => {
  const intro = catalog.INTRO_MOTION.length
  const landing = catalog.LANDING_MOTION.length
  assert.ok(intro >= 200, `intro=${intro}`)
  assert.ok(landing >= 300, `landing=${landing}`)
  assert.ok(intro + landing >= 500, `total=${intro + landing}`)
  // Regression floors from the earlier expansion stages.
  assert.ok(intro >= 321, `intro=${intro}`)
  assert.ok(landing >= 332, `landing=${landing}`)
  assert.ok(intro + landing >= 653, `total=${intro + landing}`)
  // The 1,000-animation target requested by the owner.
  assert.ok(intro + landing >= 1000, `total=${intro + landing}`)
  assert.equal(catalog.ALL_MOTION.length, intro + landing)
  assert.equal(new Set(catalog.ALL_MOTION.map((s) => s.id)).size, intro + landing)
})

await test('animation registry reports the 1,000 target and behavior-family count honestly', () => {
  const doc = src('docs/landing/ANIMATION-REGISTRY.md')
  const { behaviorFamilies, behaviorFamilyKey } = registry
  const families = behaviorFamilies(catalog)
  const totalFamilies = new Set(catalog.ALL_MOTION.map((spec) => families.get(behaviorFamilyKey(spec)))).size
  assert.ok(doc.includes('| Master-prompt target | 400 | 600 | 1,000 |'))
  assert.ok(doc.includes('| Gap to master-prompt target |'))
  assert.ok(doc.includes(`Structural behavior families (trigger + animated property shape) |`))
  assert.ok(doc.includes('The **1,000-animation target is met**'))
  assert.ok(doc.includes(`| Gap to master-prompt target | ${Math.max(0, 400 - catalog.INTRO_MOTION.length)} | ${Math.max(0, 600 - catalog.LANDING_MOTION.length)} | ${Math.max(0, 1000 - catalog.ALL_MOTION.length)} |`))
  assert.equal(totalFamilies, families.size)
  assert.ok(totalFamilies < catalog.ALL_MOTION.length, 'family count must be smaller than spec count')
  assert.ok(doc.includes('IMPLEMENTED · AUTOMATED-TESTED'))
  assert.ok(!doc.includes('| ACCEPTED |'), 'no animation may be marked ACCEPTED by the generator')
  for (const header of ['Desktop behavior', 'Mobile behavior', 'Behavior family', 'Verification status']) {
    assert.ok(doc.includes(header), `registry missing column ${header}`)
  }
})

await test('no two animations share the same keyframes + options + trigger signature', () => {
  const seen = new Map()
  for (const spec of catalog.ALL_MOTION) {
    const key = JSON.stringify({ k: spec.keyframes, o: spec.options, t: spec.trigger })
    assert.ok(!seen.has(key), `${spec.id} duplicates ${seen.get(key)}`)
    seen.set(key, spec.id)
  }
  assert.equal(seen.size, catalog.ALL_MOTION.length)
})

await test('every intro spec targets a hook inside an intro scope and every landing spec inside a landing scope', () => {
  for (const spec of catalog.ALL_MOTION) {
    assert.ok(inventory.scopes.has(spec.scope), `${spec.id} scope ${spec.scope}`)
    assert.ok(inventory.targets.has(spec.target), `${spec.id} target ${spec.target}`)
    if (spec.experience === 'intro') assert.ok(spec.id.startsWith('INTRO-') && spec.scope.startsWith('intro-'))
    else assert.ok(spec.id.startsWith('LANDING-') && spec.scope.startsWith('landing-'))
  }
})

await test('intro catalog has enter, action, exit and loop animations for the cinematic flow', () => {
  const intro = catalog.INTRO_MOTION
  for (const trigger of ['enter', 'action', 'exit', 'loop']) {
    assert.ok(intro.some((s) => s.trigger === trigger), `intro missing ${trigger}`)
  }
})

await test('landing catalog has viewport, loop, hover and focus animations', () => {
  const landing = catalog.LANDING_MOTION
  for (const trigger of ['viewport', 'loop', 'hover', 'focus']) {
    assert.ok(landing.some((s) => s.trigger === trigger), `landing missing ${trigger}`)
  }
})

await test('every MotionScope scope used in TSX has catalog entries', () => {
  const used = catalog.ALL_MOTION
  for (const scope of inventory.scopes) {
    assert.ok(used.some((s) => s.scope === scope), `no motion for scope ${scope}`)
  }
})

await test('registry document exists and lists every registered ID with counts', () => {
  const file = 'docs/landing/ANIMATION-REGISTRY.md'
  assert.ok(existsSync(join(ROOT, file)), 'ANIMATION-REGISTRY.md missing; run build:animation-registry')
  const doc = src(file)
  for (const spec of catalog.ALL_MOTION) {
    assert.ok(doc.includes(`| ${spec.id} |`), `registry missing ${spec.id}`)
  }
  const intro = catalog.INTRO_MOTION.length
  const landing = catalog.LANDING_MOTION.length
  assert.ok(doc.includes(`| Implemented / registered | ${intro} | ${landing} | ${intro + landing} |`))
  assert.ok(doc.includes(`Total registered animations: **${intro + landing}**`))
})

/* ------------------------------------------------------------------ */
/* Routing + existing application protection                           */
/* ------------------------------------------------------------------ */

await test('routes expose public entry, auth previews, /home and all existing application routes', () => {
  const routes = src('frontend/app/routing/AppRoutes.tsx')
  assert.match(routes, /<Route path="\/" element=\{<PublicEntryPage \/>\} \/>/)
  assert.match(routes, /<Route path="\/sign-in" element=\{<PublicAuthPage \/>\} \/>/)
  assert.match(routes, /<Route path="\/register" element=\{<PublicAuthPage \/>\} \/>/)
  assert.match(routes, /<Route path="\/auth" element=\{<PublicAuthPage \/>\} \/>/)
  assert.match(routes, /<Route element=\{<AppLayout \/>\}>/)
  assert.match(routes, /path="home"\s+element=\{<HomePage \/>\}/)
  const preserved = [
    'path="play"', 'path="play/computer"', 'path="puzzles"', 'path="puzzles/play"',
    'path="learn"', 'path="watch"', 'path="more"', 'path="settings"', 'path="settings/account"',
    'path="profile"', 'path="profile/ratings"', 'path="profile/games"', 'path="profile/friends"',
    'path="profile/achievements"', 'path="profile/edit"', 'path="notifications"', 'path="streak"',
    'path="search"', 'path="maitronx"', 'path="invite/:inviteCode"', 'path="legal"', 'path="terms"',
    'path="privacy"', 'path="cookies"', 'path="copyright"', 'path="licenses"',
    'path="community-guidelines"', 'path="fair-play"', 'path="child-safety"',
    'path="membership-terms"', 'path="refund-policy"', 'path="ai-policy"', 'path="corporate"',
    'path="play/tournaments"', 'path="play/tournaments/:tournamentId"', 'path="play/friend"',
    'path="play/coach"', 'path="play/now"', 'path="puzzles/storm"', 'path="puzzles/rush"',
    'path="puzzles/battle"', 'path="puzzles/turbo"', 'path="puzzles/streak"',
  ]
  for (const route of preserved) {
    assert.ok(routes.includes(route), `existing route missing: ${route}`)
  }
  assert.ok(!routes.includes('index\n          element={<HomePage />}'), 'HomePage must no longer be the index route')
})

await test('Home navigation points to /home in sidebar and internal back-to-home handlers', () => {
  const sidebar = src('frontend/shared/components/navigation/Sidebar.tsx')
  assert.equal((sidebar.match(/label: 'Home', path: '\/home'/g) ?? []).length, 2)
  assert.ok(!sidebar.includes("label: 'Home', path: '/',"))
  assert.equal((sidebar.match(/end=\{item\.path === '\/home'\}/g) ?? []).length, 2)
  assert.ok(src('frontend/learn/frontend/pages/LearnPage.tsx').includes("navigate('/home')"))
  assert.ok(src('frontend/shared/features/assistant/frontend/pages/MaitronXPage.tsx').includes("navigate('/home')"))
  assert.ok(src('frontend/play/frontend/pages/PlayPage.tsx').includes("navigate('/home')"))
})

await test('app root wraps the routes in the in-memory PublicEntrySessionProvider', () => {
  const app = src('frontend/app/App.tsx')
  assert.match(app, /<PublicEntrySessionProvider>/)
  assert.match(app, /<AppRoutes \/>/)
})

await test('entry HTML loads the Vite source entry instead of the stale prebuilt bundle', () => {
  const html = src('index.html')
  assert.ok(html.includes('<script type="module" src="/frontend/app/main.tsx"></script>'))
  assert.ok(!html.includes('/assets/index-DqHT4hpk.js'))
  assert.ok(!html.includes('/assets/index-Dkhx5h5j.css'))
  assert.ok(html.includes('/favicon.png'))
  assert.ok(existsSync(join(ROOT, 'public/favicon.png')), 'public/favicon.png missing')
})

await test('loader no longer grows to a 1–10 second artificial delay', () => {
  const main = src('frontend/app/main.tsx')
  assert.ok(!main.includes('checkmaitrex-loading-attempt'))
  assert.match(main, /function getLoadingDurationSeconds\(\) \{\s*return 0\.5\s*\}/)
})

/* ------------------------------------------------------------------ */
/* Intro UX rules                                                      */
/* ------------------------------------------------------------------ */

await test('intro offers no next / previous / play / pause / skip / scene-menu controls', () => {
  const introFiles = [
    'frontend/public-entry/intro/CinematicIntro.tsx',
    'frontend/public-entry/intro/IntroTarget.tsx',
    ...INTRO_SCENES.map((s) => {
      const map = {
        opening: 'Scene01Opening', world: 'Scene02World', first: 'Scene03FirstMove', play: 'Scene04Play',
        learn: 'Scene05Learn', watch: 'Scene06Watch', identity: 'Scene07Identity',
        community: 'Scene08Community', ecosystem: 'Scene09Ecosystem', finale: 'Scene10Finale',
      }
      return `frontend/public-entry/intro/scenes/${map[s.id]}.tsx`
    }),
  ].map(src).join('\n')
  for (const pattern of [
    />\s*Next\s*</i,
    />\s*Previous\s*</i,
    />\s*Pause\b/i,
    />\s*Skip(\s+Intro)?\b/i,
    /<button[^>]*>\s*Play\s*</i,
    />\s*Play\s*<\/(button|a)>/i,
  ]) {
    assert.ok(!pattern.test(introFiles), `forbidden control text found: ${pattern}`)
  }
  // The only button in the intro is the scene's interactive tap target.
  const buttonOpens = (introFiles.match(/<button\b/g) ?? []).length
  assert.equal(buttonOpens, 1, 'intro must render exactly one button component (IntroTarget)')
  assert.ok(introFiles.includes('export default function IntroTarget'))
  const introCss = src('frontend/public-entry/intro/intro.css')
  const combinedIntro = introFiles + introCss
  assert.ok(!/scroll-snap-type/.test(combinedIntro), 'intro must not use scroll-driven scenes')
  assert.ok(!/overflow-y:\s*(auto|scroll)/.test(introCss), 'intro must not scroll to advance')
})

await test('intro scenes advance only through a native button tap/click target', () => {
  const target = src('frontend/public-entry/intro/IntroTarget.tsx')
  assert.match(target, /<button/)
  assert.match(target, /type="button"/)
  assert.match(target, /onClick=\{onActivate\}/)
  assert.match(target, /disabled=\{phase !== 'idle'\}/)
  assert.match(target, /aria-label=\{label\}/)
  const controller = src('frontend/public-entry/intro/CinematicIntro.tsx')
  assert.match(controller, /if \(phaseRef\.current !== 'idle'\) return/)
  assert.match(controller, /performance\.now\(\) < readyAtRef\.current/)
  assert.ok(!/onWheel|onTouchMove|onScroll/.test(controller), 'intro must not advance on scroll')
})

await test('reduced-motion mode is implemented in MotionScope and preserves intro flow', () => {
  const scope = src('frontend/public-entry/motion/MotionScope.tsx')
  assert.match(scope, /prefers-reduced-motion: reduce/)
  assert.match(scope, /if \(reduced \|\| loopRef\.current\.length\) return/)
  assert.match(scope, /spec\.reducedKeyframes/)
  assert.match(scope, /duration: 140/)
  assert.match(scope, /if \(reducedRef\.current\) return/)
  const controller = src('frontend/public-entry/intro/CinematicIntro.tsx')
  assert.match(controller, /const actionMs = reduced \? 140 : 960/)
  assert.match(controller, /const exitMs = reduced \? 140 : 660/)
  const css = src('frontend/public-entry/public-entry.css')
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
})

await test('landing styles are complete and scoped under .cxp-landing', () => {
  const css = src('frontend/public-entry/landing/landing.css')
  for (const selector of [
    '.cxp-landing', '.cxp-skip-link', '.cxp-nav', '.cxp-mobile-menu', '.cxp-hero', '.cxp-platform-grid',
    '.cxp-play-grid', '.cxp-learn-grid', '.cxp-watch-grid', '.cxp-identity-preview', '.cxp-community-grid',
    '.cxp-maitronx-grid', '.cxp-final-cta', '.cxp-footer', '@media (max-width: 680px)',
  ]) {
    assert.ok(css.includes(selector), `landing.css missing ${selector}`)
  }
  assert.ok(css.length > 20000, 'landing.css unexpectedly small')
  const landingTsx = [
    'frontend/public-entry/landing/LandingPage.tsx',
    'frontend/public-entry/landing/sections/HeroSection.tsx',
    'frontend/public-entry/landing/sections/PlatformSection.tsx',
    'frontend/public-entry/landing/sections/PlaySection.tsx',
    'frontend/public-entry/landing/sections/LearnSection.tsx',
    'frontend/public-entry/landing/sections/WatchSection.tsx',
    'frontend/public-entry/landing/sections/IdentitySection.tsx',
    'frontend/public-entry/landing/sections/CommunitySection.tsx',
    'frontend/public-entry/landing/sections/MaitronXSection.tsx',
    'frontend/public-entry/landing/sections/FinalCtaSection.tsx',
    'frontend/public-entry/landing/sections/LandingFooter.tsx',
  ].map(src).join('\n')
  for (const sectionId of ['id="hero"', 'id="platform"', 'id="play"', 'id="learn"', 'id="watch"', 'id="identity"', 'id="community"', 'id="maitronx"', 'id="register"']) {
    assert.ok(landingTsx.includes(sectionId), `landing markup missing ${sectionId}`)
  }
  assert.match(landingTsx, /to="\/register"/)
  assert.match(landingTsx, /to="\/sign-in"/)
})

await test('public entry states previews honestly and does not implement backend/auth providers', () => {
  const landing = [
    'frontend/public-entry/landing/sections/HeroSection.tsx',
    'frontend/public-entry/landing/sections/PlaySection.tsx',
    'frontend/public-entry/landing/sections/IdentitySection.tsx',
    'frontend/public-entry/landing/sections/MaitronXSection.tsx',
  ].map(src).join('\n')
  assert.match(landing, /Frontend preview/i)
  assert.match(landing, /FRONTEND DEMO/i)
  assert.match(landing, /No live engine/i)
  assert.match(landing, /sample data/i)
  const pkg = JSON.parse(src('package.json'))
  assert.deepEqual(
    Object.keys(pkg.dependencies).sort(),
    ['chess.js', 'lucide-react', 'react', 'react-dom', 'react-router-dom', 'three'],
    'no new runtime dependencies may be added',
  )
})

/* ------------------------------------------------------------------ */
/* Product naming, chess data and code splitting                       */
/* ------------------------------------------------------------------ */

await test('product name is CheckmaîtréX App in metadata, intro, landing and auth copy', () => {
  const html = src('index.html')
  assert.ok(html.includes('<title>CheckmaîtréX App | Official Web App Platform</title>'))
  const sequence = src('frontend/public-entry/intro/introSequence.ts')
  assert.ok(sequence.includes('CheckmaîtréX App'))
  assert.ok(src('frontend/public-entry/intro/CinematicIntro.tsx').includes('CheckmaîtréX App'))
  assert.ok(src('frontend/public-entry/landing/sections/HeroSection.tsx').includes('CHECKMAÎTRÉX APP · THE CHESS ECOSYSTEM'))
  assert.ok(src('frontend/public-entry/landing/sections/LandingFooter.tsx').includes('<strong>CheckmaîtréX App</strong>'))
  assert.ok(src('frontend/public-entry/auth/PublicAuthPage.tsx').includes('CheckmaîtréX App'))
})

await test('every public chess board is generated from chess.js, not hand-typed', () => {
  const helper = src('frontend/public-entry/visuals/positions.ts')
  assert.ok(helper.includes("import { Chess } from 'chess.js'"))
  const landingData = src('frontend/public-entry/landing/landingData.ts')
  assert.ok(landingData.includes('piecesFromMoves(['))
  assert.ok(!/kind:\s*'king'/.test(landingData), 'landingData must not hand-type pieces')
  for (const [file, prefix] of [
    ['frontend/public-entry/intro/scenes/Scene02World.tsx', 'world'],
    ['frontend/public-entry/intro/scenes/Scene03FirstMove.tsx', 'first'],
    ['frontend/public-entry/intro/scenes/Scene04Play.tsx', 'play'],
    ['frontend/public-entry/intro/scenes/Scene05Learn.tsx', 'learn'],
  ]) {
    const scene = src(file)
    assert.ok(scene.includes('piecesFromMoves('), `${file} must use verified positions`)
    assert.ok(scene.includes(`prefix: '${prefix}'`), `${file} prefix`)
    assert.ok(!/kind:\s*'(king|queen|rook|bishop|knight|pawn)'/.test(scene), `${file} hand-types a piece`)
  }
})

await test('intro stages 2–4 show the verified move sequence: world (start) → first move (e4) → play (e4 e5, Nf3)', () => {
  const world = src('frontend/public-entry/intro/scenes/Scene02World.tsx')
  const first = src('frontend/public-entry/intro/scenes/Scene03FirstMove.tsx')
  const play = src('frontend/public-entry/intro/scenes/Scene04Play.tsx')
  assert.ok(world.includes("legalDestinations([], 'g1')"))
  assert.ok(first.includes("piecesFromMoves([], { prefix: 'first', omit: ['e2'] })"))
  assert.ok(first.includes('cxp-first-pawn'))
  assert.ok(play.includes("piecesFromMoves(['e4', 'e5'], { prefix: 'play', omit: ['g1'] })"))
  assert.ok(play.includes('cxp-play-knight'))
  assert.ok(play.includes('Nf3'))
  const introCss = src('frontend/public-entry/intro/intro.css')
  assert.ok(introCss.includes('.cxp-scene--first.is-acting .cxp-first-pawn'))
  assert.ok(introCss.includes('.cxp-scene--play.is-acting .cxp-play-knight'))
})

await test('routes are code-split with React.lazy and Suspense, and three is not imported by the startup shell', () => {
  const routes = src('frontend/app/routing/AppRoutes.tsx')
  assert.ok(routes.includes("import { Suspense, lazy } from 'react'"))
  assert.ok(routes.includes('<Suspense fallback={ROUTE_FALLBACK}>'))
  assert.ok((routes.match(/lazy\(\(\) => import\(/g) ?? []).length >= 40, 'expected route-level lazy imports')
  assert.match(routes, /const PublicEntryPage = lazy\(\(\) => import\('\.\.\/\.\.\/public-entry\/PublicEntryPage\.tsx'\)/)
  const main = src('frontend/app/main.tsx')
  assert.ok(!/^import \* as THREE from 'three'/m.test(main), 'three must not be a static import')
})

/* ------------------------------------------------------------------ */
/* Summary                                                             */
/* ------------------------------------------------------------------ */

const failed = results.filter((r) => !r.ok)
console.log('')
console.log(`Public-entry tests: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed.`)
if (failed.length) {
  for (const f of failed) console.log(` - FAILED: ${f.name}`)
  process.exit(1)
}
