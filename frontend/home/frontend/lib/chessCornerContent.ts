import factsData from '../data/chess-corner/facts.json'
import historyData from '../data/chess-corner/history.json'
import tipsData from '../data/chess-corner/tips.json'

export type ChessCornerFact = {
  id: string
  text: string
  sourceTitle: string
  sourceUrl: string
}

export type ChessCornerTip = {
  id: string
  text: string
}

export type ChessHistoryEvent = {
  id: string
  monthDay: string | null
  year: number
  title: string
  detail: string
  sourceTitle: string
  sourceUrl: string
}

type ContentFile<T> = { version: number; items: T[] }

const facts = factsData as ContentFile<ChessCornerFact>
const tips = tipsData as ContentFile<ChessCornerTip>
const history = historyData as ContentFile<ChessHistoryEvent>
const ROTATION_EPOCH = Date.UTC(2026, 0, 1)

function localDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Uses local calendar dates, converted to UTC day ordinals only after the
 * local year/month/day have been read. This avoids DST-length-day drift.
 */
function getLocalDayNumber(date: Date): number {
  const calendarDate = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  )
  return Math.max(0, Math.floor((calendarDate - ROTATION_EPOCH) / 86_400_000))
}

function selectByDay<T>(items: T[], dayNumber: number, offset = 0): T {
  if (!items.length) throw new Error('Chess Corner content library is empty')
  return items[((dayNumber + offset) % items.length + items.length) % items.length]
}

export function getDailyChessCornerContent(date = new Date()) {
  const dayNumber = getLocalDayNumber(date)
  const monthDay = localDateKey(date).slice(5)
  const historyCycleLength = history.items.length
  const historyCycleStart = Math.floor(dayNumber / historyCycleLength) * historyCycleLength
  const historyCycleSlot = dayNumber - historyCycleStart
  const historyOrder = history.items.map((_, index) =>
    (historyCycleStart + index + 2) % historyCycleLength
  )

  // Keep anniversary entries inside the cycle's permutation: move the
  // matching event into today's slot instead of overriding the daily sequence.
  for (let slot = 0; slot < historyCycleLength; slot += 1) {
    const calendarDate = new Date(ROTATION_EPOCH + (historyCycleStart + slot) * 86_400_000)
    const calendarMonthDay = `${String(calendarDate.getUTCMonth() + 1).padStart(2, '0')}-${String(calendarDate.getUTCDate()).padStart(2, '0')}`
    const anniversaryIndex = history.items.findIndex((item) => item.monthDay === calendarMonthDay)
    if (anniversaryIndex < 0) continue

    const currentSlot = historyOrder.indexOf(anniversaryIndex)
    if (currentSlot !== slot) {
      ;[historyOrder[slot], historyOrder[currentSlot]] = [historyOrder[currentSlot], historyOrder[slot]]
    }
  }

  const historyEvent = history.items[historyOrder[historyCycleSlot]]
  const historyIsExactDate = historyEvent.monthDay === monthDay

  return {
    dateKey: localDateKey(date),
    fact: selectByDay(facts.items, dayNumber),
    tip: selectByDay(tips.items, dayNumber, 3),
    history: historyEvent,
    historyIsExactDate,
  }
}
