import { Award, Crown, Flame, Star, Swords, Trophy } from 'lucide-react'
import type { CSSProperties } from 'react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

const ratingRows = [
  { label: 'Bullet', value: '1842', fill: 0.74 },
  { label: 'Blitz', value: '1720', fill: 0.68 },
  { label: 'Rapid', value: '1650', fill: 0.62 },
  { label: 'Classical', value: '1904', fill: 0.8 },
  { label: 'Daily', value: '2012', fill: 0.86 },
]

const historyRows = [
  { result: 'win', label: 'vs. Bot · Blitz 5+0', delta: '+12' },
  { result: 'win', label: 'vs. Club rival · Rapid 10+0', delta: '+9' },
  { result: 'draw', label: 'vs. Study partner · Daily', delta: '0' },
]

const medals = [
  { icon: Trophy, label: 'Tactician' },
  { icon: Flame, label: 'Streak 30' },
  { icon: Star, label: 'Brilliant' },
]

export default function Scene07Identity({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-identity"
      phase={phase}
      className={`cxp-scene cxp-scene--identity is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-id-bg" aria-hidden="true">
        <span className="cxp-id-bg-glow" data-motion="identity-bg-glow" />
        <span className="cxp-id-bg-grid" data-motion="identity-bg-grid" />
      </div>

      <div className="cxp-scene-stage" data-motion="identity-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="identity-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="identity-title">
            Your chess story, <em>written in moves.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="identity-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--identity">
          <div className="cxp-id-layout">
            <div className="cxp-id-card" data-motion="identity-card">
              <div className="cxp-id-cover" data-motion="identity-ribbon" aria-hidden="true">
                <span />
              </div>
              <span className="cxp-id-scan" data-motion="identity-scan" aria-hidden="true" />

              <IntroTarget
                phase={phase}
                onActivate={onActivate}
                label={meta.targetLabel}
                motion={meta.targetMotion}
                buttonRef={targetRef}
                className="cxp-id-crest"
              >
                <span className="cxp-id-halo" data-motion="identity-halo" aria-hidden="true" />
                <span className="cxp-id-crest-core" data-motion="identity-crest-core">
                  <img src={checkmaitrexLogo} alt="" />
                </span>
              </IntroTarget>

              <div className="cxp-id-name">
                <strong>Checkmate!</strong>
                <small>@knighterrant · player profile preview</small>
              </div>
              <span className="cxp-id-tier" data-motion="identity-tier">
                <Crown size={13} aria-hidden="true" /> GOLD TIER
              </span>

              <div className="cxp-id-medals">
                {medals.map((medal) => {
                  const Icon = medal.icon
                  return (
                    <span key={medal.label} data-motion="identity-medals">
                      <i>
                        <Icon size={15} aria-hidden="true" />
                      </i>
                      <small>{medal.label}</small>
                    </span>
                  )
                })}
              </div>

              <div className="cxp-id-history">
                {historyRows.map((row) => (
                  <span key={row.label} className={`cxp-id-history-row is-${row.result}`} data-motion="identity-history-row">
                    <i>
                      {row.result === 'win' ? <Trophy size={13} aria-hidden="true" /> : <Swords size={13} aria-hidden="true" />}
                    </i>
                    <small>{row.label}</small>
                    <b>{row.delta}</b>
                  </span>
                ))}
              </div>
            </div>

            <div className="cxp-id-side">
              <div className="cxp-id-ratings" data-motion="identity-ratings">
                <span className="cxp-id-side-title">RATINGS · SAMPLE DATA</span>
                {ratingRows.map((row) => (
                  <span key={row.label} className="cxp-id-rating-row">
                    <small>{row.label}</small>
                    <i className="cxp-id-rating-track">
                      <b
                        data-motion="identity-rating-fill"
                        style={{ '--rating-base': row.fill } as CSSProperties}
                      />
                    </i>
                    <strong>{row.value}</strong>
                  </span>
                ))}
              </div>

              <div className="cxp-id-progress">
                <div className="cxp-id-progress-ring" data-motion="identity-progress">
                  <svg viewBox="0 0 64 64" aria-hidden="true">
                    <circle cx="32" cy="32" r="26" className="cxp-id-ring-track" />
                    <circle cx="32" cy="32" r="26" className="cxp-id-ring-arc" pathLength="1" />
                  </svg>
                  <span className="cxp-id-progress-glow" data-motion="identity-progress-glow" aria-hidden="true" />
                </div>
                <span>
                  <strong>Level 27</strong>
                  <small>Path to Master · preview</small>
                </span>
              </div>

              <span className="cxp-id-badge" data-motion="identity-achievements">
                <Award size={15} aria-hidden="true" /> 24 achievements · preview
              </span>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="identity-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>

      <p className="cxp-scene-note" data-motion="identity-note">
        {meta.note}
      </p>
    </MotionScope>
  )
}
