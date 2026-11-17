import type { DictionaryEntry } from '../types/learn'

export const dictionary: DictionaryEntry[] = [
  { term: 'Castling', definition: 'A special king and rook move used to improve king safety.' },
  { term: 'Check', definition: 'A direct attack against the opponent’s king.' },
  { term: 'Checkmate', definition: 'A position where the king is in check and no legal escape exists.' },
  { term: 'Fork', definition: 'A tactic where one piece attacks two or more targets.' },
  { term: 'Pin', definition: 'A piece is restricted because moving it exposes a more valuable piece.' },
  { term: 'Skewer', definition: 'An attack on a valuable piece that exposes another target behind it.' },
  { term: 'Zugzwang', definition: 'A position where any legal move worsens the player’s position.' },
  { term: 'Tempo', definition: 'A unit of time represented by one move.' }
]
