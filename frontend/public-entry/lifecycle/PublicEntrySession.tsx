import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

/**
 * In-memory public-entry session.
 *
 * `introCompleted` lives only in React state at the application root:
 * - it survives client-side navigation between `/`, `/sign-in`, `/register`
 *   and the authenticated app routes, so the intro does not replay;
 * - it is discarded on a full browser reload or a new visit, so the intro
 *   always restarts.
 */

interface PublicEntrySessionValue {
  introCompleted: boolean
  completeIntro: () => void
}

const PublicEntrySessionContext =
  createContext<PublicEntrySessionValue | null>(null)

export function PublicEntrySessionProvider({
  children,
}: {
  children: ReactNode
}) {
  const [introCompleted, setIntroCompleted] = useState(false)

  const completeIntro = useCallback(() => {
    setIntroCompleted(true)
  }, [])

  const value = useMemo(
    () => ({ introCompleted, completeIntro }),
    [introCompleted, completeIntro],
  )

  return (
    <PublicEntrySessionContext.Provider value={value}>
      {children}
    </PublicEntrySessionContext.Provider>
  )
}

export function usePublicEntrySession(): PublicEntrySessionValue {
  const context = useContext(PublicEntrySessionContext)

  if (!context) {
    throw new Error(
      'usePublicEntrySession must be used inside PublicEntrySessionProvider',
    )
  }

  return context
}
