// Auth API base. Override with VITE_AUTH_API_URL for local/dev.
export const AUTH_API_BASE =
  (import.meta.env.VITE_AUTH_API_URL as string | undefined) ||
  'https://checkmaitrex-auth-api.vercel.app/api/v1/auth'

export interface SessionResult {
  authenticated: boolean
  user?: {
    id: string
    email: string
    name?: string
    username?: string
    cmxPlayerId?: string
    countryCode?: string | null
  }
}

export async function fetchSession(): Promise<SessionResult> {
  try {
    // Same-origin: Vercel rewrites /api/v1/auth/* to the auth-api (no CORS).
    const res = await fetch('/api/v1/auth/session', {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return { authenticated: false }
    const data = (await res.json()) as any
    return {
      authenticated: Boolean(data?.authenticated ?? data?.success),
      user: data?.data?.user ?? data?.user ?? undefined,
    }
  } catch {
    // Network/backend unreachable: treat as guest (never fabricate auth).
    return { authenticated: false }
  }
}