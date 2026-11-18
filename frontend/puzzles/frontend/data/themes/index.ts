export type PuzzleThemeSet = {
  id: string
  title: string
  description: string
  puzzleCount: number
}

export type PuzzleTheme = {
  slug: string
  name: string
  description: string
  sets: PuzzleThemeSet[]
}

export type PuzzleThemeCategory = {
  slug: string
  name: string
  description: string
  status: 'ready' | 'pending'
  themes: PuzzleTheme[]
}

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const makeThemes = (names: string[]): PuzzleTheme[] =>
  names.map((name) => ({
    slug: slugify(name),
    name,
    description: `Explore chess puzzles connected with ${name}.`,
    sets: [],
  }))

const openingNames = [
  'Alekhine Defense',
  'Amar Opening',
  'Amazon Attack',
  'Amsterdam Attack',
  "Anderssen's Opening",
  'Australian Defense',
  'Barnes Defense',
  'Barnes Opening',
  'Basque Opening',
  'Benko Gambit',
  'Benoni Defense',
  'Bird Opening',
  "Bishop's Opening",
  'Blackmar-Diemer Gambit',
  'Blumenfeld Countergambit',
  'Bogo-Indian Defense',
  'Bongcloud Attack',
  'Borg Defense',
  'Canard Opening',
  'Caro-Kann Defense',
  'Carr Defense',
  'Catalan Opening',
  'Center Game',
  'Clemenz Opening',
  'Colle System',
  'Creepy Crawly Formation',
  'Czech Defense',
  'Danish Gambit',
  'Döry Defense',
  'Dresden Opening',
  'Duras Gambit',
  'Dutch Defense',
  'East Indian Defense',
  'Elephant Gambit',
  'English Defense',
  'English Opening',
  'English Orangutan',
  'Englund Gambit',
  'Formation',
  'Four Knights Game',
  'French Defense',
  'Fried Fox Defense',
  'Global Opening',
  'Goldsmith Defense',
  'Grob Opening',
  'Grünfeld Defense',
  'Gunderam Defense',
  'Hippopotamus Defense',
  'Horwitz Defense',
  'Hungarian Opening',
  'Indian Defense',
  'Irish Gambit',
  'Italian Game',
  'Kádas Opening',
  'Kangaroo Defense',
  "King's Gambit",
  "King's Indian Attack",
  "King's Indian Defense",
  "King's Knight Opening",
  "King's Pawn Game",
  "King's Pawn Opening",
  'Lasker Simul Special',
  'Latvian Gambit',
  'Lemming Defense',
  'Lion Defense',
  'London System',
  'Marienbad System',
  'Mexican Defense',
  'Mieses Opening',
  'Mikenas Defense',
  'Modern Defense',
  'Montevideo Defense',
  'Neo-Grünfeld Defense',
  'Nimzo-Indian Defense',
  'Nimzo-Larsen Attack',
  'Nimzowitsch Defense',
  'Old Indian Defense',
  'Owen Defense',
  'Paleface Attack',
  "Petrov's Defense",
  'Philidor Defense',
  'Pirc Defense',
  'Polish Defense',
  'Polish Opening',
  'Ponziani Opening',
  'Portuguese Opening',
  "Pseudo Queen's Indian Defense",
  'Pterodactyl Defense',
  "Queen's Gambit",
  "Queen's Indian Accelerated",
  "Queen's Indian Defense",
  "Queen's Pawn",
  "Queen's Pawn Game",
  'Rapport-Jobava System',
  'Rat Defense',
  'Réti Opening',
  'Richter-Veresov Attack',
  'Robatsch Defense',
  'Rubinstein Opening',
  'Ruy Lopez',
  'Saragossa Opening',
  'Scandinavian Defense',
  'Scotch Game',
  'Semi-Slav Defense',
  'Sicilian Defense',
  'Slav Defense',
  'Slav Indian',
  'Sodium Attack',
  'St. George Defense',
  'Tarrasch Defense',
  'Three Knights Opening',
  'Torre Attack',
  'Trompowsky Attack',
  'Valencia Opening',
  'Van Geet Opening',
  "Van't Kruijs Opening",
  'Vienna Gambit',
  'Vienna Game',
  'Vulture Defense',
  'Wade Defense',
  'Ware Defense',
  'Ware Opening',
  'Yusupov-Rubinstein System',
  'Zaire Defense',
  'Zukertort Defense',
  'Zukertort Opening',
]

export const puzzleThemeCategories: PuzzleThemeCategory[] = [
  {
    slug: 'openings',
    name: 'Openings',
    description: 'Recognize positions and ideas connected with the main chess openings.',
    status: 'ready',
    themes: makeThemes(openingNames),
  },
  {
    slug: 'phases',
    name: 'Phases',
    description: 'Train with puzzles from the three main phases of a chess game.',
    status: 'ready',
    themes: makeThemes(['Opening', 'Middlegame', 'Endgame']),
  },
  {
    slug: 'origin',
    name: 'Origin',
    description: 'Explore puzzles according to how their positions were created.',
    status: 'ready',
    themes: makeThemes(['Real Games', 'Composed Puzzles']),
  },
  {
    slug: 'length',
    name: 'Length',
    description: 'Group puzzles by the length of their intended solution.',
    status: 'pending',
    themes: [],
  },
  {
    slug: 'goals',
    name: 'Goals',
    description: 'Explore puzzles according to the evaluated position after the intended solution.',
    status: 'ready',
    themes: makeThemes([
      'Winning',
      'Decisive Advantage',
      'Clear Advantage',
      'Slight Advantage',
      'Equal',
      'Unclear',
      'Compensation',
      'Slight Disadvantage',
      'Clear Disadvantage',
      'Decisive Disadvantage',
      'Lost',
    ]),
  },
  {
    slug: 'motifs',
    name: 'Motifs',
    description: 'Identify recurring tactical ideas and patterns.',
    status: 'pending',
    themes: [],
  },
  {
    slug: 'special-moves',
    name: 'Special Moves',
    description: 'Explore puzzles involving special legal chess moves.',
    status: 'pending',
    themes: [],
  },
  {
    slug: 'patterns',
    name: 'Patterns',
    description: 'Build recognition of recurring concepts across related puzzle sets.',
    status: 'pending',
    themes: [],
  },
  {
    slug: 'techniques',
    name: 'Techniques',
    description: 'Practice specific methods used to execute chess ideas.',
    status: 'ready',
    themes: makeThemes([
      'Attacking Technique',
      'Defensive Technique',
      'Calculation Technique',
      'Piece Maneuvering',
      'Pawn Maneuvering',
      'King Maneuvering',
      'Exchange Technique',
      'Simplification',
      'Prophylaxis',
      'Tempo Management',
      'Conversion Technique',
      'Opposition',
      'Triangulation',
      'Zugzwang',
    ]),
  },
  {
    slug: 'strategies',
    name: 'Strategies',
    description: 'Study long-term plans and positional objectives in chess.',
    status: 'ready',
    themes: makeThemes([
      'Center Control',
      'Kingside Attack',
      'Queenside Attack',
      'King Safety',
      'Pawn Structure',
      'Space Advantage',
      'Piece Activity',
      'Piece Coordination',
      'Weakness Exploitation',
      'Pawn Majority',
      'Minority Attack',
      'Open File Control',
      'Outpost Control',
      'Initiative',
      'Positional Pressure',
      'Strategic Exchange',
      'Restriction',
      'Creating Weaknesses',
      'Prophylactic Strategy',
    ]),
  },
]

export const getPuzzleThemeCategory = (slug: string | undefined) =>
  puzzleThemeCategories.find((category) => category.slug === slug)

export const getPuzzleTheme = (
  categorySlug: string | undefined,
  themeSlug: string | undefined
) => {
  const category = getPuzzleThemeCategory(categorySlug)
  return category?.themes.find((theme) => theme.slug === themeSlug)
}
