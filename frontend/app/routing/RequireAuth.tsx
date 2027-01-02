import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../shared/features/auth/frontend/AuthProvider.tsx'

// Legal/public pages remain reachable without an account.
const PUBLIC_PATHS = [
  'legal',
  'terms',
  'privacy',
  'cookies',
  'copyright',
  'licenses',
  'community-guidelines',
  'fair-play',
  'child-safety',
  'membership-terms',
  'refund-policy',
  'ai-policy',
]

function isPublicPath(pathname: string): boolean {
  const clean = pathname.replace(/^\/+|\/+$/g, '')
  return PUBLIC_PATHS.some((p) => clean === p || clean.startsWith(`${p}/`))
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status, requireAuth } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (isPublicPath(location.pathname)) return
    if (status === 'guest') {
      // Block content and surface the sign-in/sign-up modal.
      void requireAuth(location.pathname)
    }
  }, [status, location.pathname, requireAuth])

  if (isPublicPath(location.pathname)) return <>{children}</>
  if (status === 'authenticated') return <>{children}</>
  // Guest or still checking: render nothing; the AuthProvider modal is open.
  return null
}