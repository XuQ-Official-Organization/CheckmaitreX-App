
export type TournamentStatus = 'Ended' | 'Live' | 'Upcoming'

export type TournamentFormat =
  | 'Arena'
  | 'Swiss System'
  | 'Knockout'
  | 'Round Robin'

export type Tournament = {
  id: number
  name: string
  status: TournamentStatus
  format: TournamentFormat
  timeControl: string
  category: string
  variant: string
  mode: string
  minRating: number
  maxRating: number
  players: number
  capacity: number
  rounds: number
  startAt: string
  registrationDeadline: string
  organizer: string
  prize: string
  description: string
  rules: string[]
}

export const tournaments: Tournament[] = [
  {
    id: 1,
    name: 'CCC Weekly Rapid Arena',
    status: 'Live',
    format: 'Arena',
    timeControl: '10+0',
    category: 'Rapid',
    variant: 'Standard',
    mode: 'Rated',
    minRating: 0,
    maxRating: 2000,
    players: 24,
    capacity: 50,
    rounds: 5,
    startAt: '2026-11-15T08:00:00+08:00',
    registrationDeadline: '2026-11-15T07:55:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'CCC Points',
    description:
      'A weekly rapid competition for CheckmaîtréX Chess Club members and eligible participants.',
    rules: [
      'Standard chess rules apply.',
      'Players must follow the tournament time control.',
      'Fair play and respectful conduct are required.',
    ],
  },
  {
    id: 2,
    name: 'CCC Blitz Championship',
    status: 'Upcoming',
    format: 'Swiss System',
    timeControl: '5+0',
    category: 'Blitz',
    variant: 'Standard',
    mode: 'Rated',
    minRating: 500,
    maxRating: 2500,
    players: 32,
    capacity: 64,
    rounds: 7,
    startAt: '2026-11-16T19:00:00+08:00',
    registrationDeadline: '2026-11-16T18:45:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'Trophy and CCC Points',
    description:
      'A competitive blitz tournament with multiple rounds and a final leaderboard.',
    rules: [
      'The tournament uses a Swiss System format.',
      'Players are expected to be available for all rounds.',
      'Fair play and respectful conduct are required.',
    ],
  },
  {
    id: 3,
    name: 'CCC Beginner Friendly Arena',
    status: 'Upcoming',
    format: 'Arena',
    timeControl: '10+1',
    category: 'Rapid',
    variant: 'Standard',
    mode: 'Casual',
    minRating: 0,
    maxRating: 1200,
    players: 18,
    capacity: 40,
    rounds: 5,
    startAt: '2026-11-18T16:00:00+08:00',
    registrationDeadline: '2026-11-18T15:45:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'Participation Recognition',
    description:
      'A welcoming tournament designed for developing players.',
    rules: [
      'The tournament is intended for developing players.',
      'Players must follow the time control.',
      'Respectful conduct is required.',
    ],
  },
  {
    id: 4,
    name: 'CCC Chess960 Challenge',
    status: 'Upcoming',
    format: 'Knockout',
    timeControl: '5+3',
    category: 'Blitz',
    variant: 'Chess960',
    mode: 'Unrated',
    minRating: 0,
    maxRating: 3000,
    players: 12,
    capacity: 32,
    rounds: 5,
    startAt: '2026-11-20T18:00:00+08:00',
    registrationDeadline: '2026-11-20T17:45:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'CCC Points',
    description:
      'Explore creative opening positions in a Chess960 competition.',
    rules: [
      'Chess960 rules apply.',
      'The tournament uses a Knockout format.',
      'Fair play and respectful conduct are required.',
    ],
  },
  {
    id: 5,
    name: 'CCC Monthly Classical',
    status: 'Ended',
    format: 'Round Robin',
    timeControl: '30+10',
    category: 'Classical',
    variant: 'Standard',
    mode: 'Rated',
    minRating: 800,
    maxRating: 2500,
    players: 28,
    capacity: 32,
    rounds: 5,
    startAt: '2026-11-01T10:00:00+08:00',
    registrationDeadline: '2026-11-01T09:45:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'Trophy and CCC Points',
    description:
      'The monthly classical tournament has concluded.',
    rules: [
      'Standard chess rules apply.',
      'The tournament uses a Round Robin format.',
      'Final standings determine the results.',
    ],
  },
  {
    id: 6,
    name: 'CCC Weekend Bullet',
    status: 'Ended',
    format: 'Swiss System',
    timeControl: '2+1',
    category: 'Bullet',
    variant: 'Standard',
    mode: 'Rated',
    minRating: 0,
    maxRating: 2000,
    players: 40,
    capacity: 40,
    rounds: 9,
    startAt: '2026-11-03T20:00:00+08:00',
    registrationDeadline: '2026-11-03T19:45:00+08:00',
    organizer: 'CheckmaîtréX Chess Club',
    prize: 'CCC Points',
    description: 'A fast-paced weekend bullet tournament.',
    rules: [
      'Standard chess rules apply.',
      'The tournament uses a Swiss System format.',
      'Fair play and respectful conduct are required.',
    ],
  },
]

const SAVED_KEY = 'cx_saved_tournaments'
const REGISTERED_KEY = 'cx_registered_tournaments'

function readIds(key: string): number[] {
  if (typeof window === 'undefined') return []

  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value)
      ? value.filter((id): id is number => typeof id === 'number')
      : []
  } catch {
    return []
  }
}

function writeIds(key: string, ids: number[]) {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

export const getSavedTournamentIds = () => readIds(SAVED_KEY)

export const getRegisteredTournamentIds = () => readIds(REGISTERED_KEY)

export function toggleSavedTournament(id: number) {
  const current = getSavedTournamentIds()
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id]

  writeIds(SAVED_KEY, next)
  return next
}

export function registerForTournament(id: number) {
  const tournament = tournaments.find((item) => item.id === id)

  if (!tournament || tournament.status !== 'Upcoming') {
    return { success: false, ids: getRegisteredTournamentIds() }
  }

  if (new Date() >= new Date(tournament.registrationDeadline)) {
    return { success: false, ids: getRegisteredTournamentIds() }
  }

  const current = getRegisteredTournamentIds()

  if (current.includes(id) || tournament.players >= tournament.capacity) {
    return { success: false, ids: current }
  }

  const next = [...current, id]
  writeIds(REGISTERED_KEY, next)

  return { success: true, ids: next }
}

export function withdrawFromTournament(id: number) {
  const next = getRegisteredTournamentIds().filter(
    (item) => item !== id,
  )

  writeIds(REGISTERED_KEY, next)
  return next
}
