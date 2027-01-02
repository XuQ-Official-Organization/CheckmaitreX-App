import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { z } from 'zod'

// ============================================
// CHESS-WORLD-TODAY: Content backend only
// Handles Chess World Today media posts from YouTube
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
// Ensures new posts don't appear instantly; gives time to catch errors
const CACHE_TTL_MS = 30 * 60 * 1000

interface CacheEntry {
  data: any[]
  timestamp: number
}

let cache: CacheEntry | null = null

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
  image_url: string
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
      id: item.id.videoId,
      headline: item.snippet.title,
      summary: item.snippet.description || item.snippet.title,
      source_url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      platform: 'youtube',
      posted_at: item.snippet.publishedAt,
      image_url: item.snippet.thumbnails?.high?.url || `https://i.ytimg.com/vi/${item.id.videoId}/hqdefault.jpg`,
    }))
  } catch (error) {
    console.error('YouTube videos fetch error:', error)
    return []
  }
}

// ============================================
// Cache with 30-minute delay
// ============================================

async function getCachedPosts(): Promise<YouTubeVideo[]> {
  const now = Date.now()

  // Return fresh cache if within TTL
  if (cache && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data
  }

  try {
    // Resolve channel ID from handle
    const channelId = await fetchChannelIdByHandle(YOUTUBE_CHANNEL_HANDLE)
    if (!channelId) {
      console.error('Could not resolve YouTube channel ID')
      return cache ? cache.data : []
    }

    // Fetch recent videos
    const posts = await fetchRecentVideos(channelId, 3)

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
        source: 'youtube',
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
