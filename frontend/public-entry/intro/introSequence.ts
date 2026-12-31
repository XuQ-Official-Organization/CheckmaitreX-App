export type IntroSceneId =
  | 'opening'
  | 'world'
  | 'first'
  | 'play'
  | 'learn'
  | 'watch'
  | 'identity'
  | 'community'
  | 'ecosystem'
  | 'finale'

export interface IntroSceneMeta {
  id: IntroSceneId
  act: string
  kicker: string
  title: string
  body: string
  hint: string
  targetLabel: string
  note?: string
  targetMotion: string
  scope: string
}

export const INTRO_SCENES: readonly IntroSceneMeta[] = [
  {
    id: 'opening',
    act: 'ACT I · THE OPENING',
    kicker: 'CHECKMAÎTRÉX APP · A CHESS UNIVERSE',
    title: 'A universe of sixty-four squares.',
    body: 'Step into CheckmaîtréX App — a premium chess ecosystem forged around the board, where every move opens a new world.',
    hint: 'Tap the royal crest to begin',
    targetLabel: 'Royal crest of CheckmaîtréX App — begin the introduction',
    targetMotion: 'opening-target',
    scope: 'intro-opening',
  },
  {
    id: 'world',
    act: 'ACT II · THE CHESS WORLD',
    kicker: 'THE BOARD · EIGHT FILES · EIGHT RANKS',
    title: 'Every piece carries a story.',
    body: 'Thirty-two pieces wait on sixty-four squares. Each one moves by its own rule — and the knight is the most surprising of all.',
    hint: 'Tap the knight to wake the board',
    targetLabel: 'White knight on g1 — tap to wake the board and reveal its two legal moves',
    targetMotion: 'world-target',
    scope: 'intro-world',
  },
  {
    id: 'first',
    act: 'ACT III · THE FIRST MOVE',
    kicker: 'ONE SMALL STEP · THE GAME BEGINS',
    title: 'Every game begins with one small step.',
    body: 'A pawn moves one square forward — or two squares on its first move. Tap the pawn and watch it meet the centre of the board.',
    hint: 'Tap the pawn to play 1. e4',
    targetLabel: 'White pawn on e2 — tap to play the first move, 1. e4',
    note: 'Verified opening move · the pawn advances two squares from e2 to e4.',
    targetMotion: 'first-target',
    scope: 'intro-first',
  },
  {
    id: 'play',
    act: 'ACT IV · PLAY',
    kicker: 'THE ARENA',
    title: 'Play your way.',
    body: 'The game is under way: 1. e4 e5. Tap the knight to develop it — 2. Nf3 — and see how one move changes the whole board.',
    hint: 'Tap the knight to play 2. Nf3',
    targetLabel: 'White knight on g1 — tap to play 2. Nf3',
    note: 'Product preview · live games, multiplayer and rankings are not connected yet.',
    targetMotion: 'play-target',
    scope: 'intro-play',
  },
  {
    id: 'learn',
    act: 'ACT V · LEARN',
    kicker: 'THE ACADEMY',
    title: 'Master the game, one idea at a time.',
    body: 'Guided lessons, opening studies, puzzles, and a living chess dictionary — a training path built for real progress.',
    hint: 'Tap the lit lesson node to begin the path',
    targetLabel: 'Lit lesson node — tap to start the learning path',
    targetMotion: 'learn-target',
    scope: 'intro-learn',
  },
  {
    id: 'watch',
    act: 'ACT VI · WATCH',
    kicker: 'THE BROADCAST',
    title: 'Chess is better in motion.',
    body: 'Videos, events, highlights, and stories. Tune into the games and ideas shaping chess culture.',
    hint: 'Tap the broadcast lens to tune in',
    targetLabel: 'Broadcast lens — tap to open the chess media experience',
    note: 'Concept previews · no live video feed is connected.',
    targetMotion: 'watch-target',
    scope: 'intro-watch',
  },
  {
    id: 'identity',
    act: 'ACT VII · PLAYER IDENTITY',
    kicker: 'THE PLAYER CREST',
    title: 'Your chess story, written in moves.',
    body: 'Profile, ratings, game history, achievements, and progress — your identity on and off the board.',
    hint: 'Tap the crest to claim your identity',
    targetLabel: 'Player identity crest — tap to reveal the player profile preview',
    note: 'Preview profile · sample data only.',
    targetMotion: 'identity-target',
    scope: 'intro-identity',
  },
  {
    id: 'community',
    act: 'ACT VIII · COMMUNITY',
    kicker: 'THE CIRCLE',
    title: 'No good game is played alone.',
    body: 'Players, clubs, and conversations. A shared space for everyone who hears the call of the board.',
    hint: 'Tap the club sigil to connect the circle',
    targetLabel: 'Club sigil — tap to connect the community constellation',
    note: 'Community concept · social services are not connected yet.',
    targetMotion: 'community-target',
    scope: 'intro-community',
  },
  {
    id: 'ecosystem',
    act: 'ACT IX · THE ECOSYSTEM',
    kicker: 'ONE BOARD · EVERY DIMENSION',
    title: 'One board. Every dimension.',
    body: 'Play, learn, watch, connect, and grow. Every CheckmaîtréX App experience orbits the same sixty-four squares.',
    hint: 'Tap the core board to unite the ecosystem',
    targetLabel: 'Ecosystem core board — tap to unite the CheckmaîtréX App modules',
    targetMotion: 'ecosystem-target',
    scope: 'intro-ecosystem',
  },
  {
    id: 'finale',
    act: 'ACT X · THE GRAND REVEAL',
    kicker: 'CALCULATE · CONQUER · CHECKMATE',
    title: 'CheckmaîtréX App',
    body: 'The board is set. Your universe is ready.',
    hint: 'Tap the emblem to enter CheckmaîtréX App',
    targetLabel: 'CheckmaîtréX App emblem — enter the platform',
    targetMotion: 'finale-target',
    scope: 'intro-finale',
  },
] as const

export interface IntroAdvanceResult {
  nextIndex: number
  completed: boolean
}

/**
 * Pure scene advancement used by the intro controller and tests.
 * The final scene completes the intro instead of advancing past the end.
 */
export function advanceIntroScene(currentIndex: number): IntroAdvanceResult {
  if (currentIndex < 0) {
    return { nextIndex: 0, completed: false }
  }
  if (currentIndex >= INTRO_SCENES.length - 1) {
    return { nextIndex: currentIndex, completed: true }
  }
  return { nextIndex: currentIndex + 1, completed: false }
}
