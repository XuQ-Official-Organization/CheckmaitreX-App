import type { CSSProperties } from 'react'
import { Radio } from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

const equalizerBars = [0.42, 0.78, 0.56, 0.94, 0.64, 0.86, 0.5, 0.72]

const tickerItems = ['LIVE EVENTS', 'GAME HIGHLIGHTS', 'PLAYER STORIES', 'OPENING LAB', 'CHESS CULTURE']

export default function Scene06Watch({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-watch"
      phase={phase}
      className={`cxp-scene cxp-scene--watch is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-watch-bg" aria-hidden="true">
        <span className="cxp-watch-bg-glow" data-motion="watch-bg-glow" />
        <span className="cxp-watch-scan" data-motion="watch-scan" />
        <span className="cxp-watch-beam" data-motion="watch-beam" />
      </div>

      <div className="cxp-scene-stage" data-motion="watch-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="watch-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="watch-title">
            Chess is better <em>in motion.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="watch-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--watch">
          <div className="cxp-watch-stage">
            <div className="cxp-watch-frames" aria-hidden="true">
              <div className="cxp-watch-frame-slot cxp-watch-frame-slot--back">
                <div className="cxp-watch-frame cxp-watch-frame--back" data-motion="watch-frame-back">
                  <span className="cxp-watch-frame-pattern" />
                  <ChessPiece kind="rook" tone="gold" />
                  <small>ENDGAME LAB</small>
                </div>
              </div>
              <div className="cxp-watch-frame-slot cxp-watch-frame-slot--mid">
                <div className="cxp-watch-frame cxp-watch-frame--mid" data-motion="watch-frame-mid">
                  <span className="cxp-watch-frame-pattern" />
                  <ChessPiece kind="bishop" tone="ivory" />
                  <small>OPENING FILES</small>
                </div>
              </div>
              <div className="cxp-watch-frame-slot cxp-watch-frame-slot--front">
                <div className="cxp-watch-frame cxp-watch-frame--front" data-motion="watch-frame-front">
                  <span className="cxp-watch-frame-pattern" />
                  <span className="cxp-watch-frame-glow" />
                  <ChessPiece kind="queen" tone="gold" />
                  <span className="cxp-watch-frame-meta">
                    <strong>The Golden Age of Attack</strong>
                    <small>FILM · 12:40 · CONCEPT PREVIEW</small>
                  </span>
                </div>
              </div>
            </div>

            <IntroTarget
              phase={phase}
              onActivate={onActivate}
              label={meta.targetLabel}
              motion={meta.targetMotion}
              buttonRef={targetRef}
              className="cxp-watch-lens"
            >
              <span className="cxp-watch-lens-halo" data-motion="watch-lens-halo" aria-hidden="true" />
              <span className="cxp-watch-rings" data-motion="watch-rings" aria-hidden="true" />
              <span className="cxp-watch-rings cxp-watch-rings--two" data-motion="watch-rings" aria-hidden="true" />
              <span className="cxp-watch-rings cxp-watch-rings--three" data-motion="watch-rings" aria-hidden="true" />
              <span className="cxp-watch-aperture" data-motion="watch-aperture" aria-hidden="true">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="43" className="cxp-watch-aperture-ring" />
                  {Array.from({ length: 6 }, (_, index) => (
                    <line
                      key={index}
                      x1="50"
                      y1="50"
                      x2={50 + 39 * Math.cos((index * Math.PI) / 3 + 0.35)}
                      y2={50 + 39 * Math.sin((index * Math.PI) / 3 + 0.35)}
                      className="cxp-watch-aperture-blade"
                    />
                  ))}
                  <circle cx="50" cy="50" r="27" className="cxp-watch-aperture-iris" />
                </svg>
              </span>
              <span className="cxp-watch-lens-core" aria-hidden="true">
                <Radio size={22} />
              </span>
            </IntroTarget>
          </div>

          <div className="cxp-watch-strip" aria-hidden="true">
            <div className="cxp-watch-eq" data-motion="watch-eq">
              {equalizerBars.map((height, index) => (
                <i
                  key={index}
                  style={{ '--bar-height': height } as CSSProperties}
                />
              ))}
            </div>
            <div className="cxp-watch-caption" data-motion="watch-caption">
              <span>NOW DISCOVERING</span>
              <strong>Chess, in motion.</strong>
            </div>
          </div>

          <div className="cxp-watch-ticker" aria-hidden="true" data-motion="watch-ticker">
            {tickerItems.map((item) => (
              <span key={item}>{item}<i>◆</i></span>
            ))}
          </div>

          <p className="cxp-scene-hint" data-motion="watch-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>

      <p className="cxp-scene-note" data-motion="watch-note">
        {meta.note}
      </p>
    </MotionScope>
  )
}
