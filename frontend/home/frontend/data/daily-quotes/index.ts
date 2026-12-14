import type { ChessQuote } from './types'

export type DailyQuoteCategoryMeta = {
  id: string
  name: string
  loadQuotes: () => Promise<ChessQuote[]>
}

/**
 * Category metadata is small and always available. The quote arrays are loaded
 * per category on demand so the initial application bundle does not carry the
 * full daily-quote library.
 */
export const dailyQuoteCategories: readonly DailyQuoteCategoryMeta[] = [
  {
    id: 'chess-philosophy',
    name: 'Chess Philosophy',
    loadQuotes: () => import('./chessPhilosophy').then((module) => module.chessPhilosophyQuotes),
  },
  {
    id: 'chess-strategy-calculations',
    name: 'Chess Strategy & Calculations',
    loadQuotes: () => import('./chessStrategyCalculations').then((module) => module.chessStrategyCalculationsQuotes),
  },
  {
    id: 'chess-psychology-mindset',
    name: 'Chess Psychology & Mindset',
    loadQuotes: () => import('./chessPsychologyMindset').then((module) => module.chessPsychologyMindsetQuotes),
  },
  {
    id: 'chess-learning-mastery',
    name: 'Chess Learning & Mastery',
    loadQuotes: () => import('./chessLearningMastery').then((module) => module.chessLearningMasteryQuotes),
  },
  {
    id: 'chess-competition-sportsmanship',
    name: 'Chess Competition & Sportsmanship',
    loadQuotes: () => import('./chessCompetitionSportsmanship').then((module) => module.chessCompetitionSportsmanshipQuotes),
  },
  {
    id: 'chess-theory-principles',
    name: 'Chess Theory & Principles',
    loadQuotes: () => import('./chessTheoryPrinciples').then((module) => module.chessTheoryPrinciplesQuotes),
  },
  {
    id: 'chess-history-legacy',
    name: 'Chess History & Legacy',
    loadQuotes: () => import('./chessHistoryLegacy').then((module) => module.chessHistoryLegacyQuotes),
  },
] as const

const quoteCache = new Map<string, ChessQuote[]>()

export async function loadDailyQuoteCategory(
  category: DailyQuoteCategoryMeta
): Promise<ChessQuote[]> {
  const cached = quoteCache.get(category.id)
  if (cached) return cached

  const quotes = await category.loadQuotes()
  quoteCache.set(category.id, quotes)
  return quotes
}
