import { getBadgeTier } from './streakConfig'

export type StreakTierId =
  | 'starter'
  | 'awakened'
  | 'advanced'
  | 'master'
  | 'royal'
  | 'legendary'
  | 'mythic'
  | 'transcendent'
  | 'legacy'
  | 'eternal'

export type StreakTierTheme = {
  tier: StreakTierId
  label: string
  color: string
  glow: string
  minDays: number
}

// These values mirror the --badge-color / --badge-glow pairs in
// StreakBadge.css. The 3D prototype reads them so the canvas glow and the
// CSS aura, ring, and sparks stay in the same tier palette.
const STREAK_TIER_THEMES: Record<StreakTierId, Omit<StreakTierTheme, 'tier'>> = {
  starter: {
    label: 'Starter',
    color: '#d9b45b',
    glow: 'rgba(217, 180, 91, 0.35)',
    minDays: 0,
  },
  awakened: {
    label: 'Awakened',
    color: '#e7bd62',
    glow: 'rgba(231, 189, 98, 0.4)',
    minDays: 30,
  },
  advanced: {
    label: 'Advanced',
    color: '#9bd5ff',
    glow: 'rgba(80, 160, 255, 0.4)',
    minDays: 60,
  },
  master: {
    label: 'Master',
    color: '#c49aff',
    glow: 'rgba(160, 90, 255, 0.45)',
    minDays: 100,
  },
  royal: {
    label: 'Royal',
    color: '#ff9a62',
    glow: 'rgba(255, 100, 40, 0.45)',
    minDays: 300,
  },
  legendary: {
    label: 'Legendary',
    color: '#ffe9a1',
    glow: 'rgba(255, 210, 90, 0.6)',
    minDays: 500,
  },
  mythic: {
    label: 'Mythic',
    color: '#a9e7ff',
    glow: 'rgba(80, 200, 255, 0.55)',
    minDays: 1000,
  },
  transcendent: {
    label: 'Transcendent',
    color: '#d9e5ff',
    glow: 'rgba(150, 190, 255, 0.6)',
    minDays: 1500,
  },
  legacy: {
    label: 'Legacy',
    color: '#fff0b5',
    glow: 'rgba(255, 215, 115, 0.7)',
    minDays: 1825,
  },
  eternal: {
    label: 'Eternal',
    color: '#fff9df',
    glow: 'rgba(255, 235, 165, 0.85)',
    minDays: 3650,
  },
}

export function getStreakTierTheme(days: number): StreakTierTheme {
  const tier = getBadgeTier(days) as StreakTierId

  return {
    tier,
    ...STREAK_TIER_THEMES[tier],
  }
}