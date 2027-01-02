import { Navigate } from 'react-router-dom'
import { useAuth } from '../shared/features/auth/frontend/AuthProvider.tsx'
import { resolveEntryView } from './lifecycle/entryResolution.ts'
import { usePublicEntrySession } from './lifecycle/PublicEntrySession.tsx'
import CinematicIntro from './intro/CinematicIntro.tsx'
import LandingPage from './landing/LandingPage.tsx'

/**
 * Public entry for `/`.
 *
 * Resolution order:
 * 1. A real backend session (auth status "authenticated") goes straight to
 *    /home — no intro or landing markup is rendered.
 * 2. Otherwise the in-memory session decides between the cinematic intro
 *    (first visit in this loaded app) and the landing page (after the intro
 *    completes, including after returning from /sign-in or /register).
 *    A full reload resets the in-memory session and restarts the intro.
 */
export default function PublicEntryPage() {
  const auth = useAuth()
  const { introCompleted, completeIntro } = usePublicEntrySession()

  // Only a real backend-verified session can bypass the public entry. Never
  // fabricate authentication from a local flag.
  const authStatus = auth.status === 'authenticated' ? 'authenticated' : 'unauthenticated'

  const view = resolveEntryView(authStatus, introCompleted)

  if (view === 'redirect-home') {
    return <Navigate to="/home" replace />
  }

  if (view === 'cinematic-intro') {
    return <CinematicIntro onComplete={completeIntro} />
  }

  return <LandingPage />
}
