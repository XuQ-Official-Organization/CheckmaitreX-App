import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { LogIn, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { fetchSession } from './authApi.ts'

type AuthStatus = 'checking' | 'authenticated' | 'guest'

interface AuthPromptState {
  open: boolean
  destination: string | null
}

interface AuthContextValue {
  status: AuthStatus
  requireAuth: (destination?: string) => Promise<boolean>
}

const AuthContext = createContext<AuthContextValue>({
  status: 'checking',
  requireAuth: async () => false,
})

const PENDING_KEY = 'checkmaitrex.auth.next'
const DEV_SESSION_KEY = 'cmx_dev_session'

// Temporary mock user used when the auth-api backend is unreachable
// (e.g. Vercel free-tier quota exhausted). Enabled via localStorage
// 'cmx_dev_session' = '1' or the ?dev-session=1 URL param. Remove when
// the live auth-api is back.
const DEV_PROFILE_PREVIEW = {
  accountName: 'Dev Player',
  username: 'devplayer',
  firstName: 'Dev',
  lastName: 'Player',
  country: 'PH',
  location: '',
  bio: '',
  profilePhoto: '',
  profileAvatar: '',
  flair: '',
  borders: 'Default Gold',
  coverPhoto: '',
  chessIdentity: '',
  personalMotto: '',
  profileVisibility: 'Public',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState<AuthStatus>('checking')
  const [prompt, setPrompt] = useState<AuthPromptState>({ open: false, destination: null })
  const checkedRef = useRef(false)

  const ensureSession = useCallback(async (): Promise<boolean> => {
    if (checkedRef.current) return status === 'authenticated'

    // Temporary dev bypass: skip auth-api when backend is down.
    try {
      const urlParams = new URLSearchParams(window.location.search)
      const urlDevSession = urlParams.get('dev-session') === '1'
      const storedDevSession = localStorage.getItem(DEV_SESSION_KEY) === '1'
      const devSession = urlDevSession || storedDevSession
      if (devSession) {
        // Persist the dev session so it survives client-side navigation
        if (urlDevSession) {
          try {
            localStorage.setItem(DEV_SESSION_KEY, '1')
          } catch {
            // localStorage unavailable; dev session lasts only this page load.
          }
        }
        checkedRef.current = true
        setStatus('authenticated')
        try {
          localStorage.setItem(
            'cx-profile-preview',
            JSON.stringify(DEV_PROFILE_PREVIEW),
          )
        } catch {
          // localStorage unavailable; welcome section will show fallback.
        }
        return true
      }
    } catch {
      // localStorage unavailable; proceed to normal auth flow.
    }

    const session = await fetchSession()
    checkedRef.current = true
    setStatus(session.authenticated ? 'authenticated' : 'guest')
    return session.authenticated
  }, [status])

  useEffect(() => {
    void ensureSession()
  }, [ensureSession])

  const requireAuth = useCallback(
    async (destination?: string) => {
      const authed = await ensureSession()
      if (authed) return true
      if (destination) {
        try {
          sessionStorage.setItem(PENDING_KEY, destination)
        } catch {
          /* ignore */
        }
      }
      setPrompt({ open: true, destination: destination ?? null })
      return false
    },
    [ensureSession],
  )

  const closePrompt = useCallback(() => setPrompt({ open: false, destination: null }), [])

  const goAuth = useCallback(
    (mode: 'signin' | 'signup') => {
      const destination = prompt.destination
      if (destination) {
        try {
          sessionStorage.setItem(PENDING_KEY, destination)
        } catch {
          /* ignore */
        }
      }
      closePrompt()
      navigate(mode === 'signin' ? '/sign-in' : '/register')
    },
    [navigate, prompt.destination, closePrompt],
  )

  return (
    <AuthContext.Provider value={{ status, requireAuth }}>
      {children}
      {prompt.open && (
        <div
          className="cxp-auth-prompt-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or sign up"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePrompt()
          }}
        >
          <div className="cxp-auth-prompt">
            <button
              type="button"
              className="cxp-auth-prompt-close"
              onClick={closePrompt}
              aria-label="Close"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <span className="cxp-auth-prompt-icon" aria-hidden="true">
              <LogIn size={20} />
            </span>
            <h3 className="cxp-auth-prompt-title">Sign in or create your account</h3>
            <p className="cxp-auth-prompt-text">
              This area is for players. Log in or sign up first to continue.
            </p>
            <div className="cxp-auth-prompt-actions">
              <button type="button" className="cxp-btn cxp-btn--gold" onClick={() => goAuth('signin')}>
                Sign in
              </button>
              <button type="button" className="cxp-btn cxp-btn--ghost" onClick={() => goAuth('signup')}>
                Sign up
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}