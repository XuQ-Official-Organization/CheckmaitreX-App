import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

const wordmark = Array.from('CheckmaîtréX')

export default function Scene10Finale({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-finale"
      phase={phase}
      className={`cxp-scene cxp-scene--finale is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-finale-bg" aria-hidden="true">
        <span className="cxp-finale-rays" data-motion="finale-beam" />
        <span className="cxp-finale-glow" data-motion="finale-glow" />
        <span className="cxp-finale-bloom" data-motion="finale-bloom" />
      </div>

      <div className="cxp-finale-stage" data-motion="finale-stage">
        <p className="cxp-kicker cxp-finale-kicker" data-motion="finale-kicker">
          {meta.kicker}
        </p>

        <IntroTarget
          phase={phase}
          onActivate={onActivate}
          label={meta.targetLabel}
          motion={meta.targetMotion}
          buttonRef={targetRef}
          className="cxp-finale-target"
        >
          <span className="cxp-finale-halo" data-motion="finale-halo" aria-hidden="true" />
          <span className="cxp-finale-target-halo" data-motion="finale-target-halo" aria-hidden="true" />
          <span className="cxp-finale-emblem">
            <img src={checkmaitrexLogo} alt="" />
          </span>
        </IntroTarget>

        <h2
          className="cxp-finale-title"
          id="cxp-intro-scene-title"
          aria-label="CheckmaîtréX App"
          data-motion="finale-title"
        >
          {wordmark.map((letter, index) => (
            <span key={`${letter}-${index}`} data-motion="finale-letter" aria-hidden="true">
              {letter}
            </span>
          ))}
          <span className="cxp-finale-app" data-motion="finale-letter" aria-hidden="true">
            App
          </span>
        </h2>

        <p className="cxp-scene-body cxp-finale-body" data-motion="finale-body">
          {meta.body}
        </p>

        <span className="cxp-finale-rule" data-motion="finale-rule" aria-hidden="true" />

        <p className="cxp-finale-tagline" data-motion="finale-tagline">
          Calculate. Conquer. Checkmate.
        </p>
      </div>

      <p className="cxp-scene-hint cxp-finale-hint" data-motion="finale-hint">
        <span className="cxp-tap-glyph" aria-hidden="true" />
        {meta.hint}
      </p>
    </MotionScope>
  )
}
