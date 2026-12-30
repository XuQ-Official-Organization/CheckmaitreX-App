import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Crown,
  Flame,
  GraduationCap,
  Menu,
  Puzzle,
  Sparkles,
  Swords,
  Target,
  Video,
  X,
} from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/PublicEntryPage.css'
import '../styles/PublicAuthPage.css'

// =====================================================
import { Motion } from './components/Motion'
// =====================================================

const n = "cubic-bezier(0.16, 1, 0.3, 1)"
const a = "cubic-bezier(0.22, 0.61, 0.36, 1)"
const Me = "cubic-bezier(0.65, 0, 0.35, 1)"
const d = "cubic-bezier(0.4, 0, 0.2, 1)"
const D = (i: number) => `${i}px`
const se = (i: number) => `${i}deg`
const B = (i: number) => `${i}`

function t(duration: number, delay = 0, easing = n, stagger?: number) {
  return stagger === void 0
    ? { duration, delay, easing }
    : { duration, delay, easing, stagger }
}

function k(scope: string, section: string) {
  return (target: string, trigger: string, category: string, name: string, behavior: any, keyframes: any, options: any) => ({
    scope, section, target, trigger, category, name, behavior, keyframes, options,
    id: `${scope}-${section}-${target}-${trigger}`
  })
}

const c = (translate: number, blur = 0, opacity = 0) => [
  { opacity, translate: `0 ${D(translate)}`, filter: `blur(${D(blur)})` },
  { opacity: 1, translate: "0 0px", filter: "blur(0px)" }
]
const ue = (translate: number, delay = 0) => [
  { opacity: 0, translate: `0 ${D(translate)}` },
  { opacity: 1, translate: "0 0px", offset: delay / 1000 }
]
const x = (translate: number, delay = 0, stagger = 0) => [
  { opacity: 0, translate: `${D(translate)} 0px` },
  { opacity: 1, translate: "0 0px", offset: delay / 1000 },
  ...(stagger ? [{ stagger }] : [])
]
const p = (scale: number, rotate = 0, delay = 0) => [
  { opacity: 0, scale: scale * .5, rotate: `${rotate}deg` },
  { opacity: 1, scale: 1, rotate: "0deg", offset: delay / 1000 }
]
const $ = (scale: number, delay = 0, stagger = 0) => [
  { opacity: 0, scale },
  { opacity: 1, scale: 1, offset: delay / 1000, stagger }
]
const ye = (scale: number, delay = 0) => [
  { transform: `scaleX(${scale})` },
  { transform: "scaleX(1)", offset: delay / 1000 }
]
const et = (scale: number) => [{ transform: `scaleX(${scale})` }, { transform: "scaleX(1)" }]
const m = (opacity = 0, delay = 1) => [{ opacity }, { opacity: 1, offset: delay / 1000 }]
const $e = (opacity: number, delay = 0) => [{ opacity }, { opacity: 1, offset: delay / 1000 }]
const we = (opacity: number, delay = 0) => [{ opacity }, { opacity: 1, offset: delay / 1000 }]
const tt = (scale: number, delay = 0) => [{ transform: `scale(${scale})` }, { transform: "scale(1)", offset: delay / 1000 }]
const Tt = (rotate: number, delay = 0) => [{ rotate: `${rotate}deg` }, { rotate: "0deg", offset: delay / 1000 }]
const b = (translate: number, delay = 0, stagger = 0) => [
  { opacity: 0, translate: `${D(translate)} 0px` },
  { opacity: 1, translate: "0 0px", offset: delay / 1000, stagger }
]
const Ce = (i: number) => [{ clipPath: `inset(0 0 ${100 - i}% 0)` }, { clipPath: "inset(0 0 0% 0)" }]
const Ae = (translate: number, delay = 0, stagger = 1) => [
  { opacity: 0, translate: `${D(translate)} 0px` },
  { opacity: 1, translate: "0 0px", offset: delay / 1000, stagger }
]
const Kt = (i: number) => [{ clipPath: `inset(${i}% 0 0% 0)` }, { clipPath: "inset(0% 0 0% 0)" }]
const Ze = (scale: number, delay = 0, stagger = 1.2) => [
  { opacity: 0, scale },
  { opacity: 1, scale: 1, offset: delay / 1000, stagger }
]
const Z = (translate: number, delay = 0, stagger = 0) => [
  { opacity: 0, translate: `${D(translate)} 0px` },
  { opacity: 1, translate: "0 0px", offset: delay / 1000, stagger }
]
const La = () => [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }]
const nt = () => [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)" }]
const Pa = () => [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }]
const Vt = (transformOrigin = "32% 50%") => [{ transformOrigin }, { transformOrigin }]
const Nt = (letterSpacing = "0.2em", stagger = "0em") => [
  { letterSpacing },
  { letterSpacing: "0em", stagger }
]
const Ma = (i: number) => [{ scale: `${i}` }, { scale: "1.03" }, { scale: "0.99" }, { scale: "1" }]
const Aa = (i: number) => [{ skewX: `${se(i)}` }, { skewX: "0deg" }]
const Yt = (i: number) => [{ rotate: `y ${se(i)}` }, { rotate: "y 0deg" }]
const Ha = (i: number) => [{ rotate: `x ${se(i)}` }, { rotate: "x 0deg" }]
const ot = (opacity = 0.55) => [{ boxShadow: "inset 0 0 0 1.5px rgba(240, 212, 138, .55)" }, { boxShadow: `inset 0 0 0 1.5px rgba(240, 212, 138, ${opacity})` }]
const Be = (x: number, y: number, opacity: number) => [
  { boxShadow: `0 ${x}px ${y}px rgba(240, 212, 138, 0)` },
  { boxShadow: `0 ${x}px ${y}px rgba(240, 212, 138, ${opacity})` }
]

// Motion component
  return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia(Qt).matches
}
function Ei(el: HTMLElement) {
  if (typeof window > "u") return true
  const r = el.getBoundingClientRect()
  const h = window.innerHeight || 800
  return r.top < h * .96 && r.bottom > 0
}

// =====================================================
// Scene definitions (simplified for clarity)
// =====================================================

interface SceneSpec {
  id: string
  kicker: string
  title: React.ReactNode
  body: string
  targetLabel: string
  targetMotion: string
  hint: string
  note?: string
  kicker2?: string
}

const INTRO_SCENES: SceneSpec[] = [
  {
    id: "opening",
    kicker: "ACT I · THE OPENING",
    title: <>A universe of <em>sixty-four</em> squares.</>,
    body: "Step into CheckmaîtréX App — a premium chess ecosystem forged around the board, where every move opens a new world.",
    targetLabel: "Royal crest of CheckmaîtréX App — begin the introduction",
    targetMotion: "opening-target",
    hint: "Tap the royal crest to begin",
    kicker2: "ACT I · THE OPENING. A universe of sixty-four squares. Tap the royal crest to begin."
  },
  {
    id: "world",
    kicker: "SCENE 02 · THE CHESS WORLD",
    title: <>Every piece carries a <em>story.</em></>,
    body: "Thirty-two pieces wait on sixty-four squares. Each one moves by its own rule — an ancient grammar of attack and defence. The knight on g1 sees two legal moves: f3 and h3. Tap it to wake the board.",
    targetLabel: "White knight on g1 — tap to wake the board and reveal its two legal moves",
    targetMotion: "world-target",
    hint: "Tap the knight to see its moves",
    kicker2: "SCENE 02 · THE CHESS WORLD. Every piece carries a story. Tap the knight to see its moves."
  },
  {
    id: "first",
    kicker: "SCENE 03 · ONE SMALL STEP",
    title: <>The game begins with <em>one small step.</em></>,
    body: "Every game begins with one small step. A pawn moves one square forward — or two squares on its first move. Tap the highlighted pawn to claim the centre.",
    targetLabel: "Pawn on e2 — tap to play 1. e4 and claim the centre",
    targetMotion: "first-target",
    hint: "Tap the pawn to play 1. e4",
    kicker2: "SCENE 03 · ONE SMALL STEP. The game begins with one small step. Tap the pawn to play 1. e4."
  },
  {
    id: "play",
    kicker: "SCENE 04 · PLAY",
    title: <>Your move. <em>Every mode.</em></>,
    body: "Face the computer, sit across from friends, or step into the arena. The board stays at the centre — with the clocks, formats, and competitive layers arranged around it.",
    targetLabel: "Pawn target — tap to play the next move of the demo",
    targetMotion: "play-target",
    hint: "Tap the pawn to play the next move",
    kicker2: "SCENE 04 · PLAY. Your move. Every mode. Tap the pawn to play the next move."
  },
  {
    id: "learn",
    kicker: "SCENE 05 · LEARN",
    title: <>Train with <em>intention.</em></>,
    body: "Lessons, opening studies, puzzles, and a chess dictionary — organised as a real learning path that builds from first principles to sharper decisions.",
    targetLabel: "Lesson target — tap to begin the first lesson",
    targetMotion: "learn-target",
    hint: "Tap the lesson to begin",
    kicker2: "SCENE 05 · LEARN. Train with intention. Tap the lesson to begin."
  },
  {
    id: "watch",
    kicker: "SCENE 06 · WATCH",
    title: <>Chess is better <em>in motion.</em></>,
    body: "A home for chess discovery: films, event coverage, sharp highlights, and stories that follow the game beyond the result.",
    targetLabel: "Broadcast lens — tap to focus the aperture",
    targetMotion: "watch-target",
    hint: "Tap the lens to focus",
    kicker2: "SCENE 06 · WATCH. Chess is better in motion. Tap the lens to focus."
  },
  {
    id: "identity",
    kicker: "SCENE 07 · PLAYER IDENTITY",
    title: <>Your chess story, <em>written in moves.</em></>,
    body: "Profile, ratings, game history, achievements, and progress — your identity on and off the board.",
    targetLabel: "Profile crest — tap to reveal your chess identity",
    targetMotion: "identity-target",
    hint: "Tap the crest to reveal your identity",
    kicker2: "SCENE 07 · PLAYER IDENTITY. Your chess story, written in moves. Tap the crest to reveal your identity."
  },
  {
    id: "community",
    kicker: "SCENE 08 · THE CIRCLE",
    title: <>No good game <em>is played alone.</em></>,
    body: "Players, clubs, and conversations. A shared space for everyone who hears the call of the board.",
    targetLabel: "Community node — tap to join the circle",
    targetMotion: "community-target",
    hint: "Tap a node to join",
    kicker2: "SCENE 08 · THE CIRCLE. No good game is played alone. Tap a node to join."
  },
  {
    id: "ecosystem",
    kicker: "SCENE 09 · ONE BOARD · EVERY DIMENSION",
    title: <>One board. <em>Every dimension.</em></>,
    body: "Play, learn, watch, connect, and grow. Every CheckmaîtréX App experience orbits the same six-sided star.",
    targetLabel: "Ecosystem node — tap to explore the dimension",
    targetMotion: "ecosystem-target",
    hint: "Tap a node to explore",
    kicker2: "SCENE 09 · ONE BOARD · EVERY DIMENSION. One board. Every dimension. Tap a node to explore."
  },
  {
    id: "final",
    kicker: "SCENE 10 · CALCULATE · CONQUER · CHECKMATE",
    title: <>C | h | e | c | k | m | a | î | t | r | é | X | App</>,
    body: "The board is set. Your universe is ready.",
    targetLabel: "Final emblem — tap to create your account",
    targetMotion: "final-target",
    hint: "Tap the emblem to begin",
    kicker2: "SCENE 10 · CALCULATE · CONQUER · CHECKMATE. The board is set. Your universe is ready. Tap the emblem to begin."
  }
]

// =====================================================
// Landing sections data
// =====================================================

const sectionLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Features', href: '#features' },
  { label: 'Why CheckmaîtréX', href: '#benefits' },
]

const features = [
  {
    icon: Swords,
    title: 'Play',
    copy: 'Local games, computer opponents, friend challenges, a chess coach and tournaments — built for the way you like to play.',
    to: '/play',
    cta: 'Explore Play',
  },
  {
    icon: Puzzle,
    title: 'Puzzles',
    copy: 'Sharpen tactical vision with puzzle sets, themed training, streaks, rush and storm modes.',
    to: '/puzzles',
    cta: 'Explore Puzzles',
  },
  {
    icon: GraduationCap,
    title: 'Learn',
    copy: 'Structured courses, openings, dictionary and learning tools for every level of the game.',
    to: '/learn',
    cta: 'Explore Learn',
  },
  {
    icon: Video,
    title: 'Watch',
    copy: 'Learn from the game with curated chess videos, series and featured content.',
    to: '/watch',
    cta: 'Explore Watch',
  },
  {
    icon: Sparkles,
    title: 'MaîtronX Assistant',
    copy: 'An assistant inside the platform to help you find your way around and keep improving.',
    to: '/maitronx',
    cta: 'Meet MaîtronX',
  },
  {
    icon: Flame,
    title: 'Progress that sticks',
    copy: 'Your profile, ratings, games, achievements and daily streak keep your progress visible — and your habit alive.',
    to: '/profile',
    cta: 'View profile',
  },
]

const benefits = [
  {
    icon: Target,
    title: 'Train your tactics',
    copy: 'Puzzles and themed sets turn patterns into instinct, one position at a time.',
  },
  {
    icon: GraduationCap,
    title: 'Learn step by step',
    copy: 'Go from first moves to deeper study with lessons organised by level and topic.',
  },
  {
    icon: Swords,
    title: 'Play your way',
    copy: 'Pass-and-play on one device, a game against the computer, or a challenge for a friend.',
  },
  {
    icon: Crown,
    title: 'Built for the long game',
    copy: 'Ratings, history and streaks help you measure progress across months, not minutes.',
  },
]

// =====================================================
// Motion component
// =====================================================




// =====================================================
// Scene components
// =====================================================

function Scene({ spec, onActivate, targetRef, phase }: { spec: SceneSpec, onActivate: () => void, targetRef: React.RefObject<HTMLButtonElement>, phase: string }) {
  return (
    <div data-motion={`intro-${spec.id}`} phase={phase} className={`cxp-scene cxp-scene--${spec.id} is-${phase}`}>
      <div className="cxp-scene-bg" aria-hidden="true">
        <span className={`cxp-${spec.id}-bg`} data-motion={`${spec.id}-bg`} />
      </div>
      <div className="cxp-scene-stage" data-motion={`${spec.id}-stage`}>
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion={`${spec.id}-kicker`}>{spec.kicker}</p>
          <h2 id="cxp-intro-scene-title" className="cxp-scene-title" data-motion={`${spec.id}-title`}>{spec.title}</h2>
          <p className="cxp-scene-body" data-motion={`${spec.id}-body`}>{spec.body}</p>
          {spec.kicker2 && <p className="cxp-scene-welcome" data-motion={`${spec.id}-welcome`}>{spec.kicker2}</p>}
        </div>
        <div className="cxp-scene-visual" data-motion={`${spec.id}-visual`}>
          <div className={`cxp-${spec.id}-board-wrap`} aria-hidden="true">
            <div className={`cxp-${spec.id}-board-tilt`}>
              <div className={`cxp-${spec.id}-board-inner`} data-motion={`${spec.id}-board`}>
                <span className={`cxp-${spec.id}-board-glow`} data-motion={`${spec.id}-board-glow`} aria-hidden="true" />
                <span className={`cxp-${spec.id}-sheen`} data-motion={`${spec.id}-sheen`} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <button
        ref={targetRef}
        type="button"
        className={`cxp-target cxp-${spec.id}-crest`}
        data-motion={spec.targetMotion}
        aria-label={spec.targetLabel}
        disabled={phase !== "idle"}
        onClick={onActivate}
      >
        <span className="cxp-target-halo" aria-hidden="true" data-motion={`${spec.targetMotion}-halo`} />
        <span className="cxp-target-content" data-motion={`${spec.targetMotion}-content`}>
          <img src={checkmaitrexLogo} alt="" />
        </span>
      </button>
      <p className="cxp-scene-hint" data-motion={`${spec.id}-hint`}>
        <span className="cxp-tap-glyph" aria-hidden="true" />
        {spec.hint}
      </p>
    </div>
  )
}
  return (
    <section className="cxp-section cxp-platform-section" id="platform" aria-labelledby="cxp-platform-title">
      <div className="cxp-container" data-motion="landing-platform">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="platform-overline">THE PLATFORM</p>
          <h2 id="cxp-platform-title" className="cxp-section-title" data-motion="platform-title">
            One board. <em>Every dimension.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="platform-lead">
            CheckmaîtréX App is a complete chess ecosystem: an arena to play, an academy to train, a broadcast to watch, and a community to belong to — composed as one coherent experience.
          </p>
        </header>
        <div className="cxp-platform-grid">
          {features.map(f => (
            <article key={f.title} className="cxp-platform-card cxp-glass" data-motion="platform-card">
              <span className="cxp-platform-icon" data-motion="platform-icon">
                <f.icon size={17} aria-hidden="true" />
              </span>
              <h3 data-motion="platform-title">{f.title}</h3>
              <p data-motion="platform-copy">{f.copy}</p>
              <Link to={f.to} className="cxp-btn cxp-btn--ghost cxp-platform-cta" data-motion="platform-cta">
                {f.cta} <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
        <div className="cxp-platform-pillars" data-motion="platform-pillars">
          <div className="cxp-pillar">
            <span className="cxp-pillar-icon" data-motion="pillar-icon">
              <Target size={19} aria-hidden="true" />
            </span>
            <h3 data-motion="pillar-title">Train your tactics</h3>
            <p data-motion="pillar-copy">Puzzles and themed sets turn patterns into instinct, one position at a time.</p>
          </div>
          <div className="cxp-pillar">
            <span className="cxp-pillar-icon" data-motion="pillar-icon">
              <GraduationCap size={19} aria-hidden="true" />
            </span>
            <h3 data-motion="pillar-title">Learn step by step</h3>
            <p data-motion="pillar-copy">Go from first moves to deeper study with lessons organised by level and topic.</p>
          </div>
          <div className="cxp-pillar">
            <span className="cxp-pillar-icon" data-motion="pillar-icon">
              <Swords size={19} aria-hidden="true" />
            </span>
            <h3 data-motion="pillar-title">Play your way</h3>
            <p data-motion="pillar-copy">Pass-and-play on one device, a game against the computer, or a challenge for a friend.</p>
          </div>
          <div className="cxp-pillar">
            <span className="cxp-pillar-icon" data-motion="pillar-icon">
              <Crown size={19} aria-hidden="true" />
            </span>
            <h3 data-motion="pillar-title">Built for the long game</h3>
            <p data-motion="pillar-copy">Ratings, history and streaks help you measure progress across months, not minutes.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Play() {
  const [demoMove, setDemoMove] = useState(0)
  const pieces = { /* starting position */ }
  
  return (
    <section className="cxp-section cxp-play-section" id="play" aria-labelledby="cxp-play-title">
      <div className="cxp-container" data-motion="landing-play">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="play-overline">PLAY</p>
          <h2 id="cxp-play-title" className="cxp-section-title" data-motion="play-title">
            Your move. <em>Every mode.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="play-lead">
            Face the computer, sit across from friends, or step into the arena. The board stays at the centre — with the clocks, formats, and competitive layers arranged around it.
          </p>
        </header>
        <div className="cxp-play-layout">
          <div className="cxp-play-main">
            <div className="cxp-play-demo cxp-glass" data-motion="play-demo">
              <span className="cxp-play-demo-glow" data-motion="play-demo-glow" aria-hidden="true" />
              <span className="cxp-play-demo-scan" data-motion="play-demo-scan" aria-hidden="true" />
              <div className="cxp-play-demo-head">
                <span className="cxp-demo-label" data-motion="play-demo-label">
                  <Swords size={14} aria-hidden="true" /> INTERACTIVE BOARD PREVIEW
                </span>
                <span className="cxp-demo-badge" data-motion="play-demo-badge">FRONTEND DEMO</span>
              </div>
              <div className="cxp-play-demo-body">
                <div className="cxp-play-demo-board" data-motion="play-demo-board">
                  <div className="cxp-pieces" style={{fontSize: 'clamp(24px, 5.5vw, 36px)'}}>
                    {Array.from({length: 64}).map((_, i) => (
                      <div key={i} className="cxp-piece" style={{background: (i%8 + Math.floor(i/8))%2 ? '#e8dcc8' : '#c4b596'}}>
                        {pieces[i] || ''}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="cxp-play-demo-side">
                  <div className="cxp-play-demo-readout">
                    <span className="cxp-demo-notation" data-motion="play-demo-notation" aria-live="polite">
                      {['1. e4', '1… e5', '2. Nf3'][demoMove] || 'Ready'}
                    </span>
                    <span className="cxp-demo-eval" data-motion="play-demo-eval">
                      {demoMove === 0 ? 'Ready' : `Move ${demoMove} of 3`}
                    </span>
                  </div>
                  <ol className="cxp-play-demo-moves" aria-label="Demo move list">
                    <li className={demoMove >= 1 ? 'is-active' : ''}>1. e4</li>
                    <li className={demoMove >= 2 ? 'is-active' : ''}>1… e5</li>
                    <li className={demoMove >= 3 ? 'is-active' : ''}>2. Nf3</li>
                  </ol>
                  <span className="cxp-visually-hidden" aria-live="polite">
                    {demoMove > 0 ? `Moves played: ${['1. e4', '1… e5', '2. Nf3'].slice(0, demoMove).join(', ')}` : 'Demo game at the starting position.'}
                  </span>
                  <div className="cxp-play-demo-controls">
                    <button type="button" className="cxp-btn cxp-btn--gold cxp-btn--sm cxp-play-demo-button" onClick={() => setDemoMove(m => Math.min(3, m + 1))} data-motion="play-demo-button">
                      <span className="cxp-play-demo-sheen" data-motion="play-demo-sheen" aria-hidden="true" />
                      Play next move
                    </button>
                    <button type="button" className="cxp-btn cxp-btn--ghost cxp-btn--sm" onClick={() => setDemoMove(0)} data-motion="play-demo-reset">
                      <span className="cxp-mini-icon" aria-hidden="true" style={{width:13,height:13}}>⟳</span> Reset
                    </button>
                  </div>
                  <div className="cxp-play-modes" aria-label="Play mode previews">
                    {['VS COMPUTER', 'VS FRIEND', 'TOURNAMENTS', 'ARENA'].map((m, i) => (
                      <span key={m} className={i === 0 ? 'is-active' : ''} data-motion="play-mode">{m}</span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="cxp-preview-note" data-motion="play-demo-note">
                Interactive frontend demo · no live engine, opponent, tournament server or ranking feed is connected.
              </p>
            </div>
            <div className="cxp-play-side">
              <div className="cxp-play-features">
                {['Computer opponents', 'Friends & challenges', 'Tournaments & arena', 'Ratings & leaderboards'].map(f => (
                  <article key={f} className="cxp-play-feature cxp-glass" data-motion="play-feature">
                    <span className="cxp-play-feature-icon"><Swords size={17} aria-hidden="true" /></span>
                    <div>
                      <h3>{f}</h3>
                      <p>Preview: {f.toLowerCase()} coming in next phase.</p>
                    </div>
                    <span className="cxp-tag">PREVIEW</span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  )
}
  return (
    <section className="cxp-section cxp-learn-section" id="learn" aria-labelledby="cxp-learn-title">
      <div className="cxp-container" data-motion="landing-learn">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="learn-overline">LEARN</p>
          <h2 id="cxp-learn-title" className="cxp-section-title" data-motion="learn-title">
            Train with <em>intention.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="learn-lead">
            Lessons, opening studies, puzzles, and a chess dictionary — organised as a real learning path that builds from first principles to sharper decisions.
          </p>
        </header>
        <div className="cxp-learn-preview cxp-glass" data-motion="learn-preview">
          <span className="cxp-learn-glow" data-motion="learn-glow" aria-hidden="true" />
          <div className="cxp-learn-path">
            <h3 className="cxp-mini-title" data-motion="learn-path-title">LEARNING PATH · PREVIEW</h3>
            <div className="cxp-learn-steps">
              {[
                { n: '01', title: 'Foundations', count: '12 lessons', progress: 100 },
                { n: '02', title: 'Tactics', count: '18 puzzles', progress: 68 },
                { n: '03', title: 'Openings', count: '24 studies', progress: 0 },
              ].map(s => (
                <div key={s.n} className="cxp-learn-step" data-motion="learn-step">
                  <span className="cxp-learn-number" data-motion="learn-number">{s.n}</span>
                  <div className="cxp-learn-info">
                    <strong data-motion="learn-title">{s.title}</strong>
                    <small data-motion="learn-count">{s.count}</small>
                  </div>
                  <div className="cxp-learn-bar" data-motion="learn-bar">
                    <div className="cxp-learn-fill" style={{width: `${s.progress}%`}} data-motion="learn-fill" />
                  </div>
                </div>
              ))}
            </div>
            <p className="cxp-preview-note" data-motion="learn-note">
              Interactive frontend demo · lesson progress, puzzle data and study content are previews, not a connected learning service.
            </p>
          </div>
        </div>
      </section>
    )
  )
}

function Watch() {
  return (
    <section className="cxp-section cxp-watch-section" id="watch" aria-labelledby="cxp-watch-title">
      <div className="cxp-container" data-motion="landing-watch">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="watch-overline">WATCH</p>
          <h2 id="cxp-watch-title" className="cxp-section-title" data-motion="watch-title">
            Chess is better <em>in motion.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="watch-lead">
            A home for chess discovery: films, event coverage, sharp highlights, and stories that follow the game beyond the result.
          </p>
        </header>
        <div className="cxp-watch-grid">
          {[
            { title: 'Film', desc: 'The Golden Age of Attack', meta: 'FILM · 12:40 · CONCEPT PREVIEW' },
            { title: 'Event', desc: 'Championship Finals', meta: 'EVENT · LIVE · PREVIEW' },
            { title: 'Story', desc: 'Rising Talents', meta: 'STORY · 8:32 · PREVIEW' },
            { title: 'Opening Files', desc: 'Study Series', meta: 'SERIES · PREVIEW' },
            { title: 'Endgame Lab', desc: 'Technique Series', meta: 'SERIES · PREVIEW' },
            { title: 'Chess Culture', desc: 'Documentary', meta: 'DOCUMENTARY · PREVIEW' },
          ].map(w => (
            <article key={w.title} className="cxp-watch-card cxp-glass" data-motion="watch-card">
              <span className="cxp-watch-icon" data-motion="watch-icon">
                <Video size={18} aria-hidden="true" />
              </span>
              <div className="cxp-watch-info">
                <strong data-motion="watch-title">{w.title}</strong>
                <span data-motion="watch-desc">{w.desc}</span>
                <small data-motion="watch-meta">{w.meta}</small>
              </div>
              <span className="cxp-tag" data-motion="watch-tag">PREVIEW</span>
            </article>
          ))}
        </div>
        <p className="cxp-preview-note" data-motion="watch-note">
          Media cards are original frontend concept previews. No video hosting, live event feed, or external media is connected.
        </p>
      </div>
    </section>
  )
}

function Identity() {
  return (
    <section className="cxp-section cxp-identity-section" id="identity" aria-labelledby="cxp-identity-title">
      <div className="cxp-container" data-motion="landing-identity">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="identity-overline">PLAYER IDENTITY</p>
          <h2 id="cxp-identity-title" className="cxp-section-title" data-motion="identity-title">
            Your chess story, <em>in one place.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="identity-lead">
            A profile that grows with every game: ratings, progress, achievements, and the record of how you play. Built as one connected chess identity.
          </p>
        </header>
        <div className="cxp-identity-preview" data-motion="identity-preview">
          <span className="cxp-identity-glow" data-motion="identity-glow" aria-hidden="true" />
          <article className="cxp-identity-card cxp-glass" data-motion="identity-card">
            <span className="cxp-identity-scan" data-motion="identity-scan" aria-hidden="true" />
            <div className="cxp-identity-head" data-motion="identity-head">
              <div className="cxp-identity-crest" data-motion="identity-crest">
                <span className="cxp-identity-halo" data-motion="identity-halo" aria-hidden="true" />
                <img src={checkmaitrexLogo} alt="" />
              </div>
              <div className="cxp-identity-who" data-motion="identity-name">
                <strong>Knight Errant</strong>
                <small>@knighterrant · player profile preview</small>
                <span className="cxp-identity-tier" data-motion="identity-tier">
                  <Crown size={13} aria-hidden="true" /> GOLD TIER
                </span>
              </div>
            </div>
            <div className="cxp-identity-ratings" aria-label="Sample ratings" data-motion="identity-ratings">
              {[
                { label: 'Bullet', value: '1842', fill: '72%' },
                { label: 'Blitz', value: '1720', fill: '64%' },
                { label: 'Rapid', value: '1650', fill: '58%' },
                { label: 'Classical', value: '1904', fill: '76%' },
                { label: 'Daily', value: '2012', fill: '82%' },
              ].map(r => (
                <span key={r.label} className="cxp-identity-rating" data-motion="identity-rating">
                  <small>{r.label}</small>
                  <i><b style={{width: r.fill}} data-motion="identity-rating-bar" /></i>
                  <strong>{r.value}</strong>
                </span>
              ))}
            </div>
            <div className="cxp-identity-medals" aria-label="Sample achievements" data-motion="identity-medals">
              {[
                { label: 'Tactician', icon: Target, tone: 'gold' },
                { label: '30-day streak', icon: Flame, tone: 'gold' },
                { label: 'Brilliant move', icon: Sparkles, tone: 'ivory' },
                { label: 'Path finisher', icon: Crown, tone: 'gold' },
              ].map(m => (
                <span key={m.label} className={`cxp-identity-medal is-${m.tone}`} data-motion="identity-medal">
                  <i><m.icon size={16} aria-hidden="true" /></i>
                  <small>{m.label}</small>
                </span>
              ))}
            </div>
            <div className="cxp-identity-history" aria-label="Sample game history" data-motion="identity-history">
              <span className="cxp-mini-title">RECENT GAMES · SAMPLE DATA</span>
              {[
                { result: 'win', label: 'vs. Bot · Blitz 5+0', delta: '+12' },
                { result: 'win', label: 'vs. Club rival · Rapid 10+0', delta: '+9' },
                { result: 'draw', label: 'vs. Study partner · Daily', delta: '0' },
                { result: 'win', label: 'vs. Arena guest · Bullet 1+0', delta: '+7' },
              ].map(g => (
                <span key={g.label} className={`cxp-identity-history-row is-${g.result}`} data-motion="identity-history">
                  <i aria-hidden="true">{g.result === 'win' ? <Crown size={13} /> : <Swords size={13} />}</i>
                  <small>{g.label}</small>
                  <b>{g.delta}</b>
                </span>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

function Community() {
  return (
    <section className="cxp-section cxp-community-section" id="community" aria-labelledby="cxp-community-title">
      <div className="cxp-container" data-motion="landing-community">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="community-overline">COMMUNITY</p>
          <h2 id="cxp-community-title" className="cxp-section-title" data-motion="community-title">
            No good game <em>is played alone.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="community-lead">
            Players, clubs, and conversations. A shared space for everyone who hears the call of the board.
          </p>
        </header>
        <div className="cxp-community-preview cxp-glass" data-motion="community-preview">
          <span className="cxp-community-glow" data-motion="community-glow" aria-hidden="true" />
          <div className="cxp-community-clubs" data-motion="community-clubs">
            {['Knights Club', 'Endgame Society', 'Junior Academy'].map(c => (
              <span key={c} className="cxp-community-club cxp-glass" data-motion="community-club">
                <Users size={15} aria-hidden="true" /> {c}
              </span>
            ))}
          </div>
          <div className="cxp-community-discussions" data-motion="community-discussions">
            {['Opening ideas that still surprise us', 'The most instructive endgame you have played', 'Club night: share your best move'].map((d, i) => (
              <article key={i} className="cxp-community-discussion cxp-glass" data-motion="community-discussion">
                <span className="cxp-community-discussion-icon"><Video size={14} aria-hidden="true" /></span>
                <div>
                  <strong>{d}</strong>
                  <small>{['#openings · 38 replies', '#endgames · 21 replies', '#clubs · 17 replies'][i]}</small>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function MaitronX() {
  const [promptIdx, setPromptIdx] = useState(0)
  const prompts = [
    { q: 'Why does White have an advantage?', a: 'White has more space and faster development. The knight on f3 already eyes d4 and e5, while Black still needs two moves to finish development.' },
    { q: 'What should I look for next?', a: 'Finish development before opening the position. Castle, connect the rooks, and only then look for a pawn break in the centre.' },
    { q: 'How should I study this opening?', a: 'Learn the main ideas first — control of the centre, development, and king safety — then revise the move order with a board.' },
  ]

  return (
    <section className="cxp-section cxp-maitronx-section" id="maitronx" aria-labelledby="cxp-maitronx-title">
      <div className="cxp-container" data-motion="landing-maitronx">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="maitronx-overline">MAÎTRONX ASSISTANT</p>
          <h2 id="cxp-maitronx-title" className="cxp-section-title" data-motion="maitronx-title">
            A chess mind <em>beside yours.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="maitronx-lead">
            MaîtronX is the CheckmaîtréX App assistant concept: a calm, precise companion that explains ideas in plain language instead of burying them under notation.
          </p>
        </header>
        <div className="cxp-maitronx-preview cxp-glass" data-motion="maitronx-preview">
          <span className="cxp-maitronx-glow" data-motion="maitronx-glow" aria-hidden="true" />
          <div className="cxp-maitronx-console" data-motion="maitronx-console">
            <div className="cxp-maitronx-copy" data-motion="maitronx-copy">
              <h3 id="cxp-maitronx-title" className="cxp-section-title" data-motion="maitronx-title">
                Explain the plan behind a position
              </h3>
              <p data-motion="maitronx-lead">
                MaîtronX is the CheckmaîtréX App assistant concept: a calm, precise companion that explains ideas in plain language instead of burying them under notation.
              </p>
            </div>
            <div className="cxp-maitronx-bubbles" data-motion="maitronx-bubbles">
              <p className="cxp-maitronx-question" data-motion="maitronx-question" aria-live="polite">
                <span>You · sample prompt</span> {prompts[promptIdx].q}
              </p>
              <p className="cxp-maitronx-answer" data-motion="maitronx-answer" aria-live="polite">
                <span>MaîtronX · illustrative response</span> {prompts[promptIdx].a}
              </p>
            </div>
            <div className="cxp-maitronx-prompts" role="group" aria-label="Sample MaîtronX prompts" data-motion="maitronx-prompts">
              {prompts.map((p, i) => (
                <button
                  key={p.q}
                  type="button"
                  className={i === promptIdx ? 'is-active' : ''}
                  aria-pressed={i === promptIdx}
                  onClick={() => setPromptIdx(i)}
                  data-motion="maitronx-prompt"
                >
                  {p.q} <Video size={12} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <p className="cxp-preview-note cxp-maitronx-console-note" data-motion="maitronx-note">
            Illustrative conversation and board lines. Not generated by a live model in this build.
          </p>
        </div>
      </div>
    </section>
  )
}

function FinalCTA() {
  return (
    <section className="cxp-section cxp-final-cta" id="register" aria-labelledby="cxp-final-title">
      <div className="cxp-final-inner" data-motion="landing-final">
        <span className="cxp-final-glow" data-motion="cta-glow" aria-hidden="true" />
        <span className="cxp-final-halo" data-motion="cta-halo" aria-hidden="true" />
        <span className="cxp-final-ring" data-motion="cta-ring" aria-hidden="true" />
        <div className="cxp-final-pieces" aria-hidden="true">
          {[
            { kind: 'king', tone: 'gold' },
            { kind: 'queen', tone: 'ivory' },
            { kind: 'knight', tone: 'gold' },
            { kind: 'bishop', tone: 'ivory' },
          ].map(p => (
            <span key={p.kind} className={`cxp-final-piece is-${p.kind}`} data-motion="cta-piece">
              <span style={{fontSize: 'clamp(28px, 6vw, 48px)', color: p.tone === 'gold' ? '#b38724' : '#f3f1eb'}}>{p.kind === 'king' ? '♔' : p.kind === 'queen' ? '♕' : p.kind === 'knight' ? '♘' : '♗'}</span>
            </span>
          ))}
        </div>
        <p className="cxp-overline" data-motion="cta-overline">YOUR NEXT MOVE</p>
        <h2 id="cxp-final-title" className="cxp-final-title" data-motion="cta-title">
          The board is set. <em>Take your seat.</em>
        </h2>
        <p className="cxp-final-lead" data-motion="cta-lead">
          Create your CheckmaîtréX App account, step back into your games, and make the whole chess universe yours.
        </p>
        <div className="cxp-final-actions" data-motion="cta-actions">
          <Link to="/register" className="cxp-btn cxp-btn--gold cxp-final-btn" data-motion="cta-register">
            Register <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/sign-in" className="cxp-btn cxp-btn--ghost cxp-final-btn" data-motion="cta-signin">
            Sign In <Video size={14} aria-hidden="true" />
          </Link>
        </div>
        <p className="cxp-final-note" data-motion="cta-note">
          Frontend preview · account creation and sign-in are not connected yet.
        </p>
        <span className="cxp-final-rule" data-motion="cta-rule" aria-hidden="true" />
        <p className="cxp-final-wordmark" aria-label="CheckmaîtréX App" data-motion="cta-wordmark">
          {['C','h','e','c','k','m','a','î','t','r','é','X'].map((l, i) => (
            <span key={i} data-motion="cta-letter" aria-hidden="true">{l}</span>
          ))}
          <span className="cxp-final-wordmark-app" aria-hidden="true">App</span>
        </p>
      </div>
    </section>
  )
}

// =====================================================
// Footer
// =====================================================

function Footer() {
  const ta = [
    { title: 'PLATFORM', links: [{label: 'Play', to: '/play'}, {label: 'Puzzles', to: '/puzzles'}, {label: 'Learn', to: '/learn'}, {label: 'Watch', to: '/watch'}, {label: 'More', to: '/more'}] },
    { title: 'PLAYER', links: [{label: 'Home', to: '/home'}, {label: 'MaîtronX', to: '/maitronx'}, {label: 'My Profile', to: '/profile'}, {label: 'Ratings', to: '/profile/ratings'}, {label: 'Game History', to: '/profile/games'}, {label: 'Achievements', to: '/profile/achievements'}] },
    { title: 'LEGAL', links: [{label: 'Legal Center', to: '/legal'}, {label: 'Terms', to: '/terms'}, {label: 'Privacy', to: '/privacy'}, {label: 'Cookies', to: '/cookies'}, {label: 'Fair Play', to: '/fair-play'}, {label: 'AI Policy', to: '/ai-policy'}, {label: 'Community Guidelines', to: '/community-guidelines'}] },
  ]

  return (
    <footer className="cxp-footer" aria-label="CheckmaîtréX App footer">
      <div className="cxp-container" data-motion="landing-footer">
        <div className="cxp-footer-top">
          <div className="cxp-footer-brand" data-motion="footer-brand">
            <img src={checkmaitrexLogo} alt="" className="cxp-footer-logo" />
            <div className="cxp-footer-brand-text">
              <strong>CheckmaîtréX App</strong>
              <span data-motion="footer-tagline">Calculate. Conquer. Checkmate.</span>
            </div>
          </div>
          <p className="cxp-footer-line" data-motion="footer-line">
            The official CheckmaîtréX App web platform — a single dark-gold home for the board, the lessons, the broadcast, and the people who play.
          </p>
        </div>
        <div className="cxp-footer-columns" data-motion="footer-columns">
          {ta.map(t => (
            <nav key={t.title} className="cxp-footer-col" aria-label={t.title} data-motion="footer-col">
              <h3 className="cxp-mini-title" data-motion="footer-title">{t.title}</h3>
              <ul className="cxp-footer-links" data-motion="footer-links">
                {t.links.map(l => (
                  <li key={l.label} data-motion="footer-link">
                    <Link to={l.to} data-motion="footer-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="cxp-footer-bottom" data-motion="footer-bottom">
          <div className="cxp-footer-rule" data-motion="footer-rule" aria-hidden="true" />
          <p className="cxp-footer-copyright" data-motion="footer-copyright">
            © {new Date().getFullYear()} CheckmaîtréX App • All rights reserved.
          </p>
          <p className="cxp-footer-note" data-motion="footer-note">
            Public entry preview · account services require backend integration.
          </p>
          <Link to="#hero" className="cxp-footer-top-link" data-motion="footer-top-link">
            Back to top <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  )
}

// =====================================================
// Main PublicEntryPage
// =====================================================

function PublicEntryPage() {
  const [introPhase, setIntroPhase] = useState<'idle' | 'acting' | 'leaving'>('idle')
  const [introCompleted, setIntroCompleted] = useState(false)
  const [currentScene, setCurrentScene] = useState(0)
  const targetRefs = useRef<(HTMLButtonElement | null)[]>([])
  const navigate = useNavigate()

  const handleSceneComplete = useCallback(() => {
    if (currentScene < INTRO_SCENES.length - 1) {
      setCurrentScene(s => s + 1)
      setIntroPhase('idle')
    } else {
      setIntroPhase('leaving')
      setTimeout(() => {
        setIntroCompleted(true)
        setIntroPhase('idle')
      }, 600)
    }
  }, [currentScene])

  const handleTargetClick = useCallback((sceneIndex: number) => {
    setIntroPhase('acting')
    setTimeout(() => handleSceneComplete(), 100)
  }, [handleSceneComplete])

  if (introCompleted) {
    return (
      <>
        <a className="cxp-skip" href="#hero">Skip to main content</a>
        <header className="cxp-nav-wrapper">
          <nav className="cxp-nav" aria-label="Landing page sections">
            <Link to="/" className="cxp-nav-brand" aria-label="CheckmaîtréX App — back to top">
              <img src={checkmaitrexLogo} alt="" className="cxp-nav-logo" />
              <span className="cxp-nav-word">CheckmaîtréX App</span>
            </Link>
            <ul className="cxp-nav-links">
              {sectionLinks.map(s => (
                <li key={s.href}><Link to={s.href}>{s.label}</Link></li>
              ))}
            </ul>
            <div className="cxp-nav-actions">
              <Link to="/sign-in" className="cxp-btn cxp-btn--ghost cxp-btn--sm">Sign In</Link>
              <Link to="/register" className="cxp-btn cxp-btn--gold cxp-btn--sm">Register</Link>
            </div>
          </nav>
        </header>
        <main id="cxp-main">
          <Hero />
          <Platform />
          <Play />
          <Learn />
          <Watch />
          <Identity />
          <Community />
          <MaitronX />
          <FinalCTA />
        </main>
        <Footer />
      </>
    )
  }

  // Intro mode
  return (
    <div className="cxp-intro" id="top">
      <a className="cxp-skip" href="#cxp-intro-scene-title">Skip intro</a>
      <header className="cxp-intro-hud" aria-hidden="true">
        <div className="cxp-intro-hud-left">
          <span className="cxp-intro-grain" data-motion="intro-grain" aria-hidden="true" />
          <div className="cxp-intro-brand" data-motion="intro-brand">
            <img src={checkmaitrexLogo} alt="" className="cxp-intro-logo" />
            <span className="cxp-intro-word">CheckmaîtréX App</span>
          </div>
        </div>
        <div className="cxp-intro-hud-center" data-motion="intro-progress">
          <div className="cxp-intro-count" data-motion="intro-count">
            <span className="cxp-intro-count-label">SCENE</span>
            <strong>{currentScene + 1}</strong>
            <span className="cxp-intro-count-sep">/</span>
            <span>10</span>
          </div>
          <div className="cxp-intro-rule" data-motion="intro-rule" />
        </div>
        <div className="cxp-intro-hud-right">
          <span className="cxp-intro-count-dot" data-motion="intro-count-dot" aria-hidden="true" />
        </div>
      </header>
      <Scene
        spec={INTRO_SCENES[currentScene]}
        phase={introPhase}
        onActivate={() => handleTargetClick(currentScene)}
        targetRef={targetRefs.current[currentScene] || (targetRefs.current[currentScene] = null)}
      />
    </div>
  )
}

export default PublicEntryPage
