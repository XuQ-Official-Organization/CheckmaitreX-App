import { Navigate } from 'react-router-dom'
import { useAuthBoundary } from './lifecycle/authBoundary.ts'
import { resolveEntryView } from './lifecycle/entryResolution.ts'
import { usePublicEntrySession } from './lifecycle/PublicEntrySession.tsx'
import CinematicIntro from './intro/CinematicIntro.tsx'
import LandingPage from './landing/LandingPage.tsx'

/**
 * Public entry for `/`.
 *
 * Resolution order:
 * 1. A real backend session (auth status "authenticated" from the
 *    AuthBoundaryContext, source "backend-session") goes straight to /home.
 *    No intro or landing markup is rendered, so there is no flash.
 * 2. Otherwise the in-memory session decides between the cinematic intro
 *    (first visit in this loaded app) and the landing page (after the intro
 *    completes, including after returning from /sign-in or /register).
 *    A full reload resets the in-memory session and restarts the intro.
 */
export default function PublicEntryPage() {
  const auth = useAuthBoundary()
  const { introCompleted, completeIntro } = usePublicEntrySession()

  // Never treat a fabricated flag as authentication: only a value supplied
  // by a real session provider can bypass the public entry.
  const authStatus =
    auth.status === 'authenticated' && auth.source === 'backend-session'
      ? 'authenticated'
      : 'unauthenticated'

  const view = resolveEntryView(authStatus, introCompleted)

  if (view === 'redirect-home') {
    return <Navigate to="/home" replace />
  }

  if (view === 'cinematic-intro') {
    return <CinematicIntro onComplete={completeIntro} />
  }

  return <LandingPage />
}
