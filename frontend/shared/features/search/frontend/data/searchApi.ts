/// <reference types="vite/client" />

const API_BASE = 'https://checkmaitrex-auth-api.vercel.app/api/v1'

export interface SearchResultItem {
  type: string
  id: string
  title: string
  subtitle?: string
  description?: string
  category?: string
  tags?: string[]
  destination?: string
  meta?: string
  icon?: any
}

async function apiRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  })
  return res
}

export async function searchUsers(query: string, limit = 20): Promise<SearchResultItem[]> {
  try {
    const res = await apiRequest(`/search?q=${encodeURIComponent(query)}&type=users&limit=${limit}`)
    if (!res.ok) {
      console.error('Search API error:', res.status)
      return []
    }
    const data = await res.json()
    if (!data.success || !data.data) return []

    return data.data.results.map((item: any) => ({
      type: 'user',
      id: item.id,
      title: item.username,
      subtitle: item.cmxPlayerId,
      description: 'Chess player profile',
      category: 'Players',
      tags: [item.accountStatus || 'active'],
      destination: `/player/${item.id}`,
      meta: item.countryCode ? `${item.countryCode} · Rating` : 'Rating',
    }))
  } catch (error) {
    console.error('Search users error:', error)
    return []
  }
}
