export type GlassQuality = 'low' | 'medium' | 'high'

export type GlassQualitySignals = {
  hardwareConcurrency?: number
  deviceMemory?: number
  saveData?: boolean
  reducedMotion?: boolean
}

/**
 * Device → glass quality tier. Pure and testable: callers inject signals.
 *
 * Android-first policy: unknown devices default to `medium` (blur, no
 * displacement). `high` (with SVG refraction) requires strong hints.
 * Save-Data and reduced-motion always force `low` (near-opaque surfaces,
 * no backdrop-filter, no deformation animation).
 */
export function detectGlassQuality(signals: GlassQualitySignals): GlassQuality {
  if (signals.reducedMotion || signals.saveData) return 'low'
  const cores = signals.hardwareConcurrency
  const memory = signals.deviceMemory
  if ((cores !== undefined && cores <= 2) || (memory !== undefined && memory <= 1)) {
    return 'low'
  }
  if (cores !== undefined && cores >= 8 && memory !== undefined && memory >= 4) {
    return 'high'
  }
  return 'medium'
}

function browserSignals(): GlassQualitySignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  return {
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    saveData: nav.connection?.saveData ?? false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
}

/** Detect and apply the quality tier to <html data-glass-quality>. Returns it. */
export function applyGlassQuality(): GlassQuality {
  try {
    const quality = detectGlassQuality(browserSignals())
    document.documentElement.dataset.glassQuality = quality
    return quality
  } catch {
    document.documentElement.dataset.glassQuality = 'medium'
    return 'medium'
  }
}

export function currentGlassQuality(): GlassQuality {
  const current = document.documentElement.dataset.glassQuality
  if (current === 'low' || current === 'medium' || current === 'high') {
    return current
  }
  return applyGlassQuality()
}
