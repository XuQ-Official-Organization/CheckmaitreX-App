import factsData from '../data/chess-corner/facts.json'
import historyData from '../data/chess-corner/history.json'
import tipsData from '../data/chess-corner/tips.json'
import { getLocalDateKey, getLocalDayNumber } from './dailyDate'
import {
  publishableSubset,
  type ContentOrigin,
  type EditorialReviewStatus,
  type PublicationStatus,
  type SourceTier,
  type VerificationStatus,
} from './contentPublication'

export type {
  ContentOrigin,
  EditorialReviewStatus,
  PublicationStatus,
  SourceTier,
  VerificationStatus,
}

/** Additive provenance fields shared by Chess Corner records. The fail-closed gate requires them for publication; absent = not publishable. */
export type ContentProvenanceFields = {
  verificationStatus?: VerificationStatus
  publicationStatus?: PublicationStatus
  evidenceLocator?: string
  sourceTier?: SourceTier
  editorialScore?: number
  lastVerifiedAt?: string
  contentOrigin?: ContentOrigin
  editorialReviewStatus?: EditorialReviewStatus
  reviewedBy?: string
  reviewNote?: string
}

export type ChessCornerFact = {
  id: string
  text: string
  sourceTitle: string
  sourceUrl: string
} & ContentProvenanceFields

export type ChessCornerTip = {
  id: string
  text: string
} & ContentProvenanceFields

export type ChessHistoryEvent = {
  id: string
  monthDay: string | null
  year: number
  title: string
  detail: string
  sourceTitle: string
  sourceUrl: string
} & ContentProvenanceFields

type ContentFile<T> = { version: number; items: T[] }

const facts = factsData as ContentFile<ChessCornerFact>
const tips = tipsData as ContentFile<ChessCornerTip>
const history = historyData as ContentFile<ChessHistoryEvent>

/**
 * Publication gate (fail-closed): selectors only ever see publishable
 * records. An empty eligible library yields a safe empty state (nulls)
 * rendered by the UI — the unfiltered library is NEVER used as a fallback.
 */
const publishableFacts = publishableSubset(facts.items)
const publishableTips = publishableSubset(tips.items)
const publishableHistory = publishableSubset(history.items)
const ROTATION_EPOCH = Date.UTC(2026, 0, 1)

function selectByDay<T>(items: T[], dayNumber: number, offset = 0): T {
  if (!items.length) throw new Error('Chess Corner content library is empty')
  return items[((dayNumber + offset) % items.length + items.length) % items.length]
}

export function getDailyChessCornerContent(date = new Date()) {
  const dayNumber = getLocalDayNumber(date)
  const monthDay = getLocalDateKey(date).slice(5)
  const historyCycleLength = publishableHistory.length
  if (historyCycleLength === 0) {
    return {
      dateKey: getLocalDateKey(date),
      fact: publishableFacts.length ? selectByDay(publishableFacts, dayNumber) : null,
      tip: publishableTips.length ? selectByDay(publishableTips, dayNumber, 3) : null,
      history: null,
      historyIsExactDate: false,
    }
  }
  const historyCycleStart = Math.floor(dayNumber / historyCycleLength) * historyCycleLength
  const historyCycleSlot = dayNumber - historyCycleStart
  const historyOrder = publishableHistory.map((_, index) =>
    (historyCycleStart + index + 2) % historyCycleLength
  )

  // Keep anniversary entries inside the cycle's permutation: move the
  // matching event into today's slot instead of overriding the daily sequence.
  // A cycle longer than a year repeats each monthDay; only place the
  // anniversary at its first occurrence in the cycle, otherwise the repeat
  // swap would displace it from the first date.
  const seenMonthDays = new Set<string>()
  for (let slot = 0; slot < historyCycleLength; slot += 1) {
    const calendarDate = new Date(ROTATION_EPOCH + (historyCycleStart + slot) * 86_400_000)
    const calendarMonthDay = `${String(calendarDate.getUTCMonth() + 1).padStart(2, '0')}-${String(calendarDate.getUTCDate()).padStart(2, '0')}`
    if (seenMonthDays.has(calendarMonthDay)) continue
    seenMonthDays.add(calendarMonthDay)
    const anniversaryIndex = publishableHistory.findIndex((item) => item.monthDay === calendarMonthDay)
    if (anniversaryIndex < 0) continue

    const currentSlot = historyOrder.indexOf(anniversaryIndex)
    if (currentSlot !== slot) {
      ;[historyOrder[slot], historyOrder[currentSlot]] = [historyOrder[currentSlot], historyOrder[slot]]
    }
  }

  const historyEvent = publishableHistory[historyOrder[historyCycleSlot]]
  const historyIsExactDate = historyEvent.monthDay === monthDay

  return {
    dateKey: getLocalDateKey(date),
    fact: publishableFacts.length ? selectByDay(publishableFacts, dayNumber) : null,
    tip: publishableTips.length ? selectByDay(publishableTips, dayNumber, 3) : null,
    history: historyEvent,
    historyIsExactDate,
  }
}
