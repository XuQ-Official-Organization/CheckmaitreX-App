import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Mail, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import checkmaitrexLogo from '../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../public-entry.css'
import './auth.css'

type AuthView = 'login' | 'forgot' | 'confirmation'

interface PublicAuthPageProps {
  mode?: 'sign-in' | 'register'
}

const RESEND_COOLDOWN_SECONDS = 30
const API_BASE = '/api/v1/cmx'
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

export default function PublicAuthPage({ mode: _mode }: PublicAuthPageProps) {
  const navigate = useNavigate()
  const [view, setView] = useState<AuthView>('login')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{
    identifier?: string
    password?: string
    email?: string
    submit?: string
  }>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [googleNotice, setGoogleNotice] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileStatus, setTurnstileStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [submitting, setSubmitting] = useState(false)
  const turnstileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => {
      setResendCooldown((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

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

  // Render Turnstile widget
  useEffect(() => {
    if (turnstileRef.current && (view === 'login' || view === 'forgot')) {
      if ((window as any).turnstile) {
        (window as any).turnstile.render(turnstileRef.current, {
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
    }
  }, [view])

  function validateLogin(): boolean {
    const next: typeof errors = {}
    if (!identifier.trim()) {
      next.identifier = 'Enter your username, CMX ID, or email.'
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
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier: identifier.trim(), password, turnstileToken }),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrors({ submit: data.error || 'Sign in failed. Please try again.' })
        setSubmitting(false)
        if ((window as any).turnstile && turnstileRef.current) {
          (window as any).turnstile.reset()
        }
        setTurnstileToken('')
        setTurnstileStatus('idle')
        return
      }

      // Success - redirect to home
      navigate('/home')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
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
      const res = await fetch(`${API_BASE}/password/reset/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), turnstileToken }),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrors({ submit: data.error || 'Failed to send reset link.' })
        setSubmitting(false)
        if ((window as any).turnstile && turnstileRef.current) {
          (window as any).turnstile.reset()
        }
        setTurnstileToken('')
        setTurnstileStatus('idle')
        return
      }

      setView('confirmation')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setSubmitMessage(null)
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
    setView('login')
    setErrors({})
    setSubmitMessage(null)
    setTurnstileToken('')
    setTurnstileStatus('idle')
  }

  const isLogin = view === 'login'

  return (
    <div className="cxp-auth cxp-auth-unified">
      <div className="cxp-auth-card cxp-glass cxp-auth-unified-card">
        <Link to="/" className="cxp-auth-back">
          <ArrowLeft size={15} aria-hidden="true" /> Back to overview
        </Link>

        <div className="cxp-auth-brand cxp-auth-brand--center">
          <span className="cxp-auth-mark">
            <img src={checkmaitrexLogo} alt="" />
          </span>
          <span>
            CheckmaîtréX App
            <small>
              {view === 'login'
                ? 'UNIFIED ACCOUNT ACCESS'
                : view === 'forgot'
                  ? 'PASSWORD RECOVERY'
                  : 'RESET REQUESTED'}
            </small>
          </span>
        </div>

        <div className="cxp-auth-panel" aria-live="polite">
          {isLogin && (
            <form className="cxp-auth-form" onSubmit={handleLoginSubmit} noValidate>
              <h1 className="cxp-auth-title">Welcome back.</h1>
              <p className="cxp-auth-subtitle">
                Sign in with your username, CMX ID, or email.
              </p>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-identifier">
                  Username, CMX ID, or email
                </label>
                <div className={`cxp-di ${errors.identifier ? 'is-error' : ''}`}>
                  <input
                    id="cxp-identifier"
                    className="cxp-di-input"
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    placeholder="Username / CMX ID / Email"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    aria-label="Username, CMX ID, or email"
                    aria-invalid={Boolean(errors.identifier)}
                    aria-describedby={errors.identifier ? 'cxp-identifier-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {errors.identifier && (
                  <p id="cxp-identifier-error" className="cxp-field-error" role="alert">
                    {errors.identifier}
                  </p>
                )}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-password">
                  Password
                </label>
                <div className={`cxp-di cxp-di--password ${errors.password ? 'is-error' : ''}`}>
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
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="cxp-password-error" className="cxp-field-error" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="cxp-auth-row">
                <button
                  type="button"
                  className="cxp-link-button"
                  onClick={() => {
                    setView('forgot')
                    setErrors({})
                    setSubmitMessage(null)
                    setTurnstileToken('')
                    setTurnstileStatus('idle')
                  }}
                >
                  Forgot your Password?
                </button>
              </div>

              <div className="cxp-turnstile-slot" aria-label="Cloudflare Turnstile verification area" ref={turnstileRef}>
                {!turnstileToken && turnstileStatus !== 'error' && (
                  <div className="cxp-turnstile-inner">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verifying…</span>
                  </div>
                )}
                {turnstileStatus === 'success' && (
                  <div className="cxp-turnstile-inner cxp-turnstile-success">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verified</span>
                  </div>
                )}
                {turnstileStatus === 'error' && (
                  <div className="cxp-turnstile-inner cxp-turnstile-error">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verification failed. Please refresh.</span>
                  </div>
                )}
              </div>

              <div className="cxp-alternative">
                <span className="cxp-alternative-label">Alternative Login</span>
                <button
                  type="button"
                  className="cxp-google-button"
                  aria-label="Continue with Google"
                  onClick={() => setGoogleNotice(true)}
                >
                  <GoogleLogo />
                </button>
                {googleNotice && (
                  <p className="cxp-inline-note" role="status">
                    Google authentication will be connected in the next backend phase.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="cxp-btn cxp-btn--gold cxp-auth-submit"
                disabled={submitting}
              >
                {submitting ? 'Signing in…' : 'Continue'}
              </button>

              {submitMessage && (
                <p className="cxp-auth-notice cxp-auth-notice--inline" role="status">
                  {submitMessage}
                </p>
              )}

              {errors.submit && (
                <p className="cxp-field-error" role="alert">
                  {errors.submit}
                </p>
              )}
            </form>
          )}

          {view === 'forgot' && (
            <form className="cxp-auth-form" onSubmit={handleForgotSubmit} noValidate>
              <h1 className="cxp-auth-title">Reset Password</h1>
              <p className="cxp-auth-subtitle">
                Enter your registered email address. We will send password reset
                instructions if an account matches.
              </p>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-recovery-email">
                  Registered email address
                </label>
                <div className={`cxp-di ${errors.email ? 'is-error' : ''}`}>
                  <input
                    id="cxp-recovery-email"
                    className="cxp-di-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-label="Registered email address"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'cxp-email-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {errors.email && (
                  <p id="cxp-email-error" className="cxp-field-error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="cxp-turnstile-slot" aria-label="Cloudflare Turnstile verification area" ref={turnstileRef}>
                {!turnstileToken && turnstileStatus !== 'error' && (
                  <div className="cxp-turnstile-inner">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verifying…</span>
                  </div>
                )}
                {turnstileStatus === 'success' && (
                  <div className="cxp-turnstile-inner cxp-turnstile-success">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verified</span>
                  </div>
                )}
                {turnstileStatus === 'error' && (
                  <div className="cxp-turnstile-inner cxp-turnstile-error">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Verification failed. Please refresh.</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="cxp-btn cxp-btn--gold cxp-auth-submit"
                disabled={submitting}
              >
                {submitting ? 'Sending…' : 'Send Password Reset Link'}
              </button>

              <button
                type="button"
                className="cxp-btn cxp-btn--ghost cxp-auth-submit"
                onClick={backToLogin}
              >
                Back to Login
              </button>
            </form>
          )}

          {view === 'confirmation' && (
            <div className="cxp-auth-form">
              <h1 className="cxp-auth-title">Check your email</h1>
              <p className="cxp-auth-subtitle">
                If an account matches the email address provided, password reset
                instructions will be sent.
              </p>

              <div className="cxp-auth-notice cxp-auth-notice--inline" role="status">
                <Mail size={18} aria-hidden="true" />
                <p>
                  If an account matches the email address provided, password reset
                  instructions will be sent.
                </p>
              </div>

              <button
                type="button"
                className="cxp-btn cxp-btn--gold cxp-auth-submit"
                onClick={handleResend}
                disabled={resendCooldown > 0}
              >
                {resendCooldown > 0
                  ? `Resend available in ${resendCooldown}s`
                  : 'Resend Password Reset Link'}
              </button>

              <button
                type="button"
                className="cxp-btn cxp-btn--ghost cxp-auth-submit"
                onClick={backToLogin}
              >
                Back to Login
              </button>
            </div>
          )}
        </div>

        <p className="cxp-auth-footnote">
          Your credentials are secured with Cloudflare Turnstile and encrypted sessions.
        </p>
      </div>
    </div>
  )
}
