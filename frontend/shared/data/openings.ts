export type Opening = {
  id: string
  eco: string
  name: string
  /** Standard algebraic notation sequence from the starting position. */
  moves: string[]
  /** Original one-paragraph description written for CheckmaîtréX. */
  description: string
  ideas: string[]
}

/**
 * Small original opening catalogue. ECO codes and move sequences are public
 * chess knowledge; descriptions and ideas below are original text.
 */
export const OPENINGS: Opening[] = [
  {
    id: 'italian-game',
    eco: 'C50',
    name: 'Italian Game',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    description:
      'White develops a bishop toward the centre and prepares to castle quickly. Black usually answers with Bc5, reaching a calm position where both sides develop naturally.',
    ideas: ['Fast kingside castling', 'Pressure on f7', 'Room for c3 and d4 breaks'],
  },
  {
    id: 'ruy-lopez',
    eco: 'C60',
    name: 'Ruy Lopez',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    description:
      'White pins the knight that defends Black’s e5 pawn, putting long-term pressure on the centre. It is one of the oldest and most debated openings in chess.',
    ideas: ['Pin on the Nc6 knight', 'Pressure against e5', 'Slow central buildup'],
  },
  {
    id: 'sicilian-defense',
    eco: 'B20',
    name: 'Sicilian Defence',
    moves: ['e4', 'c5'],
    description:
      'Black immediately fights for the centre with a flank pawn. The half-open c-file and White’s advanced e-pawn give Black counterplay even though White has more space.',
    ideas: ['Half-open c-file', 'Central pawn majority later', 'Sharp tactical middlegames'],
  },
  {
    id: 'french-defense',
    eco: 'C00',
    name: 'French Defence',
    moves: ['e4', 'e6'],
    description:
      'Black builds a solid pawn chain and only then challenges White’s centre with ...d5. The position can stay closed for a long time if White does not break through quickly.',
    ideas: ['Solid pawn chain', 'Counterattack with ...c5 or ...d5', 'Closed, strategic games'],
  },
  {
    id: 'queens-gambit',
    eco: 'D06',
    name: 'Queen’s Gambit',
    moves: ['d4', 'd5', 'c4'],
    description:
      'Despite the name, White is not really sacrificing a pawn. Accepting with ...dxc4 hands White the centre; declining leads to a solid classical structure.',
    ideas: ['Centre control with pawns', 'Isolated queen pawn structures', 'Lead in development'],
  },
  {
    id: 'london-system',
    eco: 'A46',
    name: 'London System',
    moves: ['d4', 'd5', 'Bf4'],
    description:
      'White develops the bishop before the pawns move, aiming for a compact setup with e3, Nf3, c3 and Qc2. It is popular at every level because the first moves are easy to repeat.',
    ideas: ['Early bishop development', 'Compact pawn structure', 'Kingside attacking setup'],
  },
]
