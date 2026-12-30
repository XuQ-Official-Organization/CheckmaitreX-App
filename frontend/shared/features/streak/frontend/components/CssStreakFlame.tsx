import { Flame } from 'lucide-react'
import '../styles/StreakBadge.css'

/**
 * The existing CSS/Lucide flame markup. Used for:
 * - the side-by-side prototype comparison
 * - the WebGL-unavailable fallback
 * - the reduced-motion fallback, if the 3D scene cannot run
 */
function CssStreakFlame() {
  return (
    <span
      className="cx-shared-streak-flame"
      aria-hidden="true"
    >
      <Flame className="cx-shared-streak-flame-layer cx-shared-streak-flame-outer" />
      <Flame className="cx-shared-streak-flame-layer cx-shared-streak-flame-inner" />
      <Flame className="cx-shared-streak-flame-icon" />
    </span>
  )
}

export default CssStreakFlame