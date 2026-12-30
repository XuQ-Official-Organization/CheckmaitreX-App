import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, Copy, Flame, Pause, Play, Sparkles } from 'lucide-react'

import CssStreakFlame from '../components/CssStreakFlame'
import StreakFlame3D, {
  FLAME_QUALITY_PRESETS,
  type FlameMetrics,
  type FlameQuality,
} from '../components/StreakFlame3D'
import { getEvolutionMarkCount, getNextMilestone } from '../data/streakConfig'
import { getStreakTierTheme } from '../data/streakTheme'
import '../styles/StreakFlameLab.css'

type ViewMode = '3d' | 'css' | 'compare'

type BadgeStageProps = {
  days: number
  flame: '3d' | 'css'
  quality: FlameQuality
  paused: boolean
  reducedMotion: boolean
  forceFallback: boolean
  onMetrics?: (metrics: FlameMetrics) => void
}

function BadgeStage({
  days,
  flame,
  quality,
  paused,
  reducedMotion,
  forceFallback,
  onMetrics,
}: BadgeStageProps) {
  const theme = getStreakTierTheme(days)
  const marks = getEvolutionMarkCount(days)
  const show3D = flame === '3d' && !forceFallback

  return (
    <div
      className={`cx-shared-streak-badge cx-shared-streak-${theme.tier} cx-shared-streak-badge--large cx-flame-lab-badge`}
      role="img"
      aria-label={`${days} day ${theme.tier} streak badge`}
      data-tier={theme.tier}
      data-days={days}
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
            { length: marks },
            (_, index) => (
              <span
                key={index}
                className="cx-shared-streak-evolution-mark"
                style={{
                  transform: `rotate(${(360 / marks) * index}deg) translateY(-82px)`,
                }}
              />
            ),
          )}
        </span>

        {show3D ? (
          <StreakFlame3D
            days={days}
            quality={quality}
            paused={paused}
            reducedMotion={reducedMotion}
            onMetrics={onMetrics}
          />
        ) : (
          <CssStreakFlame />
        )}

        <span
          className="cx-shared-streak-sparks"
          aria-hidden="true"
        >
          <Sparkles className="cx-shared-streak-spark spark-one" />
          <Sparkles className="cx-shared-streak-spark spark-two" />
          <Sparkles className="cx-shared-streak-spark spark-three" />
        </span>
      </span>
    </div>
  )
}

const DAY_PRESETS = [
  1, 29, 30, 59, 60, 99, 100, 299, 300, 499, 500,
  999, 1000, 1499, 1500, 1824, 1825, 3649, 3650, 4000,
]

function StreakFlameLabPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const daysParam = searchParams.get('days')
  const paramDays = daysParam === null ? NaN : Number(daysParam)
  const paramQuality = searchParams.get('quality')
  const paramView = searchParams.get('view')

  const [days, setDays] = useState(() => (
    Number.isFinite(paramDays) && paramDays >= 0
      ? Math.min(4000, Math.floor(paramDays))
      : 1
  ))
  const [daysInput, setDaysInput] = useState(String(days))
  const [quality, setQuality] = useState<FlameQuality>(
    paramQuality === 'low' || paramQuality === 'high'
      ? paramQuality
      : 'medium',
  )
  const [view, setView] = useState<ViewMode>(
    paramView === 'css' || paramView === 'compare' ? paramView : '3d',
  )
  const [paused, setPaused] = useState(searchParams.get('paused') === '1')
  const [reducedMotion, setReducedMotion] = useState(
    searchParams.get('reduced') === '1',
  )
  const [forceFallback, setForceFallback] = useState(
    searchParams.get('fallback') === '1',
  )
  const [metrics, setMetrics] = useState<FlameMetrics | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  useEffect(() => {
    if (!copied) return

    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const theme = getStreakTierTheme(days)
  const nextMilestone = getNextMilestone(days)
  const preset = FLAME_QUALITY_PRESETS[quality]
  const compare = view === 'compare'

  const handleCopyLink = async () => {
    const params = new URLSearchParams({
      days: String(days),
      quality,
      view,
      paused: paused ? '1' : '0',
      reduced: reducedMotion ? '1' : '0',
      fallback: forceFallback ? '1' : '0',
    })
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setCopyFailed(false)
    } catch {
      setCopyFailed(true)
    }
  }

  return (
    <main
      className="cx-flame-lab-page"
      data-reduced={reducedMotion ? 'true' : 'false'}
    >
      <header className="cx-flame-lab-header">
        <button
          type="button"
          className="cx-flame-lab-back"
          onClick={() => navigate('/streak')}
        >
          <ArrowLeft size={17} />
          Back to streak
        </button>

        <div>
          <span className="cx-flame-lab-eyebrow">
            FLAME LAB · APPEARANCE ONLY
          </span>
          <h1>3D Streak Flame Lab</h1>
        </div>

        <span className="cx-flame-lab-badge-pill">
          126 × 145 body · 158 × 174 glow
        </span>
      </header>

      <p className="cx-flame-lab-intro">
        Isolated flame lab for the streak badge. The production
        /streak badge now switches between the original CSS 2D flame
        and a high-quality 3D flame. This page compares every tier and
        can force the CSS fallback. Streak data and the backend are
        unchanged.
      </p>

      <div className="cx-flame-lab-layout">
        <section className="cx-flame-lab-panel cx-flame-lab-stage-panel">
          <div className="cx-flame-lab-panel-heading">
            <div>
              <span className="cx-flame-lab-label">LIVE BADGE CONTEXT</span>
              <h2>{theme.label} · {days} days</h2>
            </div>

            <span
              className="cx-flame-lab-pill"
              style={{
                color: theme.color,
                borderColor: `${theme.color}66`,
              }}
            >
              <Flame size={13} />
              Gold core fixed
            </span>
          </div>

          <div className="cx-flame-lab-badge-stage">
            {compare ? (
              <div className="cx-flame-lab-compare">
                <div className="cx-flame-lab-compare-item">
                  <span className="cx-flame-lab-compare-label">
                    CSS 2D
                  </span>
                  <BadgeStage
                    days={days}
                    flame="css"
                    quality={quality}
                    paused={paused}
                    reducedMotion={reducedMotion}
                    forceFallback={forceFallback}
                  />
                </div>

                <div className="cx-flame-lab-compare-item">
                  <span className="cx-flame-lab-compare-label">
                    {forceFallback ? 'CSS fallback · forced' : '3D · high quality'}
                  </span>
                  <BadgeStage
                    days={days}
                    flame="3d"
                    quality={quality}
                    paused={paused}
                    reducedMotion={reducedMotion}
                    forceFallback={forceFallback}
                    onMetrics={setMetrics}
                  />
                </div>
              </div>
            ) : (
              <BadgeStage
                days={days}
                flame={view === 'css' ? 'css' : '3d'}
                quality={quality}
                paused={paused}
                reducedMotion={reducedMotion}
                forceFallback={forceFallback}
                onMetrics={view === '3d' ? setMetrics : undefined}
              />
            )}
          </div>

          <div className="cx-flame-lab-legend">
            <span>
              <i style={{ background: '#fff3c4' }} />
              Gold core
            </span>
            <span>
              <i style={{ background: '#ffab3d' }} />
              Mid gold
            </span>
            <span>
              <i style={{ background: '#d9481a' }} />
              Edge
            </span>
            <span>
              <i style={{ background: theme.color }} />
              Tier glow · outer only
            </span>
          </div>
        </section>

        <section className="cx-flame-lab-panel cx-flame-lab-controls">
          <div className="cx-flame-lab-section">
            <span className="cx-flame-lab-label">STREAK DAYS</span>

            <div className="cx-flame-lab-days-row">
              <input
                className="cx-flame-lab-range"
                type="range"
                min={0}
                max={4000}
                step={1}
                value={days}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  const nextDays = Math.max(0, Math.min(4000, next))
                  setDays(nextDays)
                  setDaysInput(String(nextDays))
                }}
                aria-label="Streak days"
              />

              <input
                className="cx-flame-lab-number"
                type="number"
                min={0}
                max={4000}
                value={daysInput}
                onChange={(event) => {
                  const raw = event.target.value
                  setDaysInput(raw)
                  if (raw === '') return
                  const next = Number(raw)
                  if (Number.isFinite(next)) {
                    const nextDays = Math.max(0, Math.min(4000, Math.floor(next)))
                    setDays(nextDays)
                  }
                }}
                onBlur={() => setDaysInput(String(days))}
                aria-label="Streak days, numeric input"
              />
            </div>

            <div className="cx-flame-lab-presets">
              {DAY_PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`cx-flame-lab-chip ${days === value ? 'is-active' : ''}`}
                  onClick={() => {
                  setDays(value)
                  setDaysInput(String(value))
                }}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="cx-flame-lab-section">
            <span className="cx-flame-lab-label">TIER</span>

            <div className="cx-flame-lab-tier">
              <span
                className="cx-flame-lab-tier-dot"
                style={{
                  background: theme.color,
                  boxShadow: `0 0 14px ${theme.glow}`,
                }}
              />

              <div>
                <strong>{theme.label}</strong>
                <span>
                  {theme.minDays === 0
                    ? 'Current tier: Starter'
                    : `Unlocked at ${theme.minDays}+ days`}
                </span>
              </div>

              <span className="cx-flame-lab-tier-next">
                Next: {nextMilestone}
              </span>
            </div>

            <p className="cx-flame-lab-small">
              Thresholds unchanged: 30 / 60 / 100 / 300 / 500 / 1,000 /
              1,500 / 1,825 / 3,650. Gold core stays gold at every tier;
              tier color is limited to the outer glow, ring, and sparks.
            </p>
          </div>

          <div className="cx-flame-lab-section">
            <span className="cx-flame-lab-label">QUALITY</span>

            <div className="cx-flame-lab-segmented">
              {(['low', 'medium', 'high'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`cx-flame-lab-segment ${quality === value ? 'is-active' : ''}`}
                  onClick={() => setQuality(value)}
                >
                  {value[0].toUpperCase() + value.slice(1)}
                </button>
              ))}
            </div>

            <p className="cx-flame-lab-small">
              DPR cap {preset.dpr} · {preset.particles} embers · body 126 × 145
              · glow 158 × 174.
            </p>
          </div>

          <div className="cx-flame-lab-section">
            <span className="cx-flame-lab-label">BEHAVIOR</span>

            <div className="cx-flame-lab-toggles">
              <button
                type="button"
                className={`cx-flame-lab-toggle ${paused ? 'is-active' : ''}`}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? 'Play' : 'Pause'}
              </button>

              <button
                type="button"
                className={`cx-flame-lab-toggle ${reducedMotion ? 'is-active' : ''}`}
                onClick={() => setReducedMotion((value) => !value)}
              >
                <Sparkles size={14} />
                Reduced motion
              </button>

              <button
                type="button"
                className={`cx-flame-lab-toggle ${forceFallback ? 'is-active' : ''}`}
                onClick={() => setForceFallback((value) => !value)}
              >
                CSS fallback
              </button>
            </div>
          </div>

          <div className="cx-flame-lab-section">
            <span className="cx-flame-lab-label">VIEW</span>

            <div className="cx-flame-lab-segmented">
              <button
                type="button"
                className={`cx-flame-lab-segment ${view === '3d' ? 'is-active' : ''}`}
                onClick={() => setView('3d')}
              >
                3D
              </button>
              <button
                type="button"
                className={`cx-flame-lab-segment ${view === 'css' ? 'is-active' : ''}`}
                onClick={() => setView('css')}
              >
                CSS
              </button>
              <button
                type="button"
                className={`cx-flame-lab-segment ${view === 'compare' ? 'is-active' : ''}`}
                onClick={() => setView('compare')}
              >
                Compare
              </button>
            </div>

            <button
              type="button"
              className="cx-flame-lab-copy"
              onClick={handleCopyLink}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied
                ? 'Link copied'
                : copyFailed
                  ? 'Copy failed'
                  : 'Copy link'}
            </button>
          </div>
        </section>
      </div>

      <section className="cx-flame-lab-panel cx-flame-lab-readout-panel">
        <span className="cx-flame-lab-label">READOUT</span>

        <div className="cx-flame-lab-readout">
          <div>
            <span>FLAME BODY</span>
            <strong>126 × 145</strong>
          </div>
          <div>
            <span>OUTER GLOW</span>
            <strong>158 × 174</strong>
          </div>
          <div>
            <span>BADGE</span>
            <strong>190 × 190</strong>
          </div>
          <div>
            <span>COMPACT</span>
            <strong>38 × 38 · unchanged CSS</strong>
          </div>
          <div>
            <span>QUALITY</span>
            <strong>{preset.particles} embers · DPR {preset.dpr}</strong>
          </div>
          <div>
            <span>LIVE METRICS</span>
            <strong>
              {metrics
                ? `${Math.round(metrics.fps)} fps · ${metrics.drawCalls} draws · ${metrics.particles} particles · DPR ${metrics.dpr.toFixed(2)}`
                : view === 'css'
                  ? 'CSS only · no WebGL canvas'
                  : 'Waiting for frame…'}
            </strong>
          </div>
          <div>
            <span>TIER</span>
            <strong>{theme.label} ({days})</strong>
          </div>
          <div>
            <span>NEXT MILESTONE</span>
            <strong>{nextMilestone} days</strong>
          </div>
        </div>

        <p className="cx-flame-lab-note">
          Prototype only: no backend, no persistence, and no changes to the
          production streak badge. The gold core is intentionally fixed to
          the gold/orange/red ramp; tier colors are applied only to the outer
          glow, ring, and sparks, matching the current tier thresholds.
        </p>
      </section>
    </main>
  )
}

export default StreakFlameLabPage