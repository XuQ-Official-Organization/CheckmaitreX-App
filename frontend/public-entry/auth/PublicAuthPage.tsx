import { useEffect, useRef, useState } from 'react'
import { Apple, ArrowLeft, ArrowRight, Eye, EyeOff, Github, Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import '../public-entry.css'
import './auth.css'

type AuthView = 'login' | 'register' | 'forgot' | 'confirmation' | 'verify-pending'

interface PublicAuthPageProps {
  mode?: 'sign-in' | 'register'
}

const RESEND_COOLDOWN_SECONDS = 30
const API_BASE = '/api/v1/cmx'
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''
const REMEMBER_KEY = 'cmx_remembered_identifier'

const COUNTRIES = [
  ['US', 'United States'], ['CA', 'Canada'], ['GB', 'United Kingdom'], ['DE', 'Germany'],
  ['FR', 'France'], ['ES', 'Spain'], ['IT', 'Italy'], ['NL', 'Netherlands'], ['PL', 'Poland'],
  ['BR', 'Brazil'], ['IN', 'India'], ['CN', 'China'], ['JP', 'Japan'], ['KR', 'South Korea'],
  ['AU', 'Australia'], ['PH', 'Philippines'], ['OTHER', 'Other'],
] as const

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function PeakLogo() {
  return (
    <svg className="cxp-auth-peak" viewBox="0 0 72 40" aria-hidden="true" focusable="false">
      <path d="M6 36 L28 8 L40 24 L48 14 L66 36" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M28 36 L40 20 L48 30" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />
    </svg>
  )
}

function AuthScenery() {
  return (
    <svg className="cxp-auth-scenery" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cxp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5d6284" />
          <stop offset="38%" stopColor="#97839b" />
          <stop offset="66%" stopColor="#e9a67f" />
          <stop offset="82%" stopColor="#f6bd8a" />
          <stop offset="100%" stopColor="#8a6242" />
        </linearGradient>
        <radialGradient id="cxp-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe3b0" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#ffd9a0" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cxp-fg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7a5527" />
          <stop offset="55%" stopColor="#4c3423" />
          <stop offset="100%" stopColor="#2c211b" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#cxp-sky)" />
      <circle cx="1060" cy="455" r="330" fill="url(#cxp-sun)" />
      <polygon fill="#8f7f97" opacity="0.75" points="0,520 180,400 330,470 520,380 720,480 900,410 1110,490 1260,420 1440,500 1440,900 0,900" />
      <polygon fill="#574a66" points="0,640 0,470 120,360 210,430 320,520 430,560 560,640 560,900 0,900" />
      <polygon fill="#f3ead9" opacity="0.95" points="120,360 92,398 112,394 124,408 138,392 152,400" />
      <polygon fill="#453a56" points="980,900 1060,520 1180,360 1280,330 1370,430 1440,480 1440,900" />
      <polygon fill="#f6efe0" opacity="0.95" points="1280,330 1248,374 1270,366 1284,382 1300,362 1316,372" />
      <polygon fill="#f6efe0" opacity="0.8" points="1180,360 1158,392 1176,386 1188,398 1200,384" />
      <ellipse cx="300" cy="610" rx="520" ry="52" fill="#ffffff" opacity="0.16" />
      <ellipse cx="1150" cy="660" rx="560" ry="60" fill="#ffe9d2" opacity="0.14" />
      <ellipse cx="720" cy="730" rx="900" ry="70" fill="#ffffff" opacity="0.10" />
      <polygon fill="#33241a" points="0,900 0,800 260,830 520,880 760,900" />
      <polygon fill="#241a14" points="900,900 1150,845 1440,860 1440,900" />
    </svg>
  )
}

export default function PublicAuthPage({ mode: _mode }: PublicAuthPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [view, setView] = useState<AuthView>(() =>
    location.pathname.includes('register') ? 'register' : 'login',
  )
  const [identifier, setIdentifier] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [countryCode, setCountryCode] = useState<string>('US')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<{
    identifier?: string
    username?: string
    password?: string
    confirmPassword?: string
    email?: string
    submit?: string
  }>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [socialNotice, setSocialNotice] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileStatus, setTurnstileStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [submitting, setSubmitting] = useState(false)
  const turnstileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => {
      setResendCooldown((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  // Remembered identifier (Remember me)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_KEY)
      if (saved) {
        setIdentifier(saved)
        setRememberMe(true)
      }
    } catch {
      // storage unavailable
    }
  }, [])

  // Load Turnstile script
  useEffect(() => {
    if (!document.querySelector('script[src*="turnstile"]')) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }
  }, [])

  const needsTurnstile = view === 'login' || view === 'register' || view === 'forgot' || view === 'verify-pending'

  // Render Turnstile widget
  useEffect(() => {
    if (!needsTurnstile || !turnstileRef.current) return
    if ((window as any).turnstile) {
      turnstileRef.current.innerHTML = ''
      ;(window as any).turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token: string) => {
          setTurnstileToken(token)
          setTurnstileStatus('success')
        },
        'error-callback': () => {
          setTurnstileStatus('error')
          setTurnstileToken('')
        },
        'expired-callback': () => {
          setTurnstileStatus('error')
          setTurnstileToken('')
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])

  function resetTurnstile() {
    if ((window as any).turnstile && turnstileRef.current) {
      try { (window as any).turnstile.reset() } catch { /* noop */ }
    }
    setTurnstileToken('')
    setTurnstileStatus('idle')
  }

  function switchView(next: AuthView) {
    setView(next)
    setErrors({})
    setSubmitMessage(null)
    setSocialNotice(null)
    setTurnstileToken('')
    setTurnstileStatus('idle')
  }

  function validateLogin(): boolean {
    const next: typeof errors = {}
    if (!identifier.trim()) {
      next.identifier = 'Enter your email address.'
    } else if (identifier.includes('@') && !isValidEmail(identifier.trim())) {
      next.identifier = 'Enter a valid email address.'
    }
    if (!password) {
      next.password = 'Enter your password.'
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function validateRegister(): boolean {
    const next: typeof errors = {}
    if (!username.trim()) {
      next.username = 'Enter a username.'
    } else if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username.trim())) {
      next.username = 'Username must be 3-20 characters: letters, numbers, underscore, or hyphen.'
    }
    if (!email.trim()) {
      next.email = 'Enter your email address.'
    } else if (!isValidEmail(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!password) {
      next.password = 'Enter a password.'
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.'
    }
    if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function validateEmail(): boolean {
    const next: typeof errors = {}
    if (!email.trim()) {
      next.email = 'Enter your registered email address.'
    } else if (!isValidEmail(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function postJson(path: string, body: Record<string, unknown>) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    return { res, data }
  }

  function applyApiError(data: any, fallback: string) {
    if (data?.errorCode === 'DUPLICATE_EMAIL') {
      setErrors({ email: 'An account with this email already exists.' })
    } else if (data?.errorCode === 'DUPLICATE_USERNAME') {
      setErrors({ username: 'This username is already taken.' })
    } else if (data?.errorCode === 'INVALID_CREDENTIALS') {
      setErrors({ submit: 'Invalid email or password.' })
    } else if (data?.errorCode === 'EMAIL_NOT_VERIFIED') {
      setErrors({ submit: 'Please verify your email before signing in.' })
    } else if (data?.errorCode === 'ACCOUNT_SUSPENDED') {
      setErrors({ submit: 'This account has been suspended.' })
    } else if (data?.errorCode === 'ACCOUNT_RESTRICTED') {
      setErrors({ submit: 'This account has been restricted.' })
    } else {
      setErrors({ submit: data?.error || fallback })
    }
    resetTurnstile()
  }

  async function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})
    setSubmitMessage(null)
    if (!validateLogin()) return
    if (!turnstileToken) {
      setErrors({ submit: 'Please complete the security verification.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/login', {
        identifier: identifier.trim(),
        password,
        turnstileToken,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Sign in failed. Please try again.')
        setSubmitting(false)
        return
      }
      try {
        if (rememberMe) window.localStorage.setItem(REMEMBER_KEY, identifier.trim())
        else window.localStorage.removeItem(REMEMBER_KEY)
      } catch { /* storage unavailable */ }
      navigate('/home')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
      setSubmitting(false)
    }
  }

  async function handleRegisterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})
    setSubmitMessage(null)
    if (!validateRegister()) return
    if (!turnstileToken) {
      setErrors({ submit: 'Please complete the security verification.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/register', {
        email: email.trim(),
        username: username.trim(),
        password,
        countryCode,
        turnstileToken,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Registration failed. Please try again.')
        setSubmitting(false)
        return
      }
      setView('verify-pending')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setPassword('')
      setConfirmPassword('')
      setTurnstileToken('')
      setTurnstileStatus('idle')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleForgotSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validateEmail()) return
    if (!turnstileToken) {
      setErrors({ submit: 'Please complete the security verification.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/password/reset/request', {
        email: email.trim(),
        turnstileToken,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Failed to send reset link.')
        setSubmitting(false)
        return
      }
      setView('confirmation')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setSubmitMessage(null)
      setTurnstileToken('')
      setTurnstileStatus('idle')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResendVerification() {
    if (resendCooldown > 0) return
    if (!email.trim()) {
      setErrors({ submit: 'Enter your email address first.' })
      return
    }
    if (!turnstileToken) {
      setErrors({ submit: 'Please complete the security verification.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/email/verification/resend', {
        email: email.trim(),
        turnstileToken,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Failed to resend verification email.')
        return
      }
      setSubmitMessage('Verification email sent.')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      resetTurnstile()
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  function handleResend() {
    if (resendCooldown > 0) return
    setResendCooldown(RESEND_COOLDOWN_SECONDS)
  }

  function backToLogin() {
    switchView('login')
    setPassword('')
  }

  function renderTurnstile() {
    return (
      <div className="cxp-ts-wrap">
        <div className="cxp-turnstile-slot" ref={turnstileRef} aria-label="Cloudflare Turnstile verification area" />
        {turnstileStatus === 'error' && (
          <p className="cxp-field-error" role="alert">Verification failed. Please refresh and try again.</p>
        )}
      </div>
    )
  }

  function fieldError(id: string, message?: string) {
    if (!message) return null
    return (
      <p id={id} className="cxp-field-error" role="alert">{message}</p>
    )
  }

  return (
    <div className="cxp-auth cxp-auth-unified">
      <AuthScenery />
      <Link to="/" className="cxp-auth-back">
        <ArrowLeft size={15} aria-hidden="true" /> Back to overview
      </Link>

      <div className="cxp-auth-card cxp-auth-unified-card">
        <div className="cxp-auth-brand cxp-auth-brand--center">
          <PeakLogo />
        </div>

        <div className="cxp-auth-panel" aria-live="polite">
          {view === 'login' && (
            <form className="cxp-auth-form" onSubmit={handleLoginSubmit} noValidate>
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Welcome Back</h1>
                <p className="cxp-auth-subtitle">Log in to continue your journey.</p>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-identifier">Email address</label>
                <div className={`cxp-di ${errors.identifier ? 'is-error' : ''}`}>
                  <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-identifier"
                    className="cxp-di-input"
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    placeholder="Email address"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    aria-label="Email address"
                    aria-invalid={Boolean(errors.identifier)}
                    aria-describedby={errors.identifier ? 'cxp-identifier-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-identifier-error', errors.identifier)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-password">Password</label>
                <div className={`cxp-di cxp-di--password ${errors.password ? 'is-error' : ''}`}>
                  <Lock size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-password"
                    className="cxp-di-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-label="Password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'cxp-password-error' : undefined}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="cxp-di-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {fieldError('cxp-password-error', errors.password)}
              </div>

              <div className="cxp-auth-row cxp-auth-row--spread">
                <label className="cxp-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    disabled={submitting}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="cxp-link-button"
                  onClick={() => {
                    setEmail(identifier.includes('@') ? identifier.trim() : email)
                    switchView('forgot')
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {renderTurnstile()}

              <button type="submit" className="cxp-auth-submit" disabled={submitting}>
                <span>{submitting ? 'Logging in…' : 'Log In'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>

              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}

              <div className="cxp-divider"><span>Or continue with</span></div>

              <div className="cxp-social-row">
                <button
                  type="button"
                  className="cxp-social-btn"
                  aria-label="Continue with Google"
                  onClick={() => setSocialNotice('Google sign-in is not available yet. Please use your email address.')}
                >
                  <GoogleLogo />
                </button>
                <button
                  type="button"
                  className="cxp-social-btn"
                  aria-label="Continue with Apple"
                  onClick={() => setSocialNotice('Apple sign-in is not available yet. Please use your email address.')}
                >
                  <Apple size={22} color="#fff" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cxp-social-btn"
                  aria-label="Continue with GitHub"
                  onClick={() => setSocialNotice('GitHub sign-in is not available yet. Please use your email address.')}
                >
                  <Github size={22} color="#fff" aria-hidden="true" />
                </button>
              </div>
              {socialNotice && (
                <p className="cxp-inline-note" role="status">{socialNotice}</p>
              )}

              <p className="cxp-auth-switch">
                Don’t have an account?{' '}
                <button type="button" className="cxp-switch-link" onClick={() => switchView('register')}>
                  Sign Up
                </button>
              </p>
            </form>
          )}

          {view === 'register' && (
            <form className="cxp-auth-form" onSubmit={handleRegisterSubmit} noValidate>
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Create Account</h1>
                <p className="cxp-auth-subtitle">Sign up to continue your journey.</p>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-username">Username</label>
                <div className={`cxp-di ${errors.username ? 'is-error' : ''}`}>
                  <User size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-username"
                    className="cxp-di-input"
                    type="text"
                    autoComplete="username"
                    placeholder="Username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    aria-label="Username"
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={errors.username ? 'cxp-username-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-username-error', errors.username)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-reg-email">Email address</label>
                <div className={`cxp-di ${errors.email ? 'is-error' : ''}`}>
                  <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-reg-email"
                    className="cxp-di-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-label="Email address"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'cxp-reg-email-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-reg-email-error', errors.email)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-reg-password">Password</label>
                <div className={`cxp-di cxp-di--password ${errors.password ? 'is-error' : ''}`}>
                  <Lock size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-reg-password"
                    className="cxp-di-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-label="Password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'cxp-reg-password-error' : undefined}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="cxp-di-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {fieldError('cxp-reg-password-error', errors.password)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-confirm">Confirm password</label>
                <div className={`cxp-di cxp-di--password ${errors.confirmPassword ? 'is-error' : ''}`}>
                  <Lock size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-confirm"
                    className="cxp-di-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    aria-label="Confirm password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'cxp-confirm-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-confirm-error', errors.confirmPassword)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-country">Country</label>
                <div className="cxp-di">
                  <select
                    id="cxp-country"
                    className="cxp-di-input cxp-di-select"
                    value={countryCode}
                    onChange={(event) => setCountryCode(event.target.value)}
                    aria-label="Country"
                    disabled={submitting}
                  >
                    {COUNTRIES.map(([code, label]) => (
                      <option key={code} value={code}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {renderTurnstile()}

              <button type="submit" className="cxp-auth-submit" disabled={submitting}>
                <span>{submitting ? 'Creating account…' : 'Sign Up'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>

              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}

              <p className="cxp-auth-switch">
                Already have an account?{' '}
                <button type="button" className="cxp-switch-link" onClick={backToLogin}>
                  Log In
                </button>
              </p>
            </form>
          )}

          {view === 'forgot' && (
            <form className="cxp-auth-form" onSubmit={handleForgotSubmit} noValidate>
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Reset Password</h1>
                <p className="cxp-auth-subtitle">Enter your email address to receive a reset link.</p>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-recovery-email">Email address</label>
                <div className={`cxp-di ${errors.email ? 'is-error' : ''}`}>
                  <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-recovery-email"
                    className="cxp-di-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-label="Email address"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'cxp-recovery-email-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-recovery-email-error', errors.email)}
              </div>

              {renderTurnstile()}

              <button type="submit" className="cxp-auth-submit" disabled={submitting}>
                <span>{submitting ? 'Sending…' : 'Send Reset Link'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>

              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}

              <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                Back to Login
              </button>
            </form>
          )}

          {view === 'confirmation' && (
            <div className="cxp-auth-form">
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Check Your Email</h1>
                <p className="cxp-auth-subtitle">
                  If an account matches the email address provided, password reset
                  instructions will be sent.
                </p>
              </div>

              <button
                type="button"
                className="cxp-auth-submit"
                onClick={handleResend}
                disabled={resendCooldown > 0}
              >
                <span>{resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : 'Resend Password Reset Link'}</span>
              </button>

              <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                Back to Login
              </button>
            </div>
          )}

          {view === 'verify-pending' && (
            <div className="cxp-auth-form">
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Verify Your Email</h1>
                <p className="cxp-auth-subtitle">
                  We’ve sent a verification email to your inbox. Please click the link
                  to activate your account.
                </p>
              </div>

              {renderTurnstile()}

              <button
                type="button"
                className="cxp-auth-submit"
                onClick={handleResendVerification}
                disabled={submitting || resendCooldown > 0}
              >
                <span>
                  {submitting
                    ? 'Sending…'
                    : resendCooldown > 0
                      ? `Resend available in ${resendCooldown}s`
                      : 'Resend Verification Email'}
                </span>
              </button>

              {submitMessage && (
                <p className="cxp-inline-note" role="status">{submitMessage}</p>
              )}
              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}

              <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                Back to Login
              </button>
            </div>
          )}
        </div>

        <p className="cxp-auth-footnote">
          <ShieldCheck size={14} aria-hidden="true" /> Secured with Cloudflare Turnstile
        </p>
      </div>
    </div>
  )
}
