import type { ChessQuote } from '../data/daily-quotes/types'
import { getLocalDateKey, getLocalDayNumber } from './dailyDate'

export const DAILY_QUOTE_STORAGE_KEY = 'cx-daily-quotes-history-v1'

const ROTATION_START_DATE = '2026-01-01'
const CATEGORY_COUNT = 7

export type DailyQuoteCategory = {
  id: string
  name: string
}

export type CategoryHistory = {
  remainingIds: string[]
  usedIds: string[]
  cycle: number
}

export type DailyQuoteState = {
  version: 2
  lastDate: string
  lastCategoryId: string
  lastQuoteKey: string
  histories: Record<string, CategoryHistory>
}

export type LegacyCategoryHistory = {
  remainingIds: number[]
  usedIds: number[]
  cycle: number
}

export type LegacyDailyQuoteState = {
  version: 1
  lastDate: string
  lastCategoryId: string
  lastQuoteId: number
  histories: Record<string, LegacyCategoryHistory>
}

export type QuoteStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function isCategoryHistory(value: unknown): value is CategoryHistory {
  if (!value || typeof value !== 'object') return false

  const history = value as Record<string, unknown>
  const hasUniqueKeys = (items: unknown[]) =>
    items.every((item) => typeof item === 'string' && item.length > 0) &&
    new Set(items).size === items.length

  return (
    Array.isArray(history.remainingIds) &&
    hasUniqueKeys(history.remainingIds) &&
    Array.isArray(history.usedIds) &&
    hasUniqueKeys(history.usedIds) &&
    Number.isInteger(history.cycle) &&
    (history.cycle as number) >= 0
  )
}

export function isDailyQuoteState(value: unknown): value is DailyQuoteState {
  if (!value || typeof value !== 'object') return false

  const state = value as Record<string, unknown>

  return (
    state.version === 2 &&
    typeof state.lastDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(state.lastDate) &&
    typeof state.lastCategoryId === 'string' &&
    typeof state.lastQuoteKey === 'string' &&
    !!state.histories &&
    typeof state.histories === 'object' &&
    !Array.isArray(state.histories) &&
    Object.values(state.histories).every(isCategoryHistory)
  )
}

export function isLegacyDailyQuoteState(value: unknown): value is LegacyDailyQuoteState {
  if (!value || typeof value !== 'object') return false

  const state = value as Record<string, unknown>
  const isLegacyHistory = (history: unknown): history is LegacyCategoryHistory => {
    if (!history || typeof history !== 'object') return false
    const entry = history as Record<string, unknown>
    return (
      Array.isArray(entry.remainingIds) &&
      entry.remainingIds.every(Number.isInteger) &&
      Array.isArray(entry.usedIds) &&
      entry.usedIds.every(Number.isInteger) &&
      Number.isInteger(entry.cycle) &&
      (entry.cycle as number) >= 0
    )
  }

  return (
    state.version === 1 &&
    typeof state.lastDate === 'string' &&
    typeof state.lastCategoryId === 'string' &&
    Number.isInteger(state.lastQuoteId) &&
    !!state.histories &&
    typeof state.histories === 'object' &&
    !Array.isArray(state.histories) &&
    Object.values(state.histories).every(isLegacyHistory)
  )
}

export function getQuoteKey(quote: ChessQuote, index: number): string {
  return `${quote.id}:${index}`
}

export function getDailyDateInformation(now: Date = new Date()) {
  const [year, month, day] = ROTATION_START_DATE.split('-').map(Number)
  const startDate = Date.UTC(year, month - 1, day)
  const elapsedDays = getLocalDayNumber(now, startDate)

  return {
    dateKey: getLocalDateKey(now),
    elapsedDays,
    categoryIndex: elapsedDays % CATEGORY_COUNT,
    categoryOccurrence: Math.floor(elapsedDays / CATEGORY_COUNT),
  }
}

export function parseStoredState(raw: string | null): {
  state: DailyQuoteState | null
  legacy: LegacyDailyQuoteState | null
} {
  if (!raw) return { state: null, legacy: null }

  try {
    const parsed: unknown = JSON.parse(raw)

    if (isDailyQuoteState(parsed)) return { state: parsed, legacy: null }
    if (isLegacyDailyQuoteState(parsed)) return { state: null, legacy: parsed }
  } catch {
    return { state: null, legacy: null }
  }

  return { state: null, legacy: null }
}

export function migrateLegacyState(
  state: LegacyDailyQuoteState,
  getQuotes: (categoryId: string) => ChessQuote[] | undefined
): DailyQuoteState {
  const histories: Record<string, CategoryHistory> = {}

  for (const [categoryId, history] of Object.entries(state.histories)) {
    const quotes = getQuotes(categoryId)
    if (!quotes) continue

    const toKeys = (ids: number[]) => ids.flatMap((id) => {
      const index = quotes.findIndex((quote) => quote.id === id)
      return index < 0 ? [] : [getQuoteKey(quotes[index], index)]
    })

    histories[categoryId] = {
      remainingIds: [...new Set(toKeys(history.remainingIds))],
      usedIds: [...new Set(toKeys(history.usedIds))],
      cycle: history.cycle,
    }
  }

  const lastQuotes = getQuotes(state.lastCategoryId)
  const lastIndex = lastQuotes?.findIndex((quote) => quote.id === state.lastQuoteId) ?? -1

  return {
    version: 2,
    lastDate: state.lastDate,
    lastCategoryId: state.lastCategoryId,
    lastQuoteKey: lastQuotes && lastIndex >= 0
      ? getQuoteKey(lastQuotes[lastIndex], lastIndex)
      : '',
    histories,
  }
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

function seededRandom(seedText: string) {
  let seed = 0

  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0
  }

  return () => {
    seed = (seed + 0x6D2B79F5) >>> 0

    let value = seed
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const result = [...items]
  const random = seededRandom(seed)

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

function getFallbackQuote(
  category: DailyQuoteCategory,
  quotes: ChessQuote[],
  occurrence: number
): ChessQuote | null {
  if (!quotes.length) return null

  const cycle = Math.floor(occurrence / quotes.length)
  const position = occurrence % quotes.length

  const orderedQuotes = seededShuffle(
    quotes,
    `${category.id}-${cycle}`
  )

  return orderedQuotes[position] ?? null
}

export function chooseDailyQuote(params: {
  category: DailyQuoteCategory
  quotes: ChessQuote[]
  state: DailyQuoteState | null
  now?: Date
  storage: QuoteStorage
}): ChessQuote | null {
  const {
    category,
    quotes,
    state: previousState,
    now = new Date(),
    storage,
  } = params

  if (!quotes.length) return null

  const { dateKey, categoryOccurrence } = getDailyDateInformation(now)

  let state: DailyQuoteState = previousState ?? {
    version: 2,
    lastDate: '',
    lastCategoryId: '',
    lastQuoteKey: '',
    histories: {},
  }

  try {
    const currentKeys = quotes.map(getQuoteKey)

    if (
      state.lastDate === dateKey &&
      state.lastCategoryId === category.id
    ) {
      const savedIndex = currentKeys.indexOf(state.lastQuoteKey)
      if (savedIndex >= 0) return quotes[savedIndex]
    }

    const previousHistory = state.histories[category.id]

    let usedIds = (previousHistory?.usedIds ?? [])
      .filter((key) => currentKeys.includes(key))

    let remainingIds = (previousHistory?.remainingIds ?? [])
      .filter((key) => currentKeys.includes(key))

    let cycle = previousHistory?.cycle ?? 0

    const knownIds = new Set([
      ...usedIds,
      ...remainingIds,
    ])

    const newIds = currentKeys.filter(
      (key) => !knownIds.has(key)
    )

    if (newIds.length) {
      remainingIds = shuffle([
        ...remainingIds,
        ...newIds,
      ])
    }

    if (!remainingIds.length) {
      remainingIds = shuffle(currentKeys)
      usedIds = []
      cycle += 1
    }

    const selectedKey = remainingIds.shift()

    if (selectedKey === undefined) return null

    usedIds.push(selectedKey)

    const selectedIndex = currentKeys.indexOf(selectedKey)
    const selectedQuote = selectedIndex >= 0 ? quotes[selectedIndex] : null

    if (!selectedQuote) return null

    state = {
      version: 2,
      lastDate: dateKey,
      lastCategoryId: category.id,
      lastQuoteKey: selectedKey,
      histories: {
        ...state.histories,
        [category.id]: {
          remainingIds,
          usedIds,
          cycle,
        },
      },
    }

    storage.setItem(
      DAILY_QUOTE_STORAGE_KEY,
      JSON.stringify(state)
    )

    return selectedQuote
  } catch {
    return getFallbackQuote(
      category,
      quotes,
      categoryOccurrence
    )
  }
}
