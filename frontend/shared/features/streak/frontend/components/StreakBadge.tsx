import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { Sparkles } from 'lucide-react'
import { getBadgeTier, getEvolutionMarkCount } from '../data/streakConfig'
import CssStreakFlame from './CssStreakFlame'
import StreakFlame3D from './StreakFlame3D'
import '../styles/StreakBadge.css'

type FlameMode = '2d' | '3d'

type StreakBadgeProps = {
  days: number
  size?: 'large' | 'compact'
  showModeSwitch?: boolean
}

const FLAME_MODE_STORAGE_KEY = 'checkmaitrex:streak-flame-mode'

function readFlameMode(): FlameMode {
  if (typeof window === 'undefined') {
    return '3d'
  }

  try {
    return window.localStorage.getItem(FLAME_MODE_STORAGE_KEY) === '2d'
      ? '2d'
      : '3d'
  } catch {
    return '3d'
  }
}

function getPrefersReducedMotion() {
  if (typeof window === 'undefined') {
    return false
  }

  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) {
      return
    }

    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)

    return () => query.removeEventListener('change', update)
  }, [])

  return reducedMotion
}

function StreakBadge({
  days,
  size = 'large',
  showModeSwitch = false,
}: StreakBadgeProps) {
  const safeDays = Math.max(0, Math.floor(days))
  const tier = getBadgeTier(safeDays)
  const evolutionMarks = getEvolutionMarkCount(safeDays)

  const [flameStyle, setFlameStyle] = useState<FlameMode>(readFlameMode)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    try {
      window.localStorage.setItem(FLAME_MODE_STORAGE_KEY, flameStyle)
    } catch {
      // Private mode / disabled storage: the choice still works for the session.
    }
  }, [flameStyle])

  const handleFallback = useCallback(() => {
    setFlameStyle('2d')
  }, [])

  const handleModeChange = useCallback((next: FlameMode) => {
    setFlameStyle(next)
  }, [])

  const isYearlyMilestone =
    safeDays > 0 && safeDays % 365 === 0

  const isFiveHundredMilestone =
    safeDays >= 500 && safeDays % 500 === 0

  // Slow, continuous visual evolution with no 1,000-day reset.
  const evolutionGlow = Math.min(
    Math.log1p(safeDays / 100) * 2,
    24,
  )

  const badge = (
    <span
      className={[
        'cx-shared-streak-badge',
        `cx-shared-streak-${tier}`,
        `cx-shared-streak-badge--${size}`,
        isYearlyMilestone
          ? 'cx-shared-streak-anniversary'
          : '',
        isFiveHundredMilestone
          ? 'cx-shared-streak-major-milestone'
          : '',
      ].filter(Boolean).join(' ')}
      role="img"
      aria-label={`${safeDays} day ${tier} streak badge`}
      data-tier={tier}
      data-days={safeDays}
      data-evolution-level={Math.floor(safeDays / 500)}
      style={{
        '--evolution-glow': `${evolutionGlow}px`,
      } as CSSProperties}
    >
      <span className="cx-shared-streak-art">
        <span className="cx-shared-streak-aura" />

        <span className="cx-shared-streak-legacy-radiance" />

        <span className="cx-shared-streak-orbit cx-shared-streak-orbit-one" />
        <span className="cx-shared-streak-orbit cx-shared-streak-orbit-two" />

        <span
          className="cx-shared-streak-evolution-marks"
          aria-hidden="true"
        >
          {Array.from(
            { length: evolutionMarks },
            (_, index) => (
              <span
                key={index}
                className="cx-shared-streak-evolution-mark"
                style={{
                  transform: `rotate(${(360 / evolutionMarks) * index}deg) translateY(-82px)`,
                }}
              />
            ),
          )}
        </span>

        {showModeSwitch && flameStyle === '3d' ? (
          <StreakFlame3D
            days={safeDays}
            quality="high"
            reducedMotion={reducedMotion}
            onFallback={handleFallback}
          />
        ) : (
          <CssStreakFlame />
        )}

        <span className="cx-shared-streak-sparks" aria-hidden="true">
          <Sparkles className="cx-shared-streak-spark spark-one" />
          <Sparkles className="cx-shared-streak-spark spark-two" />
          <Sparkles className="cx-shared-streak-spark spark-three" />
        </span>
      </span>
    </span>
  )

  if (!showModeSwitch) {
    return badge
  }

  return (
    <span className={`cx-shared-streak-badge-stack cx-shared-streak-${tier}`}>
      {badge}

      <span
        className="cx-shared-streak-flame-switch"
        role="group"
        aria-label="Flame style"
      >
        <button
          type="button"
          aria-pressed={flameStyle === '2d'}
          aria-label="2D CSS flame"
          onClick={() => handleModeChange('2d')}
        >
          2D
        </button>
        <button
          type="button"
          aria-pressed={flameStyle === '3d'}
          aria-label="3D high-quality flame"
          onClick={() => handleModeChange('3d')}
        >
          3D
        </button>
      </span>
    </span>
  )
}

export default StreakBadge
