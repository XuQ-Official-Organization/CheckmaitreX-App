import { chessPhilosophyQuotes } from './chessPhilosophy'
import { chessStrategyCalculationsQuotes } from './chessStrategyCalculations'
import { chessPsychologyMindsetQuotes } from './chessPsychologyMindset'
import { chessLearningMasteryQuotes } from './chessLearningMastery'
import { chessCompetitionSportsmanshipQuotes } from './chessCompetitionSportsmanship'
import { chessTheoryPrinciplesQuotes } from './chessTheoryPrinciples'
import { chessHistoryLegacyQuotes } from './chessHistoryLegacy'
import { publishableSubset } from '../../lib/contentPublication'

export const dailyQuoteCategories = [
  {
    id: 'chess-philosophy',
    name: 'Chess Philosophy',
    quotes: publishableSubset(chessPhilosophyQuotes),
  },
  {
    id: 'chess-strategy-calculations',
    name: 'Chess Strategy & Calculations',
    quotes: publishableSubset(chessStrategyCalculationsQuotes),
  },
  {
    id: 'chess-psychology-mindset',
    name: 'Chess Psychology & Mindset',
    quotes: publishableSubset(chessPsychologyMindsetQuotes),
  },
  {
    id: 'chess-learning-mastery',
    name: 'Chess Learning & Mastery',
    quotes: publishableSubset(chessLearningMasteryQuotes),
  },
  {
    id: 'chess-competition-sportsmanship',
    name: 'Chess Competition & Sportsmanship',
    quotes: publishableSubset(chessCompetitionSportsmanshipQuotes),
  },
  {
    id: 'chess-theory-principles',
    name: 'Chess Theory & Principles',
    quotes: publishableSubset(chessTheoryPrinciplesQuotes),
  },
  {
    id: 'chess-history-legacy',
    name: 'Chess History & Legacy',
    quotes: publishableSubset(chessHistoryLegacyQuotes),
  },
] as const
