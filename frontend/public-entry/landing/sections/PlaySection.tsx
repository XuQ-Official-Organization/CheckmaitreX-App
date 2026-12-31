import { useMemo, useState } from 'react'
import {
  Bot,
  RotateCcw,
  Swords,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import { PLAY_DEMO_STEPS } from '../landingData.ts'

const modes = ['Vs Computer', 'Vs Friend', 'Tournaments', 'Arena']

const features = [
  {
    icon: Bot,
    title: 'Computer opponents',
    body: 'Challenge chess personalities across rating bands — from a friendly first game to sharper tactical tests.',
  },
  {
    icon: Users,
    title: 'Friends & challenges',
    body: 'Send a challenge link, share a board, or meet a friend for a casual game at your own pace.',
  },
  {
    icon: Trophy,
    title: 'Tournaments & arena',
    body: 'A home for structured events, arenas, and competitive moments with a clear sense of occasion.',
  },
  {
    icon: TrendingUp,
    title: 'Ratings & leaderboards',
    body: 'Follow Bullet, Blitz, Rapid, Classical, and Daily — one rating story across every format.',
  },
]

const ladder = [
  { label: 'Bullet', fill: '74%' },
  { label: 'Blitz', fill: '68%' },
  { label: 'Rapid', fill: '62%' },
  { label: 'Classical', fill: '80%' },
  { label: 'Daily', fill: '86%' },
]

const tournaments = [
  { date: 'JAN 08', name: 'Open Championship', meta: 'Classical · International' },
  { date: 'JAN 16', name: 'Rapid Masters', meta: 'Rapid · Open arena' },
]

const destinationHighlights: Array<{ file: number; rank: number } | null> = [
  null,
  { file: 4, rank: 4 },
  { file: 4, rank: 3 },
  { file: 5, rank: 5 },
]

export default function PlaySection() {
  const [step, setStep] = useState(0)
  const demo = PLAY_DEMO_STEPS[step]
  const highlight = destinationHighlights[step]
  const history = useMemo(
    () => PLAY_DEMO_STEPS.slice(1, step + 1).map((item) => item.notation),
    [step],
  )

  const playNext = () => setStep((current) => (current + 1) % PLAY_DEMO_STEPS.length)
  const resetDemo = () => setStep(0)

  return (
    <section className="cxp-section cxp-play-section" id="play" aria-labelledby="cxp-play-title">
      <MotionScope experience="landing" scope="landing-play" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--split">
          <div>
            <p className="cxp-overline" data-motion="play-overline">
              PLAY
            </p>
            <h2 id="cxp-play-title" className="cxp-section-title" data-motion="play-title">
              Your move. <em>Every mode.</em>
            </h2>
          </div>
          <p className="cxp-section-lead" data-motion="play-lead">
            Face the computer, sit across from friends, or step into the arena.
            The board stays at the centre — with the clocks, formats, and
            competitive layers arranged around it.
          </p>
        </header>

        <div className="cxp-play-grid">
          <div className="cxp-play-demo cxp-glass" data-motion="play-demo">
            <span className="cxp-play-demo-glow" data-motion="play-demo-glow" aria-hidden="true" />
            <span className="cxp-play-demo-scan" data-motion="play-demo-scan" aria-hidden="true" />

            <div className="cxp-play-demo-head">
              <span className="cxp-demo-label" data-motion="play-demo-label">
                <Swords size={14} aria-hidden="true" /> INTERACTIVE BOARD PREVIEW
              </span>
              <span className="cxp-demo-badge" data-motion="play-demo-badge">
                FRONTEND DEMO
              </span>
            </div>

            <div className="cxp-play-demo-body">
              <div className="cxp-play-demo-board" data-motion="play-demo-board">
                <ChessBoard
                  pieces={demo.pieces}
                  label={`Play preview board — ${demo.label}`}
                  highlights={highlight ? [{ ...highlight, tone: 'gold' }] : []}
                  tileMotion="play-demo-tiles"
                />
              </div>

              <div className="cxp-play-demo-side">
                <div className="cxp-play-demo-readout">
                  <span className="cxp-demo-notation" data-motion="play-demo-notation" aria-live="polite">
                    {demo.notation}
                  </span>
                  <span className="cxp-demo-eval" data-motion="play-demo-eval">
                    {step === 0 ? 'Ready' : `Move ${step} of 3`}
                  </span>
                </div>

                <ol className="cxp-play-demo-moves" aria-label="Demo move list">
                  <li className={step >= 1 ? 'is-active' : ''}>1. e4</li>
                  <li className={step >= 2 ? 'is-active' : ''}>1… e5</li>
                  <li className={step >= 3 ? 'is-active' : ''}>2. Nf3</li>
                </ol>
                <span className="cxp-visually-hidden" aria-live="polite">
                  {history.length ? `Moves played: ${history.join(', ')}` : 'Demo game at the starting position.'}
                </span>

                <div className="cxp-play-demo-controls">
                  <button
                    type="button"
                    className="cxp-btn cxp-btn--gold cxp-btn--sm cxp-play-demo-button"
                    onClick={playNext}
                    data-motion="play-demo-button"
                  >
                    <span className="cxp-play-demo-sheen" data-motion="play-demo-sheen" aria-hidden="true" />
                    Play next move
                  </button>
                  <button
                    type="button"
                    className="cxp-btn cxp-btn--ghost cxp-btn--sm"
                    onClick={resetDemo}
                    data-motion="play-demo-reset"
                  >
                    <RotateCcw size={13} aria-hidden="true" /> Reset
                  </button>
                </div>

                <div className="cxp-play-modes" aria-label="Play mode previews">
                  {modes.map((mode, index) => (
                    <span key={mode} className={index === 0 ? 'is-active' : ''} data-motion="play-mode">
                      {mode}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="cxp-preview-note" data-motion="play-demo-note">
              Interactive frontend demo · no live engine, opponent, tournament
              server or ranking feed is connected.
            </p>
          </div>

          <div className="cxp-play-side">
            <div className="cxp-play-features">
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <article className="cxp-play-feature cxp-glass" key={feature.title} data-motion="play-feature">
                    <span className="cxp-play-feature-icon">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.body}</p>
                    </div>
                    <span className="cxp-tag">PREVIEW</span>
                  </article>
                )
              })}
            </div>

            <div className="cxp-play-extra">
              <div className="cxp-play-ladder cxp-glass" data-motion="play-ladder">
                <span className="cxp-mini-title">RATING LADDER · SAMPLE</span>
                {ladder.map((row) => (
                  <span className="cxp-play-ladder-row" key={row.label}>
                    <small>{row.label}</small>
                    <i>
                      <b data-motion="play-ladder-bar" style={{ width: row.fill }} />
                    </i>
                  </span>
                ))}
              </div>

              <div className="cxp-play-tournaments">
                {tournaments.map((tournament) => (
                  <article key={tournament.name} className="cxp-play-tournament cxp-glass" data-motion="play-tournament">
                    <span className="cxp-play-tournament-date">{tournament.date}</span>
                    <div>
                      <strong>{tournament.name}</strong>
                      <small>{tournament.meta}</small>
                    </div>
                    <span className="cxp-tag">PREVIEW</span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="cxp-section-note" data-motion="play-preview-note">
          Play modes, opponents, tournaments and ratings are presented as frontend
          previews. No live gameplay or competitive service is connected yet.
        </p>
      </MotionScope>
    </section>
  )
}
