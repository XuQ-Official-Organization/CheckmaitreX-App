import { createContext, useContext } from 'react'
import type { AuthStatus } from './entryResolution.ts'

/**
 * Frontend authentication boundary for the public entry.
 *
 * This repository snapshot has no authentication backend, session endpoint,
 * OAuth callback or persisted user session. This context is therefore the
 * single place where an authenticated state must come from once a real
 * provider exists. It is intentionally NOT derived from a fabricated boolean,
 * localStorage, sessionStorage, or cookies.
 */

export type AuthSource = 'backend-session' | 'none'

export interface AuthBoundaryState {
  status: AuthStatus
  source: AuthSource
}

export const AUTH_BACKEND_DEPENDENCY =
  'No authentication provider or backend session exists in this repository snapshot. ' +
  'The public entry resolves every visitor as unauthenticated until a real session ' +
  'provider supplies AuthBoundaryState with source "backend-session".'

export const DEFAULT_AUTH_STATE: AuthBoundaryState = Object.freeze({
  status: 'unauthenticated',
  source: 'none',
})

export const AuthBoundaryContext =
  createContext<AuthBoundaryState>(DEFAULT_AUTH_STATE)

export function useAuthBoundary(): AuthBoundaryState {
  return useContext(AuthBoundaryContext)
}
