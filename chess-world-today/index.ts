import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { z } from 'zod'
import { Pool } from '@neondatabase/serverless'

// ============================================
// CHESS-WORLD-TODAY: Content backend only
// Handles Chess World Today media posts from YouTube + multiple news sources
// No account-related logic here — auth lives in cmx-auth (auth-api)
// ============================================

const app = new Hono()

// CORS for frontend
app.use('*', cors())

// ============================================
// Configuration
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

// Multi-source chess news RSS feeds
// Sources from the Top 50 Trusted Chess Websites research report
const CHESS_NEWS_SOURCES = [
  {
    name: 'The Week in Chess',
    url: 'https://theweekinchess.com/rss',
    platform: 'twic',
  },
  {
    name: 'ChessBase News',
    url: 'https://en.chessbase.com/rss',
    platform: 'chessbase',
  },
  {
    name: 'Chess.com News',
    url: 'https://www.chess.com/news/rss',
    platform: 'chesscom',
  },
  {
    name: 'Chessdom',
    url: 'https://chessdom.com/rss',
    platform: 'chessdom',
  },
  {
    name: 'ChessBase India',
    url: 'https://chessbase.in/rss',
    platform: 'chessbaseindia',
  },
  {
    name: 'FIDE',
    url: 'https://www.fide.com/rss',
    platform: 'fide',
  },
  {
    name: 'Lichess Blog',
    url: 'https://lichess.org/blog/rss',
    platform: 'lichess',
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
        `INSERT INTO news (id, title, summary, source_url, platform, posted_at, image_url, source_name, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
         ON CONFLICT (source_url) DO UPDATE SET
           title = EXCLUDED.title,
           summary = EXCLUDED.summary,
           posted_at = EXCLUDED.posted_at,
           image_url = EXCLUDED.image_url,
           source_name = EXCLUDED.source_name,
           updated_at = NOW()`,
        [post.id, post.headline, post.summary, post.source_url, post.platform, post.posted_at, post.image_url, post.source_name]
      )
    } catch (error) {
      console.error(`Failed to store post ${post.source_url}:`, error)
    }
  }
}

async function getStoredPosts(limit: number = 10): Promise<NewsPost[]> {
  try {
    const result = await pool.query(
      `SELECT id, title, summary, source_url, platform, posted_at, image_url, source_name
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
    }))
  } catch (error) {
    console.error('Get stored posts error:', error)
    return []
  }
}

// ============================================
// RSS Parsing (no external dependencies)
// ============================================

function parseRss(xml: string, sourceName: string, platform: string): NewsPost[] {
  const posts: NewsPost[] = []

  // Extract all <item> elements
  const itemRegex = /<item[\s\S]*?<\/item>/gi
  let match

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[0]

    const titleMatch = item.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
    const linkMatch = item.match(/<link[^>]*>([\s\S]*?)<\/link>/i)
    const descMatch = item.match(/<description[^>]*>([\s\S]*?)<\/description>/i)
    const pubDateMatch = item.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)
    const imageMatch = item.match(/<media:content[^>]*url=["']([^"']+)["']/i) ||
                       item.match(/<enclosure[^>]*url=["']([^"']+)["']/i) ||
                       item.match(/<image[^>]*url=["']([^"']+)["']/i)

    const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const link = linkMatch ? linkMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const summary = descMatch ? descMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const pubDate = pubDateMatch ? pubDateMatch[1].replace(/<[^>]*>/g, '').trim() : ''
    const image = imageMatch ? imageMatch[1] : null

    if (!title || !link) continue

    // Generate a stable ID from the URL
    const id = `rss-${Buffer.from(link).toString('base64').replace(/[^A-Za-z0-9_-]/g, '_').substring(0, 32)}`

    posts.push({
      id,
      headline: title,
      summary: summary.substring(0, 300), // Limit summary length
      source_url: link,
      platform,
      posted_at: pubDate || new Date().toISOString(),
      image_url: image,
      source_name: sourceName,
    }))
  }

  return posts
}

async function fetchRssFeed(source: (typeof CHESS_NEWS_SOURCES)[number]): Promise<NewsPost[]> {
  try {
    const response = await fetch(source.url, {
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
    return parseRss(xml, source.name, source.platform)
  } catch (error) {
    console.error(`RSS fetch error for ${source.name}:`, error)
    return []
  }
}

async function fetchAllRssSources(): Promise<NewsPost[]> {
  const results = await Promise.allSettled(
    CHESS_NEWS_SOURCES.map((source) => fetchRssFeed(source))
  )

  const allPosts: NewsPost[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allPosts.push(...result.value)
    } else {
      console.error(`RSS source failed:`, result.reason)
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

  return uniquePosts.slice(0, 10) // Keep top 10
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

  // Return fresh cache if within TTL
  if (cache && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data
  }

  try {
    const posts = await fetchAllPosts()

    // Update cache
    cache = { data: posts, timestamp: now }
    return posts
  } catch (error) {
    console.error('Get cached posts error:', error)

    // On failure, return expired cache if available (don't break UI)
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

export default app
