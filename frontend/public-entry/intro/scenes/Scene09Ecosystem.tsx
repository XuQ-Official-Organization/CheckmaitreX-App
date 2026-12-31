import type { CSSProperties } from 'react'
import {
  GraduationCap,
  Swords,
  UserRound,
  Users,
  Video,
} from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

const ecoNodes = [
  { label: 'Play', icon: Swords, top: 2, left: 50 },
  { label: 'Learn', icon: GraduationCap, top: 24, left: 91 },
  { label: 'Watch', icon: Video, top: 76, left: 91 },
  { label: 'Identity', icon: UserRound, top: 96, left: 50 },
  { label: 'Community', icon: Users, top: 76, left: 9 },
  { label: 'MaîtronX', icon: null, top: 24, left: 9 },
]

const ecoBeams = [
  { x2: 50, y2: 2 },
  { x2: 91, y2: 24 },
  { x2: 91, y2: 76 },
  { x2: 50, y2: 96 },
  { x2: 9, y2: 76 },
  { x2: 9, y2: 24 },
]

export default function Scene09Ecosystem({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-ecosystem"
      phase={phase}
      className={`cxp-scene cxp-scene--ecosystem is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-eco-bg" aria-hidden="true">
        <span className="cxp-eco-bg-glow" data-motion="ecosystem-bg-glow" />
        <span className="cxp-eco-orbit cxp-eco-orbit--outer" data-motion="ecosystem-orbit-outer" />
        <span className="cxp-eco-orbit cxp-eco-orbit--inner" data-motion="ecosystem-orbit-inner" />
      </div>

      <div className="cxp-scene-stage" data-motion="ecosystem-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="ecosystem-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="ecosystem-title">
            One board. <em>Every dimension.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="ecosystem-body">
            {meta.body}
          </p>
          <span className="cxp-eco-chipline" data-motion="ecosystem-chipline">
            PLAY · LEARN · WATCH · IDENTITY · COMMUNITY · MAÎTRONX
          </span>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--ecosystem">
          <div className="cxp-eco-constellation">
            <span className="cxp-eco-ring cxp-eco-ring--a" data-motion="ecosystem-ring" aria-hidden="true" />
            <span className="cxp-eco-ring cxp-eco-ring--b" data-motion="ecosystem-ring" aria-hidden="true" />

            <svg
              className="cxp-eco-beams"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {ecoBeams.map((beam, index) => (
                <line
                  key={index}
                  x1="50"
                  y1="50"
                  x2={beam.x2}
                  y2={beam.y2}
                  data-motion="ecosystem-beam"
                  pathLength="1"
                />
              ))}
            </svg>

            {ecoNodes.map((node) => {
              const Icon = node.icon
              return (
                <span
                  key={node.label}
                  className="cxp-eco-node-slot"
                  style={{ top: `${node.top}%`, left: `${node.left}%` } as CSSProperties}
                >
                  <span className="cxp-eco-node" data-motion="ecosystem-node">
                    <i>
                      {Icon ? <Icon size={15} aria-hidden="true" /> : <b className="cxp-eco-mx">MX</b>}
                    </i>
                    <small>{node.label}</small>
                  </span>
                </span>
              )
            })}

            <div className="cxp-eco-core-slot">
              <IntroTarget
                phase={phase}
                onActivate={onActivate}
                label={meta.targetLabel}
                motion={meta.targetMotion}
                buttonRef={targetRef}
                className="cxp-eco-core"
              >
                <span className="cxp-eco-core-pulse" data-motion="ecosystem-core-pulse" aria-hidden="true" />
                <span className="cxp-eco-core-wave" data-motion="ecosystem-wave" aria-hidden="true" />
                <span className="cxp-eco-core-ring" aria-hidden="true" />
                <span className="cxp-eco-core-emblem">
                  <img src={checkmaitrexLogo} alt="" />
                </span>
              </IntroTarget>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="ecosystem-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>
    </MotionScope>
  )
}
