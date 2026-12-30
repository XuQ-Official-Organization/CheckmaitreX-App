import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, X, Check, AlertCircle } from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/PublicAuthPage.css'

type AuthMode = 'login' | 'register' | 'forgot' | 'confirm'

function PublicAuthPage() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

  const clearErrors = () => setErrors({})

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
    if (!identifier.trim()) errs.identifier = 'Enter a username, CMX ID, or email.'
    if (/[\s]/.test(identifier)) errs.identifier = 'Identifier cannot contain spaces.'
    if (!validateEmail(identifier) && identifier.length > 15) errs.identifier = 'Username cannot exceed 15 characters.'
    if (validateEmail(identifier) && identifier.length > 254) errs.identifier = 'Email address is too long.'
    if (!password) errs.password = 'Enter a password.'
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.'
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

    if (!valid) {
      setSubmitting(false)
      return
    }

    // Simulate submission
    await new Promise(r => setTimeout(r, 1500))
    setSubmitting(false)

    if (mode === 'login') {
      setMessage('Authentication is not connected in this frontend preview. No credentials were sent or stored.')
    } else if (mode === 'register') {
      navigate('/register', { state: { registered: true } })
    } else if (mode === 'forgot') {
      setMode('confirm')
      setMessage('If an account matches the email address provided, password reset instructions will be sent.')
    } else if (mode === 'confirm') {
      navigate('/sign-in', { state: { passwordReset: true } })
    }
  }

  const handleForgot = () => {
    clearErrors()
    setMode('forgot')
  }

  const handleBackToLogin = () => {
    clearErrors()
    setMode('login')
  }

  const IconComponent = mode === 'login' || mode === 'confirm' ? Mail : User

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
          <small>{mode === 'login' ? 'UNIFIED ACCOUNT ACCESS' : mode === 'register' ? 'CREATE YOUR ACCOUNT' : mode === 'forgot' ? 'RESET PASSWORD' : 'CONFIRM RESET'}</small>
        </div>

        <p className="cxp-auth-subtitle" data-motion="auth-subtitle">
          One interface for account access. Sign in and account creation are handled by the backend in the next phase.
        </p>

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

          <div className="cxp-turnstile-slot" data-motion="auth-turnstile">
            <div className="cxp-turnstile-placeholder" aria-hidden="true">
              <AlertCircle size={20} />
              <span>Cloudflare Turnstile</span>
            </div>
            <p className="cxp-turnstile-note">Cloudflare Turnstile will render here once backend configuration is available.</p>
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

          {(mode === 'login' || mode === 'forgot') && message && (
            <p className="cxp-auth-notice cxp-auth-notice--inline" data-motion="auth-notice" role="status">{message}</p>
          )}

          {(mode === 'confirm' || mode === 'register') && (
            <p className="cxp-preview-note cxp-auth-notice--inline" data-motion="auth-note">
              Frontend preview. No authentication provider, account service, or session backend exists in this build. No credentials are requested beyond the interface fields, and nothing is stored.
            </p>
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
            <p className="cxp-inline-note" role="status">Google authentication will be connected in the next backend phase.</p>
          </div>

          <div className="cxp-auth-footer">
            {mode === 'login' && (
              <>
                <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('register'); }} data-motion="auth-alt">
                  Create an account
                </button>
                <p className="cxp-preview-note" data-motion="auth-preview-note">
                  Frontend preview. No authentication provider, account service, or session backend exists in this build. No credentials are requested beyond the interface fields, and nothing is stored.
                </p>
              </>
            )}
            {mode === 'register' && (
              <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); }} data-motion="auth-alt">
                Back to Sign In
              </button>
            )}
            {mode === 'forgot' && (
              <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); }} data-motion="auth-alt">
                Back to Sign In
              </button>
            )}
            {mode === 'confirm' && (
              <button type="button" className="cxp-link-btn" onClick={() => { clearErrors(); setMode('login'); }} data-motion="auth-alt">
                Back to Sign In
              </button>
            )}
          </div>
        </form>

        <p className="cxp-auth-footnote" data-motion="auth-footnote">
          Frontend preview. No authentication provider, account service, or session backend exists in this build. No credentials are requested beyond the interface fields, and nothing is stored.
        </p>
      </div>
    </div>
  )
}

export default PublicAuthPage
