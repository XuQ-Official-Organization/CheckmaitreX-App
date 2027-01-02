import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { z } from 'zod'
import { Pool } from '@neondatabase/serverless'

// ============================================
// CHESS-WORLD-TODAY: Content backend only
// Multi-source chess news aggregator (RSS + YouTube)
// No account-related logic here — auth lives in cmx-auth (auth-api)
// ============================================

const app = new Hono()

// CORS for frontend
app.use('*', cors())

// ============================================
// Configuration — All 50 sources from research report
// ============================================

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
const YOUTUBE_CHANNEL_HANDLE = '@checkmaitrexmedia'
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'

// Cache TTL: 30 minutes (delay mechanism as requested)
const CACHE_TTL_MS = 30 * 60 * 1000

interface CacheEntry {
  data: any[]
  timestamp: number
}

let cache: CacheEntry | null = null

// ============================================
// Chess News Sources (50 total from research report)
// Sources with known RSS feeds will auto-fetch.
// Sources without RSS are configured but return empty until scraping is added.
// ============================================

const CHESS_NEWS_SOURCES = [
  // --- Major Chess News Portals & Magazines (1-12) ---
  {
    id: 'twic',
    name: 'The Week in Chess',
    domain: 'theweekinchess.com',
    rssUrl: 'https://theweekinchess.com/rss',
    category: 'TOURNAMENT SPOTLIGHT',
    platform: 'twic',
  },
  {
    id: 'chessbase',
    name: 'ChessBase News',
    domain: 'en.chessbase.com',
    rssUrl: 'https://en.chessbase.com/rss',
    category: 'TOURNAMENT SPOTLIGHT',
    platform: 'chessbase',
  },
  {
    id: 'chesscom',
    name: 'Chess.com News',
    domain: 'chess.com',
    rssUrl: 'https://www.chess.com/news/rss',
    category: 'PLAYER STORIES',
    platform: 'chesscom',
  },
  {
    id: 'chessbaseindia',
    name: 'ChessBase India',
    domain: 'chessbase.in',
    rssUrl: 'https://chessbase.in/rss',
    category: 'PLAYER STORIES',
    platform: 'chessbaseindia',
  },
  {
    id: 'newinchess',
    name: 'New In Chess',
    domain: 'newinchess.com',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'newinchess',
  },
  {
    id: 'acmchess',
    name: 'American Chess Magazine',
    domain: 'acmchess.com',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'acmchess',
  },
  {
    id: 'chesslife',
    name: 'Chess Life Magazine',
    domain: 'new.uschess.org',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'chesslife',
  },
  {
    id: 'ecuemag',
    name: 'ECU E-Magazine',
    domain: 'europechess.org',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'ecuemag',
  },
  {
    id: 'chessdom',
    name: 'Chessdom',
    domain: 'chessdom.com',
    rssUrl: 'https://chessdom.com/rss',
    category: 'TOURNAMENT SPOTLIGHT',
    platform: 'chessdom',
  },
  {
    id: 'kingpinchess',
    name: 'Kingpin Chess Magazine',
    domain: 'kingpinchess.net',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'kingpinchess',
  },
  {
    id: 'chessjournal',
    name: 'The Chess Journal',
    domain: 'chessjournal.com',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'chessjournal',
  },
  {
    id: 'schaaksite',
    name: 'Schaaksite.nl',
    domain: 'schaaksite.nl',
    rssUrl: null,
    category: 'CHESS CULTURE',
    platform: 'schaaksite',
  },

  // --- Official Governing Bodies (13-18) ---
  {
    id: 'fide',
    name: 'FIDE Official Website',
    domain: 'fide.com',
    rssUrl: 'https://www.fide.com/rss',
    category: 'OFFICIAL',
    platform: 'fide',
  },
  {
    id: 'fideratings',
    name: 'FIDE Ratings Portal',
    domain: 'ratings.fide.com',
    rssUrl: null,
    category: 'OFFICIAL',
    platform: 'fideratings',
  },
  {
    id: 'worldchampionship',
    name: 'FIDE World Championship 2026',
    domain: 'worldchampionship.fide.com',
    rssUrl: null,
    category: 'OFFICIAL',
    platform: 'worldchampionship',
  },
  {
    id: 'candidates2026',
    name: 'FIDE Candidates 2026',
    domain: 'candidates2026.fide.com',
    rssUrl: null,
    category: 'OFFICIAL',
    platform: 'candidates2026',
  },
  {
    id: 'fideworlduniversity',
    name: 'FIDE World University Team Championships',
    domain: 'worlduniversities2026.fide.com',
    rssUrl: null,
    category: 'OFFICIAL',
    platform: 'fideworlduniversity',
  },
  {
    id: 'fedaworld',
    name: 'FEDA World Live Results',
    domain: 'fedaworld.org',
    rssUrl: null,
    category: 'OFFICIAL',
    platform: 'fedaworld',
  },

  // --- Live Ratings & Trackers (19-22) ---
  {
    id: 'chessresults',
    name: 'Chess-Results.com',
    domain: 'chess-results.com',
    rssUrl: null,
    category: 'LIVE RATINGS',
    platform: 'chessresults',
  },
  {
    id: '2700chess',
    name: '2700chess.com',
    domain: '2700chess.com',
    rssUrl: null,
    category: 'LIVE RATINGS',
    platform: '2700chess',
  },
  {
    id: 'worldchesslive',
    name: 'World Chess Live Ratings',
    domain: 'worldchess.com',
    rssUrl: null,
    category: 'LIVE RATINGS',
    platform: 'worldchesslive',
  },
  {
    id: 'chessstats',
    name: 'ChessStats.gg',
    domain: 'chessstats.gg',
    rssUrl: null,
    category: 'LIVE RATINGS',
    platform: 'chessstats',
  },

  // --- Playing, Broadcast, Learning (23-29) ---
  {
    id: 'lichess',
    name: 'Lichess.org',
    domain: 'lichess.org',
    rssUrl: 'https://lichess.org/blog/rss',
    category: 'PLAYING',
    platform: 'lichess',
  },
  {
    id: 'chessable',
    name: 'Chessable',
    domain: 'chessable.com',
    rssUrl: null,
    category: 'LEARNING',
    platform: 'chessable',
  },
  {
    id: 'chesskid',
    name: 'ChessKid',
    domain: 'chesskid.com',
    rssUrl: null,
    category: 'LEARNING',
    platform: 'chesskid',
  },
  {
    id: 'taketaketake',
    name: 'Take Take Take',
    domain: 'taketaketake.com',
    rssUrl: null,
    category: 'PLAYING',
    platform: 'taketaketake',
  },
  {
    id: 'chessiverse',
    name: 'Chessiverse',
    domain: 'chessiverse.com',
    rssUrl: null,
    category: 'PLAYING',
    platform: 'chessiverse',
  },
  {
    id: 'forwardchess',
    name: 'Forward Chess',
    domain: 'forwardchess.com',
    rssUrl: null,
    category: 'LEARNING',
    platform: 'forwardchess',
  },

  // --- Engines & Computer Chess (30-37) ---
  {
    id: 'stockfish',
    name: 'Stockfish',
    domain: 'stockfishchess.org',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'stockfish',
  },
  {
    id: 'lc0',
    name: 'Leela Chess Zero',
    domain: 'lczero.org',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'lc0',
  },
  {
    id: 'tcec',
    name: 'TCEC',
    domain: 'tcec-chess.com',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'tcec',
  },
  {
    id: 'syzygy',
    name: 'Syzygy Endgame Tablebases',
    domain: 'syzygy-tables.info',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'syzygy',
  },
  {
    id: 'chessenginesdiary',
    name: 'Chess Engines Diary',
    domain: 'chessengines.blogspot.com',
    rssUrl: 'https://chessengines.blogspot.com/feeds/posts/default',
    category: 'ENGINES',
    platform: 'chessenginesdiary',
  },
  {
    id: 'amateurschach',
    name: 'AmateurSchach Engine Overview',
    domain: 'amateurschach.de',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'amateurschach',
  },
  {
    id: 'ramachess',
    name: 'RamaChess Engine Tracker',
    domain: 'ramachess.com',
    rssUrl: null,
    category: 'ENGINES',
    platform: 'ramachess',
  },

  // --- History & Archives (38-42) ---
  {
    id: 'chesshistory',
    name: "Edward Winter's Chess Notes",
    domain: 'chesshistory.com',
    rssUrl: null,
    category: 'HISTORY',
    platform: 'chesshistory',
  },
  {
    id: 'wikipediachess',
    name: 'Wikipedia Chess Lists',
    domain: 'en.wikipedia.org',
    rssUrl: null,
    category: 'HISTORY',
    platform: 'wikipediachess',
  },
  {
    id: 'makingsenseofchess',
    name: 'Making Sense of Chess',
    domain: 'makingsenseofchess.com',
    rssUrl: null,
    category: 'HISTORY',
    platform: 'makingsenseofchess',
  },
  {
    id: 'britishchessnews',
    name: 'British Chess News',
    domain: 'britishchessnews.com',
    rssUrl: null,
    category: 'HISTORY',
    platform: 'britishchessnews',
  },
  {
    id: 'chessreads',
    name: 'ChessReads',
    domain: 'chessreads.com',
    rssUrl: null,
    category: 'HISTORY',
    platform: 'chessreads',
  },

  // --- Podcasts & Video (43-45) ---
  {
    id: 'c2pod',
    name: 'C-Squared Podcast',
    domain: 'c2pod.com',
    rssUrl: null,
    category: 'PODCAST',
    platform: 'c2pod',
  },
  {
    id: 'perpetualchess',
    name: 'Perpetual Chess Podcast',
    domain: 'perpetualchesspod.com',
    rssUrl: null,
    category: 'PODCAST',
    platform: 'perpetualchess',
  },
  {
    id: 'chessbaseindia_youtube',
    name: 'ChessBase India (YouTube)',
    domain: 'youtube.com/@ChessBaseIndiachannel',
    rssUrl: null,
    category: 'VIDEO',
    platform: 'chessbaseindia_youtube',
  },

  // --- Q&A & Community (46-50) ---
  {
    id: 'chessstackexchange',
    name: 'Chess Stack Exchange',
    domain: 'chess.stackexchange.com',
    rssUrl: null,
    category: 'COMMUNITY',
    platform: 'chessstackexchange',
  },
  {
    id: 'talkchess',
    name: 'TalkChess',
    domain: 'talkchess.com',
    rssUrl: null,
    category: 'COMMUNITY',
    platform: 'talkchess',
  },
  {
    id: 'reddit_chess',
    name: 'Reddit r/chess',
    domain: 'reddit.com/r/chess',
    rssUrl: null,
    category: 'COMMUNITY',
    platform: 'reddit_chess',
  },
  {
    id: 'reddit_computerchess',
    name: 'Reddit r/ComputerChess',
    domain: 'reddit.com/r/ComputerChess',
    rssUrl: null,
    category: 'COMMUNITY',
    platform: 'reddit_computerchess',
  },
  {
    id: 'openchess',
    name: 'Open-Chess.org',
    domain: 'open-chess.org',
    rssUrl: null,
    category: 'COMMUNITY',
    platform: 'openchess',
  },
] as const

// ============================================
// Types
// ============================================

interface NewsPost {
  id: string
  headline: string
  summary: string
  source_url: string
  platform: string
  posted_at: string
  image_url: string | null
  source_name: string
  category: string
}

// ============================================
// Database
// ============================================

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
})

async function ensureNewsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS news (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT,
      source_url TEXT NOT NULL UNIQUE,
      platform TEXT NOT NULL,
      posted_at TIMESTAMPTZ,
      image_url TEXT,
      source_name TEXT,
      category TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_news_posted_at ON news(posted_at DESC)
  `)
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_news_source_url ON news(source_url)
  `)
}

async function storePosts(posts: NewsPost[]): Promise<void> {
  for (const post of posts) {
    try {
      await pool.query(
        `INSERT INTO news (id, title, summary, source_url, platform, posted_at, image_url, source_name, category, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
         ON CONFLICT (source_url) DO UPDATE SET
           title = EXCLUDED.title,
           summary = EXCLUDED.summary,
           posted_at = EXCLUDED.posted_at,
           image_url = EXCLUDED.image_url,
           source_name = EXCLUDED.source_name,
           category = EXCLUDED.category,
           updated_at = NOW()`,
        [post.id, post.headline, post.summary, post.source_url, post.platform, post.posted_at, post.image_url, post.source_name, post.category]
      )
    } catch (error) {
      console.error(`Failed to store post ${post.source_url}:`, error)
    }
  }
}

async function getStoredPosts(limit: number = 10): Promise<NewsPost[]> {
  try {
    const result = await pool.query(
      `SELECT id, title, summary, source_url, platform, posted_at, image_url, source_name, category
       FROM news
       ORDER BY posted_at DESC
       LIMIT $1`,
      [limit]
    )
    return result.rows.map((row: any) => ({
      id: row.id,
      headline: row.title,
      summary: row.summary,
      source_url: row.source_url,
      platform: row.platform,
      posted_at: row.posted_at,
      image_url: row.image_url,
      source_name: row.source_name,
      category: row.category,
    }))
  } catch (error) {
    console.error('Get stored posts error:', error)
    return []
  }
}

// ============================================
// RSS Parsing (no external dependencies)
// ============================================

function parseRss(xml: string, sourceName: string, platform: string, category: string): NewsPost[] {
  const posts: NewsPost[] = []

  const itemRegex = /<item[\s\S]*?<\/item>/gi
  let match

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[0]

    const titleMatch = item.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
    const linkMatch = item.match(/<link[^>]*>([\s\S]*?)<\/link>/i)
    const descMatch = item.match(/<description[^>]*>([\s\S]*?)<\/description>/i)
    const pubDateMatch = item.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)
    const imageMatch = item.match(/<media:content[^>]*url=["']([^"']+)["']/i) ||
                       item.match(/<enclosure[^>]*url=["']([^"']+)["']/i)

    const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const link = linkMatch ? linkMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const summary = descMatch ? descMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const pubDate = pubDateMatch ? pubDateMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const image = imageMatch ? imageMatch[1] : null

    if (!title || !link) continue

    const id = `rss-${Buffer.from(link).toString('base64').replace(/[^A-Za-z0-9_-]/g, '_').substring(0, 32)}`

    posts.push({
      id,
      headline: title,
      summary: summary.substring(0, 300),
      source_url: link,
      platform,
      posted_at: pubDate || new Date().toISOString(),
      image_url: image,
      source_name: sourceName,
      category,
    }))
  }

  return posts
}

async function fetchRssFeed(source: (typeof CHESS_NEWS_SOURCES)[number]): Promise<NewsPost[]> {
  if (!source.rssUrl) {
    return []
  }

  try {
    const response = await fetch(source.rssUrl, {
      headers: {
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
        'User-Agent': 'CheckmaîtréX Chess World Today / 1.0',
      },
    })

    if (!response.ok) {
      console.error(`RSS feed ${source.name} returned ${response.status}`)
      return []
    }

    const xml = await response.text()
    return parseRss(xml, source.name, source.platform, source.category)
  } catch (error) {
    console.error(`RSS fetch error for ${source.name}:`, error)
    return []
  }
}

async function fetchAllRssSources(): Promise<NewsPost[]> {
  const results = await Promise.allSettled(
    CHESS_NEWS_SOURCES.filter((s) => s.rssUrl).map((source) => fetchRssFeed(source))
  )

  const allPosts: NewsPost[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allPosts.push(...result.value)
    }
  }

  // Deduplicate by source_url
  const seen = new Set<string>()
  const uniquePosts: NewsPost[] = []
  for (const post of allPosts) {
    if (!seen.has(post.source_url)) {
      seen.add(post.source_url)
      uniquePosts.push(post)
    }
  }

  // Sort by posted_at descending
  uniquePosts.sort((a, b) => {
    const aDate = new Date(a.posted_at).getTime()
    const bDate = new Date(b.posted_at).getTime()
    return bDate - aDate
  })

  return uniquePosts.slice(0, 10)
}

// ============================================
// YouTube Data API v3 service
// ============================================

interface YouTubeVideo {
  id: string
  headline: string
  summary: string
  source_url: string
  platform: string
  posted_at: string
  image_url: string | null
  source_name: string
  category: string
}

async function fetchChannelIdByHandle(handle: string): Promise<string | null> {
  if (!YOUTUBE_API_KEY) {
    console.error('YOUTUBE_API_KEY not set')
    return null
  }

  try {
    const url = `${YOUTUBE_API_BASE}/search?part=snippet&type=channel&q=${encodeURIComponent(handle)}&maxResults=1&key=${YOUTUBE_API_KEY}`
    const response = await fetch(url)

    if (!response.ok) {
      console.error(`YouTube search API returned ${response.status}`)
      return null
    }

    const data = await response.json()
    const items = data.items || []

    if (items.length === 0) return null

    return items[0].id.channelId
  } catch (error) {
    console.error('YouTube channel lookup error:', error)
    return null
  }
}

async function fetchRecentVideos(channelId: string, maxResults: number = 3): Promise<YouTubeVideo[]> {
  if (!YOUTUBE_API_KEY) {
    console.error('YOUTUBE_API_KEY not set')
    return []
  }

  try {
    const url = `${YOUTUBE_API_BASE}/search?part=snippet&channelId=${channelId}&order=date&type=video&maxResults=${maxResults}&key=${YOUTUBE_API_KEY}`
    const response = await fetch(url)

    if (!response.ok) {
      console.error(`YouTube search API returned ${response.status}`)
      return []
    }

    const data = await response.json()
    const items = data.items || []

    return items.map((item: any) => ({
      id: `yt-${item.id.videoId}`,
      headline: item.snippet.title,
      summary: item.snippet.description || item.snippet.title,
      source_url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      platform: 'youtube',
      posted_at: item.snippet.publishedAt,
      image_url: item.snippet.thumbnails?.high?.url || `https://i.ytimg.com/vi/${item.id.videoId}/hqdefault.jpg`,
      source_name: 'CheckmaîtréX Media',
      category: 'VIDEO',
    }))
  } catch (error) {
    console.error('YouTube videos fetch error:', error)
    return []
  }
}

// ============================================
// Unified fetch: YouTube + RSS
// ============================================

async function fetchAllPosts(): Promise<any[]> {
  const [youtubePosts, rssPosts] = await Promise.all([
    (async () => {
      if (!YOUTUBE_API_KEY) return []
      const channelId = await fetchChannelIdByHandle(YOUTUBE_CHANNEL_HANDLE)
      if (!channelId) return []
      return await fetchRecentVideos(channelId, 3)
    })(),
    (async () => {
      await ensureNewsTable()
      const rssPosts = await fetchAllRssSources()
      await storePosts(rssPosts)
      return rssPosts
    })(),
  ])

  // Combine and sort by posted_at descending
  const allPosts = [...youtubePosts, ...rssPosts]
  allPosts.sort((a, b) => {
    const aDate = new Date(a.posted_at).getTime()
    const bDate = new Date(b.posted_at).getTime()
    return bDate - aDate
  })

  // Return top 6 (mix of videos and news)
  return allPosts.slice(0, 6)
}

// ============================================
// Cache with 30-minute delay
// ============================================

async function getCachedPosts(): Promise<any[]> {
  const now = Date.now()

  if (cache && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data
  }

  try {
    const posts = await fetchAllPosts()
    cache = { data: posts, timestamp: now }
    return posts
  } catch (error) {
    console.error('Get cached posts error:', error)
    if (cache) {
      return cache.data
    }
    return []
  }
}

// ============================================
// Routes
// ============================================

app.get(
  '/api/v1/news/media-posts',
  async (c) => {
    try {
      const posts = await getCachedPosts()
      return c.json({
        success: true,
        data: { posts },
        cached: cache ? Date.now() - cache.timestamp < CACHE_TTL_MS : false,
        count: posts.length,
        sources: ['youtube', ...CHESS_NEWS_SOURCES.map((s) => s.platform)],
      })
    } catch (error) {
      console.error('Get media posts error:', error)
      return c.json(
        {
          success: false,
          error: (error as any)?.message || String(error),
          errorCode: 'SERVER_ERROR',
        },
        500
      )
    }
  }
)

// Cron endpoint - called every 30 minutes by Vercel Cron
// Force-fetches fresh content regardless of cache
app.get(
  '/api/v1/news/refresh',
  async (c) => {
    try {
      const posts = await fetchAllPosts()
      cache = { data: posts, timestamp: Date.now() }
      return c.json({
        success: true,
        data: { posts },
        count: posts.length,
        refreshedAt: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Refresh error:', error)
      return c.json(
        {
          success: false,
          error: (error as any)?.message || String(error),
          errorCode: 'SERVER_ERROR',
        },
        500
      )
    }
  }
)

export default app
