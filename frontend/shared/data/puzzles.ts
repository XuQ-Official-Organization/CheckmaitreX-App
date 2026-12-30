export type PlayablePuzzle = {
  id: string
  title: string
  theme: string
  difficulty: 'Beginner' | 'Intermediate'
  fen: string
  goal: string
  hint: string
  /** SAN of the solver's move (and optional forced opponent reply). */
  solution: string[]
}

/**
 * Original sample puzzles composed for CheckmaîtréX.
 * Every solution below was verified with chess.js (legal move, exact SAN,
 * and checkmate where claimed) in tests/puzzles.test.ts.
 */
export const PLAYABLE_PUZZLES: PlayablePuzzle[] = [
  {
    id: 'back-rank-rook-mate',
    title: 'Back-rank rook mate',
    theme: 'Checkmate patterns',
    difficulty: 'Beginner',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    goal: 'White to move and mate in one.',
    hint: 'The black king is boxed in by its own pawns on the back rank.',
    solution: ['Ra8#'],
  },
  {
    id: 'scholar-pattern-mate',
    title: 'Attack the f7 pawn',
    theme: 'Checkmate patterns',
    difficulty: 'Beginner',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    goal: 'White to move and mate in one.',
    hint: 'f7 is the weakest square in the black camp — two white pieces already aim at it.',
    solution: ['Qxf7#'],
  },
  {
    id: 'hanging-queen',
    title: 'Win the hanging queen',
    theme: 'Tactics · captures',
    difficulty: 'Beginner',
    fen: '4k3/8/8/3q4/8/8/8/3QK3 w - - 0 1',
    goal: 'White to move and win material.',
    hint: 'The black queen on d5 has no defender.',
    solution: ['Qxd5'],
  },
  {
    id: 'knight-takes-queen',
    title: 'Knight fork opportunity',
    theme: 'Tactics · piece activity',
    difficulty: 'Intermediate',
    fen: '3q3k/5N2/8/8/8/8/8/4K3 w - - 0 1',
    goal: 'White to move and win material.',
    hint: 'From f7 the knight attacks both the black king’s corner and the queen on d8.',
    solution: ['Nxd8'],
  },
]
