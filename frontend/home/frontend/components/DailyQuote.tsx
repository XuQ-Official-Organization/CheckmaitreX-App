import { useEffect, useState } from 'react'
import { Quote, ExternalLink } from 'lucide-react'
import { dailyQuoteCategories, loadDailyQuoteCategory } from '../data/daily-quotes'
import type { ChessQuote } from '../data/daily-quotes/types'
import {
  DAILY_QUOTE_STORAGE_KEY,
  chooseDailyQuote,
  getDailyDateInformation,
  migrateLegacyState,
  parseStoredState,
  type QuoteStorage,
} from '../lib/dailyQuoteSelection'

const memoryStorage: QuoteStorage = {
  getItem: () => null,
  setItem: () => {},
}

function getQuoteStorage(): QuoteStorage {
  try {
    if (typeof localStorage !== 'undefined') return localStorage
  } catch {
    // Storage can be blocked by browser privacy settings; fall back to memory.
  }

  return memoryStorage
}

function DailyQuoteSkeleton() {
  return (
    <section
      className="cx-section cx-daily-quote"
      aria-busy="true"
      aria-label="Loading daily chess quote"
    >
      <div className="cx-daily-quote-card cx-daily-quote-card-loading" aria-hidden="true">
        <div className="cx-daily-quote-skeleton cx-daily-quote-skeleton-overline" />
        <div className="cx-daily-quote-skeleton cx-daily-quote-skeleton-title" />
        <div className="cx-daily-quote-skeleton" />
        <div className="cx-daily-quote-skeleton cx-daily-quote-skeleton-short" />
      </div>
    </section>
  )
}

function DailyQuote() {
  const [dailyQuote, setDailyQuote] = useState<ChessQuote | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadDailyQuote() {
      const { categoryIndex } = getDailyDateInformation()
      const category = dailyQuoteCategories[categoryIndex]

      if (!category) {
        if (active) setIsLoading(false)
        return
      }

      const quotes = await loadDailyQuoteCategory(category)
      const storage = getQuoteStorage()
      const { state, legacy } = parseStoredState(
        storage.getItem(DAILY_QUOTE_STORAGE_KEY)
      )

      let normalizedState = state

      if (!normalizedState && legacy) {
        const loaded = new Map<string, ChessQuote[]>([[category.id, quotes]])

        for (const meta of dailyQuoteCategories) {
          if (loaded.has(meta.id)) continue
          loaded.set(meta.id, await loadDailyQuoteCategory(meta))
        }

        normalizedState = migrateLegacyState(legacy, (id) => loaded.get(id))
      }

      const quote = chooseDailyQuote({
        category,
        quotes,
        state: normalizedState,
        storage,
      })

      if (active) {
        setDailyQuote(quote)
        setIsLoading(false)
      }
    }

    loadDailyQuote().catch(() => {
      if (active) setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  if (isLoading) return <DailyQuoteSkeleton />

  if (!dailyQuote) return null

  return (
    <section className="cx-section cx-daily-quote" role="group" aria-roledescription="slide" aria-label="Slide 1 of 5: Daily Chess Quote">
      <div className="cx-daily-quote-card">

        <div className="cx-daily-quote-heading">
          <div>
            <span className="cx-overline">
              DAILY INSPIRATION
            </span>

            <span className="cx-daily-quote-category">
              {dailyQuote.category}
            </span>
          </div>

          <div className="cx-daily-quote-icon">
            <Quote size={25} />
          </div>
        </div>

        <blockquote className="cx-daily-quote-text">
          “{dailyQuote.quote}”
        </blockquote>

        <div className="cx-daily-quote-author">
          <span className="cx-daily-quote-author-line" />

          <div>
            <strong>{dailyQuote.author}</strong>

            <span>{dailyQuote.source}</span>
          </div>
        </div>

        <div className="cx-daily-quote-footer">
          <span>
            CHECKMAÎTRÉX DAILY QUOTE
            {' '}· #{dailyQuote.id}
          </span>

          <a
            href={dailyQuote.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read the original source for the quote by ${dailyQuote.author}`}
          >
            View source
            <ExternalLink size={12} />
          </a>
        </div>

      </div>
    </section>
  )
}

export default DailyQuote
