/**
 * Pure public-entry resolution logic.
 *
 * The intro completion flag is owned by an in-memory React context
 * (PublicEntrySessionProvider). It is never persisted to localStorage,
 * sessionStorage, cookies, or a backend.
 */

export type AuthStatus = 'authenticated' | 'unauthenticated'

export type EntryView = 'redirect-home' | 'cinematic-intro' | 'landing'

export function resolveEntryView(
  authStatus: AuthStatus,
  introCompleted: boolean,
): EntryView {
  if (authStatus === 'authenticated') {
    return 'redirect-home'
  }

  return introCompleted ? 'landing' : 'cinematic-intro'
}
