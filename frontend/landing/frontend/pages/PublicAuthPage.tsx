import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, X, AlertCircle, CheckCircle } from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/PublicAuthPage.css'

type AuthMode = 'login' | 'register' | 'forgot' | 'confirm' | 'verify-pending' | 'reset-sent'

const API_BASE = '/api/v1/cmx'
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''

function PublicAuthPage() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [identifier, setIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [countryCode, setCountryCode] = useState('US')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileError, setTurnstileError] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const turnstileRef = useRef<HTMLDivElement>(null)

  // Check for reset token in URL
  useEffect(() => {
    const token = searchParams.get('token')
    const emailParam = searchParams.get('email')
    if (token) {
      setMode('confirm')
      setIdentifier(emailParam || '')
    }
  }, [searchParams])

  // Render Turnstile widget
  useEffect(() => {
    if (turnstileRef.current && (mode === 'login' || mode === 'register' || mode === 'forgot')) {
      if ((window as any).turnstile) {
        (window as any).turnstile.render(turnstileRef.current!, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          callback: (token: string) => {
            setTurnstileToken(token)
            setTurnstileError(false)
          },
          'error-callback': () => {
            setTurnstileError(true)
            setTurnstileToken('')
          },
          'expired-callback': () => {
            setTurnstileError(true)
            setTurnstileToken('')
          },
        })
      }
    }
  }, [mode])

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

  const clearErrors = () => {
    setErrors({})
    setTurnstileError(false)
  }

  const validateLogin = () => {
    const errs: Record<string, string> = {}
    if (!identifier.trim()) errs.identifier = 'Enter your username, CMX ID, or email.'
    if (!identifier.includes('@') && identifier.length > 15) errs.identifier = 'Username cannot exceed 15 characters.'
    if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(identifier) && identifier.length > 254) errs.identifier = 'Email address is too long.'
    if (!password) errs.password = 'Enter your password.'
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const validateRegister = () => {
    const errs: Record<string, string> = {}
    if (!identifier.trim()) errs.identifier = 'Enter a username.'
    if (/[\s]/.test(identifier)) errs.identifier = 'Username cannot contain spaces.'
    if (!/^[a-zA-Z0-9_-]+$/.test(identifier)) errs.identifier = 'Username can only contain letters, numbers, underscore, hyphen.'
    if (identifier.length < 3 || identifier.length > 20) errs.identifier = 'Username must be 3-20 characters.'
    if (!email.trim()) errs.email = 'Enter your email address.'
    else if (!validateEmail(email)) errs.email = 'Enter a valid email address.'
    if (!password) errs.password = 'Enter a password.'
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.'
    if (!countryCode || countryCode.length !== 2) errs.countryCode = 'Select a country.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const validateForgot = () => {
    const errs: Record<string, string> = {}
    if (!email.trim()) errs.email = 'Enter your registered email address.'
    else if (!validateEmail(email)) errs.email = 'Enter a valid email address.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const validateConfirm = () => {
    const errs: Record<string, string> = {}
    if (!identifier.trim()) errs.identifier = 'Enter your username, CMX ID, or email.'
    if (!password) errs.password = 'Enter your new password.'
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearErrors()
    setSubmitting(true)
    setMessage('')

    let valid = false
    if (mode === 'login') valid = validateLogin()
    else if (mode === 'register') valid = validateRegister()
    else if (mode === 'forgot') valid = validateForgot()
    else if (mode === 'confirm') valid = validateConfirm()

    // Check Turnstile for modes that require it
    if ((mode === 'login' || mode === 'register' || mode === 'forgot') && !turnstileToken) {
      setTurnstileError(true)
      setErrors({ turnstile: 'Please complete the security verification' })
      valid = false
    }

    if (!valid) {
      setSubmitting(false)
      return
    }

    try {
      let endpoint = ''
      let body: any = { turnstileToken }

      if (mode === 'login') {
        endpoint = `${API_BASE}/login`
        body = { ...body, identifier, password }
      } else if (mode === 'register') {
        endpoint = `${API_BASE}/register`
        body = { ...body, email, username: identifier, password, countryCode }
      } else if (mode === 'forgot') {
        endpoint = `${API_BASE}/password/reset/request`
        body = { ...body, email }
      } else if (mode === 'confirm') {
        const token = searchParams.get('token')
        if (!token) {
          setErrors({ submit: 'Invalid reset link' })
          setSubmitting(false)
          return
        }
        endpoint = `${API_BASE}/password/reset/confirm`
        body = { ...body, token, password }
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrors(mapApiErrors(data))
        setSubmitting(false)
        // Reset Turnstile on error
        if ((window as any).turnstile && turnstileRef.current) {
          (window as any).turnstile.reset()
        }
        setTurnstileToken('')
        return
      }

      // Success handling
      setSubmitting(false)

      if (mode === 'login') {
        navigate('/home')
      } else if (mode === 'register') {
        setMode('verify-pending')
      } else if (mode === 'forgot') {
        setMode('reset-sent')
      } else if (mode === 'confirm') {
        navigate('/sign-in', { state: { passwordReset: true } })
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' })
      setSubmitting(false)
    }
  }

  const handleForgot = () => {
    clearErrors()
    setTurnstileToken('')
    setMode('forgot')
  }

  const handleResendVerification = async () => {
    if (!turnstileToken) {
      setTurnstileError(true)
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/email/verification/resend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, turnstileToken }),
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Verification email sent')
      } else {
        setErrors(mapApiErrors(data))
      }
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  const IconComponent = mode === 'login' || mode === 'confirm' || mode === 'forgot' ? Mail : User

  const getModeTitle = () => {
    switch (mode) {
      case 'login': return 'UNIFIED ACCOUNT ACCESS'
      case 'register': return 'CREATE YOUR ACCOUNT'
      case 'forgot': return 'RESET PASSWORD'
      case 'confirm': return 'CONFIRM RESET'
      case 'verify-pending': return 'VERIFY YOUR EMAIL'
      case 'reset-sent': return 'CHECK YOUR INBOX'
      default: return 'CHECKMAÎTRÉX APP'
    }
  }

  const getModeSubtitle = () => {
    switch (mode) {
      case 'login': return 'Sign in with your username, CMX ID, or email.'
      case 'register': return 'Create your account to start playing.'
      case 'forgot': return 'Enter your email to receive a reset link.'
      case 'confirm': return 'Set your new password.'
      case 'verify-pending': return 'We\'ve sent a verification email to your inbox.'
      case 'reset-sent': return 'If an account matches the email provided, a password reset link has been sent.'
      default: return ''
    }
  }

  return (
    <div className="cxp-auth cxp-auth--unified">
      <a className="cxp-auth-back" href="/" data-motion="auth-back">
        <X size={15} aria-hidden="true" />
        Back to overview
      </a>

      <div className="cxp-auth-card cxp-glass" data-motion="auth-card">
        <div className="cxp-auth-brand cxp-auth-brand--center" data-motion="auth-brand">
          <img src={checkmaitrexLogo} alt="CheckmaîtréX App" />
          <h1>CheckmaîtréX App</h1>
          <small>{getModeTitle()}</small>
        </div>

        <p className="cxp-auth-subtitle" data-motion="auth-subtitle">
          {getModeSubtitle()}
        </p>

        {(mode === 'verify-pending' || mode === 'reset-sent') && (
          <div className="cxp-auth-success" data-motion="auth-success">
            <CheckCircle size={48} className="cxp-success-icon" aria-hidden="true" />
            <h2>{mode === 'verify-pending' ? 'Check Your Email' : 'Reset Link Sent'}</h2>
            <p>{mode === 'verify-pending'
              ? 'We\'ve sent a verification email to your inbox. Please click the link to activate your account.'
              : 'If an account matches the email provided, a password reset link has been sent.'}</p>
            {mode === 'verify-pending' && (
              <div className="cxp-auth-actions">
                <button
                  type="button"
                  className="cxp-btn cxp-btn--ghost cxp-btn--sm"
                  onClick={handleResendVerification}
                  disabled={submitting}
                >
                  {submitting ? 'Sending…' : 'Resend Verification Email'}
                </button>
                {message && <p className="cxp-auth-notice" role="status">{message}</p>}
              </div>
            )}
            <button
              type="button"
              className="cxp-link-btn"
              onClick={() => { setMode('login'); setIdentifier(''); setEmail(''); }}
              data-motion="auth-alt"
            >
              Back to Sign In
            </button>
          </div>
        )}

        {(mode !== 'verify-pending' && mode !== 'reset-sent') && (
          <form className="cxp-auth-form" onSubmit={handleSubmit} data-motion="auth-form" noValidate>
            <div className="cxp-di-field">
              <label htmlFor="cxp-identifier" className="cxp-sr-only">
                {mode === 'forgot' ? 'Email' : 'Username, CMX ID, or email'}
              </label>
              <div className={`cxp-di ${errors.identifier ? 'is-error' : ''}`} data-motion="auth-field">
                <IconComponent size={18} aria-hidden="true" className="cxp-di-icon" />
                <input
                  id="cxp-identifier"
                  type={mode === 'forgot' ? 'email' : 'text'}
                  inputMode={mode === 'forgot' ? 'email' : 'text'}
                  autoComplete={mode === 'forgot' ? 'email' : 'username'}
                  placeholder={mode === 'forgot' ? 'Email' : 'Username / CMX ID / Email'}
                  value={identifier}
                  onChange={e => { setIdentifier(e.target.value); clearErrors() }}
                  aria-label={mode === 'forgot' ? 'Email' : 'Username, CMX ID, or email'}
                  aria-invalid={!!errors.identifier}
                  aria-describedby={errors.identifier ? 'cxp-identifier-error' : undefined}
                  disabled={submitting}
                />
                {errors.identifier && (
                  <p id="cxp-identifier-error" className="cxp-field-error" role="alert">{errors.identifier}</p>
                )}
              </div>
            </div>

            {(mode === 'register') && (
              <div className="cxp-di-field">
                <label htmlFor="cxp-email" className="cxp-sr-only">Email</label>
                <div className={`cxp-di ${errors.email ? 'is-error' : ''}`} data-motion="auth-field">
                  <Mail size={18} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); clearErrors() }}
                    aria-label="Email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'cxp-email-error' : undefined}
                    disabled={submitting}
                  />
                  {errors.email && (
                    <p id="cxp-email-error" className="cxp-field-error" role="alert">{errors.email}</p>
                  )}
                </div>
              </div>
            )}

            {(mode === 'register') && (
              <div className="cxp-di-field">
                <label htmlFor="cxp-country" className="cxp-sr-only">Country</label>
                <div className={`cxp-di ${errors.countryCode ? 'is-error' : ''}`} data-motion="auth-field">
                  <select
                    id="cxp-country"
                    value={countryCode}
                    onChange={e => { setCountryCode(e.target.value); clearErrors() }}
                    disabled={submitting}
                    aria-label="Country"
                    aria-invalid={!!errors.countryCode}
                    aria-describedby={errors.countryCode ? 'cxp-country-error' : undefined}
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="DE">Germany</option>
                    <option value="FR">France</option>
                    <option value="ES">Spain</option>
                    <option value="IT">Italy</option>
                    <option value="NL">Netherlands</option>
                    <option value="PL">Poland</option>
                    <option value="BR">Brazil</option>
                    <option value="IN">India</option>
                    <option value="CN">China</option>
                    <option value="JP">Japan</option>
                    <option value="KR">South Korea</option>
                    <option value="AU">Australia</option>
                    <option value="OTHER">Other</option>
                  </select>
                  {errors.countryCode && (
                    <p id="cxp-country-error" className="cxp-field-error" role="alert">{errors.countryCode}</p>
                  )}
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'confirm') && (
              <div className="cxp-di-field">
                <label htmlFor="cxp-password" className="cxp-sr-only">Password</label>
                <div className={`cxp-di ${errors.password ? 'is-error' : ''} ${mode === 'register' || mode === 'confirm' ? 'cxp-di--password' : ''}`} data-motion="auth-field">
                  <Lock size={18} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder="Password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); clearErrors() }}
                    aria-label="Password"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'cxp-password-error' : undefined}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="cxp-di-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {errors.password && (
                    <p id="cxp-password-error" className="cxp-field-error" role="alert">{errors.password}</p>
                  )}
                </div>
              </div>
            )}

            {(mode === 'register' || mode === 'confirm') && (
              <div className="cxp-di-field">
                <label htmlFor="cxp-confirm" className="cxp-sr-only">Confirm password</label>
                <div className={`cxp-di cxp-di--password ${errors.confirmPassword ? 'is-error' : ''}`} data-motion="auth-field">
                  <Lock size={18} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={e => { setConfirmPassword(e.target.value); clearErrors() }}
                    aria-label="Confirm password"
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={errors.confirmPassword ? 'cxp-confirm-error' : undefined}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="cxp-di-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {errors.confirmPassword && (
                    <p id="cxp-confirm-error" className="cxp-field-error" role="alert">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>
            )}

            <div className="cxp-auth-row">
              {mode === 'login' && (
                <button type="button" className="cxp-link-btn" onClick={handleForgot} data-motion="auth-forgot">
                  Forgot your Password?
                </button>
              )}
            </div>

            <div className="cxp-turnstile-slot" data-motion="auth-turnstile" ref={turnstileRef}>
              {(turnstileError || turnstileToken) && (
                <div className="cxp-turnstile-status" aria-hidden="true">
                  {turnstileError ? (
                    <>
                      <AlertCircle size={20} />
                      <span>Verification failed. Please try again.</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      <span>Verified</span>
                    </>
                  )}
                </div>
              )}
              {!turnstileToken && !turnstileError && (
                <div className="cxp-turnstile-placeholder" aria-hidden="true">
                  <AlertCircle size={20} />
                  <span>Cloudflare Turnstile</span>
                </div>
              )}
              <p className="cxp-turnstile-note">Complete the security verification to continue.</p>
              {errors.turnstile && (
                <p className="cxp-field-error" role="alert">{errors.turnstile}</p>
              )}
            </div>

            <button
              type="submit"
              className="cxp-btn cxp-btn--gold cxp-auth-submit"
              disabled={submitting}
              data-motion="auth-submit"
            >
              {submitting ? (
                <>
                  <span className="cxp-btn-spinner" aria-hidden="true" />
                  {mode === 'login' ? 'Signing in…' : mode === 'register' ? 'Creating account…' : mode === 'forgot' ? 'Sending…' : 'Confirming…'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Continue' : mode === 'register' ? 'Register' : mode === 'forgot' ? 'Send Reset Link' : 'Confirm Reset'}
                  <ArrowRight size={15} aria-hidden="true" />
                </>
              )}
            </button>

            {message && (
              <p className="cxp-auth-notice cxp-auth-notice--inline" data-motion="auth-notice" role="status">{message}</p>
            )}

            <div className="cxp-alternative" data-motion="auth-alternative">
              <span className="cxp-alt-label">ALTERNATIVE LOGIN</span>
              <div className="cxp-alt-buttons">
                <button type="button" className="cxp-alt-btn cxp-google-btn" disabled data-motion="auth-google">
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                </button>
              </div>
              <p className="cxp-inline-note" role="status">Google authentication will be connected in a future phase.</p>
            </div>

            <div className="cxp-auth-footer">
              {mode === 'login' && (
                <>
                  <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('register'); setTurnstileToken(''); setEmail(''); }} data-motion="auth-alt">
                    Create an account
                  </button>
                </>
              )}
              {mode === 'register' && (
                <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); setTurnstileToken(''); setEmail(''); }} data-motion="auth-alt">
                  Back to Sign In
                </button>
              )}
              {mode === 'forgot' && (
                <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); setTurnstileToken(''); setEmail(''); }} data-motion="auth-alt">
                  Back to Sign In
                </button>
              )}
              {mode === 'confirm' && (
                <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); setTurnstileToken(''); setEmail(''); }} data-motion="auth-alt">
                  Back to Sign In
                </button>
              )}
            </div>
          </form>
        )}

        <p className="cxp-auth-footnote" data-motion="auth-footnote">
          Your credentials are secured with Cloudflare Turnstile and encrypted sessions.
        </p>
      </div>
    </div>
  )
}

function mapApiErrors(data: any): Record<string, string> {
  const errors: Record<string, string> = {}
  if (data.errorCode === 'TURNSTILE_FAILED') {
    errors.turnstile = data.error || 'Security verification failed'
  } else if (data.errorCode === 'INVALID_CREDENTIALS') {
    errors.identifier = data.error || 'Invalid credentials'
  } else if (data.errorCode === 'DUPLICATE_EMAIL') {
    errors.email = 'An account with this email already exists'
  } else if (data.errorCode === 'DUPLICATE_USERNAME') {
    errors.identifier = 'This username is already taken'
  } else if (data.errorCode === 'WEAK_PASSWORD') {
    errors.password = 'Password must be at least 8 characters'
  } else if (data.errorCode === 'INVALID_USERNAME') {
    errors.identifier = 'Username must be 3-20 characters, alphanumeric, underscore, or hyphen'
  } else if (data.errorCode === 'INVALID_VERIFICATION_CODE') {
    errors.submit = 'Invalid or expired verification link'
  } else if (data.errorCode === 'INVALID_RESET_CODE') {
    errors.submit = 'Invalid or expired reset link'
  } else if (data.errorCode === 'EMAIL_NOT_VERIFIED') {
    errors.submit = 'Please verify your email before signing in'
  } else if (data.errorCode === 'ACCOUNT_SUSPENDED') {
    errors.submit = 'This account has been suspended'
  } else if (data.errorCode === 'ACCOUNT_RESTRICTED') {
    errors.submit = 'This account has been restricted'
  } else if (data.error) {
    errors.submit = data.error
  } else {
    errors.submit = 'An error occurred. Please try again.'
  }
  return errors
}

export default PublicAuthPage