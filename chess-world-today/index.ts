import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { z } from 'zod'

const app = new Hono()

// CORS for frontend
app.use('*', cors())

// In-memory cache for YouTube RSS (30-minute delay as requested)
interface CacheEntry {
  data: any
  timestamp: number
}

const CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes
let cache: CacheEntry | null = null

const YOUTUBE_CHANNEL_ID = 'UCbIwFAdzjHG9dK5LZeBPbuQauP37CExEnZAbx5PU8BuHgZa0eGp2WvQYD'
const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`

function parseYouTubeRss(xml: string): any[] {
  const entries: any[] = []
  const entryMatches = xml.match(/<entry[\s\S]*?<\/entry>/g) || []

  for (const entry of entryMatches.slice(0, 3)) {
    const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ||
                    entry.match(/<video:videoId>([^<]+)<\/video:videoId>/)?.[1] ||
                    entry.match(/<id>yt:video:([^<]+)<\/id>/)?.[1]
    const title = entry.match(/<title>([^<]+)<\/title>/)?.[1] || ''
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1] || ''
    const thumbnail = entry.match(/<media:thumbnail url="([^"]+)"/)?.[1] ||
                      entry.match(/<yt:thumbnail url="([^"]+)"/)?.[1]

    if (videoId) {
      entries.push({
        id: videoId,
        headline: title,
        summary: title,
        source_url: `https://www.youtube.com/watch?v=${videoId}`,
        platform: 'youtube',
        posted_at: published,
        image_url: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      })
    }
  }

  return entries
}

async function fetchYouTubeRss(): Promise<any[]> {
  try {
    const response = await fetch(YOUTUBE_RSS_URL, {
      headers: {
        'Accept': 'application/xml, text/xml, */*',
        'User-Agent': 'CheckmaîtréX Chess World Today / 1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`YouTube RSS returned ${response.status}`)
    }

    const xml = await response.text()
    return parseYouTubeRss(xml)
  } catch (error) {
    console.error('YouTube RSS fetch error:', error)
    throw error
  }
}

async function getCachedPosts(): Promise<any[]> {
  const now = Date.now()

  if (cache && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data
  }

  try {
    const data = await fetchYouTubeRss()
    cache = { data, timestamp: now }
    return data
  } catch (error) {
    // If fetch fails, return cached data if available (even if expired)
    if (cache) {
      return cache.data
    }
    // No cache at all, return empty array
    return []
  }
}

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
