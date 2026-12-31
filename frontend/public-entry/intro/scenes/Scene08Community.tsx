import type { CSSProperties } from 'react'
import { MessageCircle, Shield, UserRound, Users } from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

const communityNodes = [
  { label: 'Anna', top: 6, left: 50 },
  { label: 'Luca', top: 26, left: 88 },
  { label: 'Mira', top: 72, left: 88 },
  { label: 'Tariq', top: 92, left: 50 },
  { label: 'Noor', top: 72, left: 12 },
  { label: 'Elio', top: 26, left: 12 },
]

const communityLinks = [
  { x2: 50, y2: 6 },
  { x2: 88, y2: 26 },
  { x2: 88, y2: 72 },
  { x2: 50, y2: 92 },
  { x2: 12, y2: 72 },
  { x2: 12, y2: 26 },
]

const clubs = ['Knights Club', 'Endgame Society', 'Junior Academy']

export default function Scene08Community({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-community"
      phase={phase}
      className={`cxp-scene cxp-scene--community is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-community-bg" aria-hidden="true">
        <span className="cxp-community-aurora" data-motion="community-aurora" />
        <span className="cxp-community-orbit" data-motion="community-orbit" />
      </div>

      <div className="cxp-scene-stage" data-motion="community-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="community-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="community-title">
            No good game is <em>played alone.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="community-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--community">
          <div className="cxp-community-layout">
            <div className="cxp-community-constellation">
              <svg
                className="cxp-community-links"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="43" className="cxp-community-ring" />
                {communityLinks.map((link, index) => (
                  <line
                    key={index}
                    x1="50"
                    y1="50"
                    x2={link.x2}
                    y2={link.y2}
                    data-motion="community-link"
                    pathLength="1"
                  />
                ))}
              </svg>

              {communityNodes.map((node) => (
                <span
                  key={node.label}
                  className="cxp-community-node-slot"
                  style={{ top: `${node.top}%`, left: `${node.left}%` } as CSSProperties}
                >
                  <span className="cxp-community-node" data-motion="community-node">
                    <i>
                      <UserRound size={15} aria-hidden="true" />
                    </i>
                    <small>{node.label}</small>
                  </span>
                </span>
              ))}

              <div className="cxp-community-target-slot">
                <IntroTarget
                  phase={phase}
                  onActivate={onActivate}
                  label={meta.targetLabel}
                  motion={meta.targetMotion}
                  buttonRef={targetRef}
                  className="cxp-community-target"
                >
                  <span
                    className="cxp-community-target-halo"
                    data-motion="community-target-halo"
                    aria-hidden="true"
                  />
                  <span
                    className="cxp-community-target-ring"
                    data-motion="community-rings"
                    aria-hidden="true"
                  />
                  <span className="cxp-community-sigil">
                    <img src={checkmaitrexLogo} alt="" />
                  </span>
                </IntroTarget>
              </div>
            </div>

            <div className="cxp-community-side">
              <div className="cxp-community-bubble cxp-community-bubble--a" data-motion="community-bubble-a">
                <span className="cxp-community-bubble-icon">
                  <MessageCircle size={15} aria-hidden="true" />
                </span>
                <span>
                  <strong>Club night · Thursday</strong>
                  <small>Sharing opening ideas and endgame puzzles.</small>
                </span>
              </div>
              <div className="cxp-community-bubble cxp-community-bubble--b" data-motion="community-bubble-b">
                <span className="cxp-community-bubble-icon">
                  <Users size={15} aria-hidden="true" />
                </span>
                <span>
                  <strong>“What a game!”</strong>
                  <small>Discussing a brilliant sacrifice with the club.</small>
                </span>
              </div>

              <div className="cxp-community-clubs" aria-label="Chess clubs preview">
                {clubs.map((club) => (
                  <span key={club} data-motion="community-clubs">
                    <Shield size={13} aria-hidden="true" />
                    {club}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="community-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>

      <p className="cxp-scene-note" data-motion="community-note">
        {meta.note}
      </p>
    </MotionScope>
  )
}
