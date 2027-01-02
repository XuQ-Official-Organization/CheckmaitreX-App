import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, EyeOff, Globe, Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import checkmaitrexLogo from '../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../public-entry.css'
import './auth.css'
// @ts-ignore - initBotId is exported in JS but not in TypeScript types
import { initBotId } from 'botid/client/core'

type AuthView = 'login' | 'register' | 'forgot' | 'confirmation' | 'verify-otp'

interface PublicAuthPageProps {
  mode?: 'sign-in' | 'register'
}

const RESEND_COOLDOWN_SECONDS = 30
// API base: production auth-api deployment. Override with VITE_AUTH_API_URL for local/dev.
const API_BASE = import.meta.env.VITE_AUTH_API_URL || 'https://checkmaitrex-auth-api.vercel.app/api/v1/auth'
const REMEMBER_KEY = 'cmx_remembered_identifier'

const COUNTRIES = [
  ['AF', 'Afghanistan'],
  ['AX', 'Åland Islands'],
  ['AL', 'Albania'],
  ['DZ', 'Algeria'],
  ['AS', 'American Samoa'],
  ['AD', 'Andorra'],
  ['AO', 'Angola'],
  ['AI', 'Anguilla'],
  ['AQ', 'Antarctica'],
  ['AG', 'Antigua and Barbuda'],
  ['AR', 'Argentina'],
  ['AM', 'Armenia'],
  ['AW', 'Aruba'],
  ['AU', 'Australia'],
  ['AT', 'Austria'],
  ['AZ', 'Azerbaijan'],
  ['BS', 'Bahamas'],
  ['BH', 'Bahrain'],
  ['BD', 'Bangladesh'],
  ['BB', 'Barbados'],
  ['BY', 'Belarus'],
  ['BE', 'Belgium'],
  ['BZ', 'Belize'],
  ['BJ', 'Benin'],
  ['BM', 'Bermuda'],
  ['BT', 'Bhutan'],
  ['BO', 'Bolivia, Plurinational State of'],
  ['BQ', 'Bonaire, Sint Eustatius and Saba'],
  ['BA', 'Bosnia and Herzegovina'],
  ['BW', 'Botswana'],
  ['BV', 'Bouvet Island'],
  ['BR', 'Brazil'],
  ['IO', 'British Indian Ocean Territory'],
  ['BN', 'Brunei Darussalam'],
  ['BG', 'Bulgaria'],
  ['BF', 'Burkina Faso'],
  ['BI', 'Burundi'],
  ['CV', 'Cabo Verde'],
  ['KH', 'Cambodia'],
  ['CM', 'Cameroon'],
  ['CA', 'Canada'],
  ['KY', 'Cayman Islands'],
  ['CF', 'Central African Republic'],
  ['TD', 'Chad'],
  ['CL', 'Chile'],
  ['CN', 'China'],
  ['CX', 'Christmas Island'],
  ['CC', 'Cocos (Keeling) Islands'],
  ['CO', 'Colombia'],
  ['KM', 'Comoros'],
  ['CG', 'Congo'],
  ['CD', 'Congo, Democratic Republic of the'],
  ['CK', 'Cook Islands'],
  ['CR', 'Costa Rica'],
  ['CI', 'Côte d\'Ivoire'],
  ['HR', 'Croatia'],
  ['CU', 'Cuba'],
  ['CW', 'Curaçao'],
  ['CY', 'Cyprus'],
  ['CZ', 'Czechia'],
  ['DK', 'Denmark'],
  ['DJ', 'Djibouti'],
  ['DM', 'Dominica'],
  ['DO', 'Dominican Republic'],
  ['EC', 'Ecuador'],
  ['EG', 'Egypt'],
  ['SV', 'El Salvador'],
  ['GQ', 'Equatorial Guinea'],
  ['ER', 'Eritrea'],
  ['EE', 'Estonia'],
  ['SZ', 'Eswatini'],
  ['ET', 'Ethiopia'],
  ['FK', 'Falkland Islands (Malvinas)'],
  ['FO', 'Faroe Islands'],
  ['FJ', 'Fiji'],
  ['FI', 'Finland'],
  ['FR', 'France'],
  ['GF', 'French Guiana'],
  ['PF', 'French Polynesia'],
  ['TF', 'French Southern Territories'],
  ['GA', 'Gabon'],
  ['GM', 'Gambia'],
  ['GE', 'Georgia'],
  ['DE', 'Germany'],
  ['GH', 'Ghana'],
  ['GI', 'Gibraltar'],
  ['GR', 'Greece'],
  ['GL', 'Greenland'],
  ['GD', 'Grenada'],
  ['GP', 'Guadeloupe'],
  ['GU', 'Guam'],
  ['GT', 'Guatemala'],
  ['GG', 'Guernsey'],
  ['GN', 'Guinea'],
  ['GW', 'Guinea-Bissau'],
  ['GY', 'Guyana'],
  ['HT', 'Haiti'],
  ['HM', 'Heard Island and McDonald Islands'],
  ['VA', 'Holy See'],
  ['HN', 'Honduras'],
  ['HK', 'Hong Kong'],
  ['HU', 'Hungary'],
  ['IS', 'Iceland'],
  ['IN', 'India'],
  ['ID', 'Indonesia'],
  ['IR', 'Iran, Islamic Republic of'],
  ['IQ', 'Iraq'],
  ['IE', 'Ireland'],
  ['IM', 'Isle of Man'],
  ['IL', 'Israel'],
  ['IT', 'Italy'],
  ['JM', 'Jamaica'],
  ['JP', 'Japan'],
  ['JE', 'Jersey'],
  ['JO', 'Jordan'],
  ['KZ', 'Kazakhstan'],
  ['KE', 'Kenya'],
  ['KI', 'Kiribati'],
  ['KP', 'Korea, Democratic People\'s Republic of'],
  ['KR', 'Korea, Republic of'],
  ['KW', 'Kuwait'],
  ['KG', 'Kyrgyzstan'],
  ['LA', 'Lao People\'s Democratic Republic'],
  ['LV', 'Latvia'],
  ['LB', 'Lebanon'],
  ['LS', 'Lesotho'],
  ['LR', 'Liberia'],
  ['LY', 'Libya'],
  ['LI', 'Liechtenstein'],
  ['LT', 'Lithuania'],
  ['LU', 'Luxembourg'],
  ['MO', 'Macao'],
  ['MG', 'Madagascar'],
  ['MW', 'Malawi'],
  ['MY', 'Malaysia'],
  ['MV', 'Maldives'],
  ['ML', 'Mali'],
  ['MT', 'Malta'],
  ['MH', 'Marshall Islands'],
  ['MQ', 'Martinique'],
  ['MR', 'Mauritania'],
  ['MU', 'Mauritius'],
  ['YT', 'Mayotte'],
  ['MX', 'Mexico'],
  ['FM', 'Micronesia, Federated States of'],
  ['MD', 'Moldova, Republic of'],
  ['MC', 'Monaco'],
  ['MN', 'Mongolia'],
  ['ME', 'Montenegro'],
  ['MS', 'Montserrat'],
  ['MA', 'Morocco'],
  ['MZ', 'Mozambique'],
  ['MM', 'Myanmar'],
  ['NA', 'Namibia'],
  ['NR', 'Nauru'],
  ['NP', 'Nepal'],
  ['NL', 'Netherlands'],
  ['NC', 'New Caledonia'],
  ['NZ', 'New Zealand'],
  ['NI', 'Nicaragua'],
  ['NE', 'Niger'],
  ['NG', 'Nigeria'],
  ['NU', 'Niue'],
  ['NF', 'Norfolk Island'],
  ['MK', 'North Macedonia'],
  ['MP', 'Northern Mariana Islands'],
  ['NO', 'Norway'],
  ['OM', 'Oman'],
  ['PK', 'Pakistan'],
  ['PW', 'Palau'],
  ['PS', 'Palestine, State of'],
  ['PA', 'Panama'],
  ['PG', 'Papua New Guinea'],
  ['PY', 'Paraguay'],
  ['PE', 'Peru'],
  ['PH', 'Philippines'],
  ['PN', 'Pitcairn'],
  ['PL', 'Poland'],
  ['PT', 'Portugal'],
  ['PR', 'Puerto Rico'],
  ['QA', 'Qatar'],
  ['RE', 'Réunion'],
  ['RO', 'Romania'],
  ['RU', 'Russian Federation'],
  ['RW', 'Rwanda'],
  ['BL', 'Saint Barthélemy'],
  ['SH', 'Saint Helena, Ascension and Tristan da Cunha'],
  ['KN', 'Saint Kitts and Nevis'],
  ['LC', 'Saint Lucia'],
  ['MF', 'Saint Martin (French part)'],
  ['PM', 'Saint Pierre and Miquelon'],
  ['VC', 'Saint Vincent and the Grenadines'],
  ['WS', 'Samoa'],
  ['SM', 'San Marino'],
  ['ST', 'Sao Tome and Principe'],
  ['SA', 'Saudi Arabia'],
  ['SN', 'Senegal'],
  ['RS', 'Serbia'],
  ['SC', 'Seychelles'],
  ['SL', 'Sierra Leone'],
  ['SG', 'Singapore'],
  ['SX', 'Sint Maarten (Dutch part)'],
  ['SK', 'Slovakia'],
  ['SI', 'Slovenia'],
  ['SB', 'Solomon Islands'],
  ['SO', 'Somalia'],
  ['ZA', 'South Africa'],
  ['GS', 'South Georgia and the South Sandwich Islands'],
  ['SS', 'South Sudan'],
  ['ES', 'Spain'],
  ['LK', 'Sri Lanka'],
  ['SD', 'Sudan'],
  ['SR', 'Suriname'],
  ['SJ', 'Svalbard and Jan Mayen'],
  ['SE', 'Sweden'],
  ['CH', 'Switzerland'],
  ['SY', 'Syrian Arab Republic'],
  ['TW', 'Taiwan, Province of China'],
  ['TJ', 'Tajikistan'],
  ['TZ', 'Tanzania, United Republic of'],
  ['TH', 'Thailand'],
  ['TL', 'Timor-Leste'],
  ['TG', 'Togo'],
  ['TK', 'Tokelau'],
  ['TO', 'Tonga'],
  ['TT', 'Trinidad and Tobago'],
  ['TN', 'Tunisia'],
  ['TR', 'Türkiye'],
  ['TM', 'Turkmenistan'],
  ['TC', 'Turks and Caicos Islands'],
  ['TV', 'Tuvalu'],
  ['UG', 'Uganda'],
  ['UA', 'Ukraine'],
  ['AE', 'United Arab Emirates'],
  ['GB', 'United Kingdom of Great Britain and Northern Ireland'],
  ['UM', 'United States Minor Outlying Islands'],
  ['US', 'United States of America'],
  ['UY', 'Uruguay'],
  ['UZ', 'Uzbekistan'],
  ['VU', 'Vanuatu'],
  ['VE', 'Venezuela, Bolivarian Republic of'],
  ['VN', 'Viet Nam'],
  ['VG', 'Virgin Islands (British)'],
  ['VI', 'Virgin Islands (U.S.)'],
  ['WF', 'Wallis and Futuna'],
  ['EH', 'Western Sahara'],
  ['YE', 'Yemen'],
  ['ZM', 'Zambia'],
  ['ZW', 'Zimbabwe'],
] as const

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function computeDeviceFingerprint(): Promise<string> {
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.textBaseline = 'top'
      ctx.font = '14px Arial'
      ctx.fillStyle = '#f60'
      ctx.fillRect(125, 1, 62, 20)
      ctx.fillStyle = '#069'
      ctx.fillText('CheckmaîtréX', 2, 15)
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)'
      ctx.fillText('CheckmaîtréX', 4, 17)
    }
    const canvasData = canvas.toDataURL()

    const gl = document.createElement('canvas').getContext('webgl')
    let webgl = ''
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
      if (debugInfo) {
        webgl = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) + '|' + gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      }
    }

    const parts = [
      navigator.userAgent,
      navigator.language,
      String(screen.width) + 'x' + String(screen.height) + 'x' + String(screen.colorDepth),
      String(new Date().getTimezoneOffset()),
      String(navigator.hardwareConcurrency || ''),
      String((navigator as any).deviceMemory || ''),
      String(navigator.maxTouchPoints || 0),
      canvasData,
      webgl,
      Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    ]
    const raw = parts.join('||')
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return 'unknown-' + Math.random().toString(36).slice(2)
  }
}


const AUTH_NEXT_KEY = 'checkmaitrex.auth.next'

/** Return a stored post-login destination (validated internal path) or null. */
function consumeNextDestination(): string | null {
  try {
    const next = sessionStorage.getItem(AUTH_NEXT_KEY)
    if (!next) return null
    sessionStorage.removeItem(AUTH_NEXT_KEY)
    // Only allow internal, relative paths to avoid open-redirect.
    if (next.startsWith('/') && !next.startsWith('//') && !next.includes('http')) return next
  } catch {
    /* ignore */
  }
  return null
}

export default function PublicAuthPage({ mode: _mode }: PublicAuthPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [view, setView] = useState<AuthView>(() =>
    location.pathname.includes('register') ? 'register' : 'login',
  )
  const [identifier, setIdentifier] = useState('')
  const [username, setUsername] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [countryCode, setCountryCode] = useState<string>('')
  const [countryOpen, setCountryOpen] = useState(false)
  const countryRef = useRef<HTMLDivElement>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<{
    identifier?: string
    username?: string
    firstName?: string
    lastName?: string
    password?: string
    confirmPassword?: string
    email?: string
    countryCode?: string
    submit?: string
  }>({})
  const [socialNotice, setSocialNotice] = useState<string | null>(null)
  const [verificationEmail, setVerificationEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [verifying, setVerifying] = useState(false)

  // Handle verification link from email (auto-verify on mount)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const token = params.get('verify')
    const email = params.get('email')
    
    if (token && email) {
      setVerifying(true)
      setVerificationEmail(email)
      setView('verify-otp')
      
      // Auto-verify using the token from the link
      const verifyWithToken = async () => {
        try {
          const { res, data } = await postJson('/email/verification/otp', {
            email: email,
            code: token,
          })
          if (res.ok && data.success) {
            // Auto-login successful
            navigate(consumeNextDestination() ?? '/home')
            return
          }
          // If auto-verify fails, show error and let user try manually
          setErrors({ submit: 'Verification link expired or invalid. Please request a new one.' })
        } catch {
          setErrors({ submit: 'Network error. Please try again.' })
        } finally {
          setVerifying(false)
        }
      }
      verifyWithToken()
    }
  }, [location.search, navigate])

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

  // Initialize Vercel BotID client
  useEffect(() => {
    initBotId({
      protect: [
        { path: '/api/v1/auth/register', method: 'POST' },
        { path: '/api/v1/auth/login', method: 'POST' },
        { path: '/api/v1/auth/email/verification/resend', method: 'POST' },
        { path: '/api/v1/auth/password/reset/request', method: 'POST' },
      ],
    })
  }, [])

  function switchView(next: AuthView) {
    setView(next)
    setErrors({})
    setSocialNotice(null)
    setCountryOpen(false)
  }

  function validateLogin(): boolean {
    const next: typeof errors = {}
    if (!identifier.trim()) {
      next.identifier = 'Enter your username, CMX ID, or email.'
    } else if (identifier.includes('@') && !isValidEmail(identifier.trim())) {
      next.identifier = 'Enter a valid email address.'
    }
    if (!password) {
      next.password = 'Enter your password.'
    } else if (password.length > 60) {
      next.password = 'Password must be 60 characters or fewer.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function validateRegister(): boolean {
    const next: typeof errors = {}
    if (!username.trim()) {
      next.username = 'Enter a username.'
    } else if (!/^[a-z0-9]{4,15}$/.test(username.trim())) {
      next.username = 'Username: 4-15 characters, lowercase letters and numbers only, no spaces.'
    }
    if (!firstName.trim()) {
      next.firstName = 'Enter your first name.'
    } else if (!/^[a-zA-Z0-9]{4,15}$/.test(firstName.trim())) {
      next.firstName = 'First name: 4-15 characters, letters and numbers only, no spaces.'
    }
    if (!lastName.trim()) {
      next.lastName = 'Enter your last name.'
    } else if (!/^[a-zA-Z0-9]{4,15}$/.test(lastName.trim())) {
      next.lastName = 'Last name: 4-15 characters, letters and numbers only, no spaces.'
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
    } else if (password.length > 60) {
      next.password = 'Password must be 60 characters or fewer.'
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }
    if (!countryCode) {
      next.countryCode = 'Select your country.'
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
    } else if (data?.errorCode === 'ACCOUNT_NOT_FOUND') {
      setErrors({ submit: 'No account found. Please sign up.' })
    } else if (data?.errorCode === 'INVALID_CREDENTIALS') {
      setErrors({ submit: 'Invalid email or password.' })
    } else if (data?.errorCode === 'EMAIL_NOT_VERIFIED' || data?.errorCode === 'ACCOUNT_PENDING') {
      setErrors({ submit: 'Please verify your email/OTP before signing in.' })
      if (identifier.includes('@')) {
        setVerificationEmail(identifier.trim())
        setView('verify-otp')
      }
    } else if (data?.errorCode === 'ACCOUNT_SUSPENDED') {
      setErrors({ submit: 'This account has been suspended.' })
    } else if (data?.errorCode === 'ACCOUNT_RESTRICTED') {
      setErrors({ submit: 'This account has been restricted.' })
    } else {
      setErrors({ submit: data?.error || fallback })
    }
  }

  async function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})
    if (!validateLogin()) return
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/login', {
        identifier: identifier.trim(),
        password,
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
      navigate(consumeNextDestination() ?? '/home')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
      setSubmitting(false)
    }
  }

  async function handleRegisterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})
    if (!validateRegister()) return
    setSubmitting(true)
    try {
      const fingerprint = await computeDeviceFingerprint()
      const { res, data } = await postJson('/register', {
        email: email.trim(),
        username: username.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password,
        countryCode,
        deviceFingerprint: fingerprint,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Registration failed. Please try again.')
        setSubmitting(false)
        return
      }
      navigate(consumeNextDestination() ?? '/home')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setConfirmPassword('')
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }


  async function handleResendOtp() {
    if (resendCooldown > 0 || submitting) return
    if (!verificationEmail) {
      setErrors({ submit: 'Enter your email address first.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/email/verification/resend', {
        email: verificationEmail,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Failed to resend verification link.')
        return
      }
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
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

  function fieldError(id: string, message?: string) {
    if (!message) return null
    return (
      <p id={id} className="cxp-field-error" role="alert">{message}</p>
    )
  }

  return (
    <div className="cxp-auth cxp-auth-unified">
      <Link to="/" className="cxp-auth-back">
        <ArrowLeft size={15} aria-hidden="true" /> Back to overview
      </Link>

      <div className="cxp-auth-card cxp-auth-unified-card">
        <div className="cxp-auth-brand cxp-auth-brand--center">
          <span className="cxp-auth-mark">
            <img src={checkmaitrexLogo} alt="" />
          </span>
          <span>
            CheckmaîtréX App
            <small>
              {view === 'login'
                ? 'UNIFIED ACCOUNT ACCESS'
                : view === 'register'
                  ? 'CREATE YOUR ACCOUNT'
                  : view === 'forgot'
                    ? 'PASSWORD RECOVERY'
                    : view === 'verify-otp'
                      ? 'VERIFY YOUR EMAIL'
                      : 'RESET REQUESTED'}
            </small>
          </span>
        </div>

        <div className="cxp-auth-panel" aria-live="polite">
          {view === 'login' && (
            <form className="cxp-auth-form" onSubmit={handleLoginSubmit} noValidate>
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Welcome Back</h1>
                <p className="cxp-auth-subtitle">Log in to continue your journey.</p>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-identifier">Username / CMX ID / Email</label>
                <div className={`cxp-di ${errors.identifier ? 'is-error' : ''}`}>
                  <User size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-identifier"
                    className="cxp-di-input"
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    placeholder="Username / CMX ID / Account Name"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    aria-label="Username / CMX ID / Account Name"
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

              <button type="submit" className="cxp-auth-submit" disabled={submitting}>
                <span>{submitting ? 'Logging in…' : 'Log In'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>

              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}

              <p className="cxp-auth-switch">
                Don’t have an account?{' '}
                <button type="button" className="cxp-switch-link" onClick={() => switchView('register')}>
                  Sign Up
                </button>
              </p>

              <div className="cxp-auth-bottomrow" style={{ justifyContent: 'center' }}>
                <button
                  type="submit"
                  className="cxp-auth-footbox"
                  aria-label="Log in with the details filled in"
                  title="Tap to log in"
                  style={{ borderRadius: '8px' }}
                >
                  <img
                    src={checkmaitrexLogo}
                    alt=""
                    className="cxp-auth-footlogo"
                    style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                  />
                </button>
              </div>
              {socialNotice && (
                <p className="cxp-inline-note" role="status">{socialNotice}</p>
              )}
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
                <label className="cxp-sr-only" htmlFor="cxp-reg-email">Email</label>
                <div className={`cxp-di ${errors.email ? 'is-error' : ''}`}>
                  <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-reg-email"
                    className="cxp-di-input"
                    type="email"
                    autoComplete="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-label="Email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'cxp-email-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-email-error', errors.email)}
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-first-name">First Name</label>
                <div className={`cxp-di ${errors.firstName ? 'is-error' : ''}`}>
                  <User size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-first-name"
                    className="cxp-di-input"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    aria-label="First Name"
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-last-name">Last Name</label>
                <div className={`cxp-di ${errors.lastName ? 'is-error' : ''}`}>
                  <User size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-last-name"
                    className="cxp-di-input"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    aria-label="Last Name"
                    disabled={submitting}
                  />
                </div>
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

              <div className="cxp-di-field cxp-country-field" ref={countryRef}>
                <span className="cxp-sr-only" id="cxp-country-label">Country</span>
                <button
                  type="button"
                  id="cxp-country"
                  className="cxp-di cxp-country-btn"
                  aria-haspopup="listbox"
                  aria-expanded={countryOpen}
                  aria-labelledby="cxp-country-label cxp-country-value"
                  onClick={() => setCountryOpen((open) => !open)}
                  disabled={submitting}
                >
                  <Globe size={20} aria-hidden="true" className="cxp-di-icon" />
                  <span id="cxp-country-value" className="cxp-country-value">
                    {COUNTRIES.find(([code]) => code === countryCode)?.[1] ?? 'Country'}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`cxp-country-chevron ${countryOpen ? 'is-open' : ''}`}
                  />
                </button>
                {countryOpen && (
                  <ul className="cxp-country-list" role="listbox" aria-labelledby="cxp-country-label">
                    {COUNTRIES.map(([code, label]) => (
                      <li key={code}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={code === countryCode}
                          className={`cxp-country-option ${code === countryCode ? 'is-selected' : ''}`}
                          onClick={() => {
                            setCountryCode(code)
                            setCountryOpen(false)
                          }}
                        >
                          <span>{label}</span>
                          {code === countryCode && <Check size={16} aria-hidden="true" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {fieldError('cxp-country-error', errors.countryCode)}
              </div>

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
            <div className="cxp-auth-form">
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Reset Password</h1>
                <p className="cxp-auth-subtitle">
                  Password reset is handled manually. Please send your request
                  (Username / CMX ID / Account Name) to either of the following
                  email addresses:
                </p>
              </div>

              <div className="cxp-inline-note" role="status">
                mycmx.id@gmail.com<br />
                checkmaitrex.app@gmail.com
              </div>

              <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                Back to Login
              </button>
            </div>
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

          {view === 'verify-otp' && (
            <div className="cxp-auth-form">
              {verifying ? (
                <div className="cxp-auth-head">
                  <div className="cxp-spinner" aria-label="Verifying..." />
                  <p className="cxp-auth-subtitle">Verifying your email...</p>
                </div>
              ) : (
                <>
                  <div className="cxp-auth-head">
                    <h1 className="cxp-auth-title">Verify Your Email</h1>
                    <p className="cxp-auth-subtitle">
                      We&apos;ve sent a verification link to <strong>{verificationEmail || 'your email'}</strong>.
                      <br />Click the link in the email to verify your account.
                      <br />The link expires in 24 hours.
                    </p>
                  </div>

                  <div className="cxp-di-field">
                    <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                    <div className="cxp-di cxp-di--readonly">
                      <input
                        type="email"
                        className="cxp-di-input"
                        value={verificationEmail || 'your email'}
                        readOnly
                        aria-label="Verification email"
                      />
                    </div>
                  </div>

                  {errors.submit && (
                    <p className="cxp-submit-error" role="alert">{errors.submit}</p>
                  )}

                  <div className="cxp-auth-actions">
                    <button
                      type="button"
                      className="cxp-auth-submit"
                      onClick={handleResendOtp}
                      disabled={submitting || resendCooldown > 0}
                    >
                      <span>
                        {resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : 'Resend Verification Link'}
                      </span>
                      <ArrowRight size={20} aria-hidden="true" />
                    </button>

                    <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                      Back to Login
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <p className="cxp-auth-footnote">
          <ShieldCheck size={14} aria-hidden="true" /> Secured with Vercel BotID
        </p>
      </div>
    </div>
  )
}
