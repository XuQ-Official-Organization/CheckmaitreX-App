import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, EyeOff, Globe, Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import checkmaitrexLogo from '../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../public-entry.css'
import './auth.css'

type AuthView = 'login' | 'register' | 'forgot' | 'confirmation' | 'verify-otp'

interface PublicAuthPageProps {
  mode?: 'sign-in' | 'register'
}

const RESEND_COOLDOWN_SECONDS = 30
const API_BASE = '/api/v1/cmx'
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''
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
  const [countryCode, setCountryCode] = useState<string>('')
  const [countryOpen, setCountryOpen] = useState(false)
  const countryRef = useRef<HTMLDivElement>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<{
    identifier?: string
    username?: string
    password?: string
    confirmPassword?: string
    email?: string
    countryCode?: string
    otp?: string
    submit?: string
  }>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [socialNotice, setSocialNotice] = useState<string | null>(null)
  const [otp, setOtp] = useState('')
  const [verificationEmail, setVerificationEmail] = useState('')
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

  const needsTurnstile = view === 'login' || view === 'register' || view === 'forgot'

  // Close the custom country picker on outside click
  useEffect(() => {
    if (!countryOpen) return
    function onPointerDown(event: MouseEvent) {
      if (countryRef.current && !countryRef.current.contains(event.target as Node)) {
        setCountryOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [countryOpen])

  const [turnstileScriptReady, setTurnstileScriptReady] = useState(false)
  const turnstileWidgetId = useRef<number | null>(null)
  const turnstileRendered = useRef(false)

  // Load Turnstile script with onload handler so we know exactly when it's ready
  useEffect(() => {
    const existing = document.querySelector('script[src*="turnstile"]')
    if (existing) {
      setTurnstileScriptReady(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    script.async = true
    script.defer = true
    script.onload = () => setTurnstileScriptReady(true)
    script.onerror = () => setTurnstileScriptReady(false)
    document.head.appendChild(script)
    return () => {
      // Do not remove the script on unmount; it may be shared
    }
  }, [])

  // Render Turnstile widget — render once per view, reset token on view change
  useEffect(() => {
    if (!needsTurnstile || !turnstileRef.current || !turnstileScriptReady) return

    // Clean up previous widget before rendering a new one (different view = different action)
    if (turnstileWidgetId.current !== null && (window as any).turnstile) {
      try {
        ;(window as any).turnstile.remove(turnstileWidgetId.current)
      } catch {
        /* noop */
      }
      turnstileWidgetId.current = null
    }
    turnstileRendered.current = false
    turnstileRef.current.innerHTML = ''

    const tryRender = () => {
      if (!(window as any).turnstile) {
        setTimeout(tryRender, 200)
        return
      }
      if (turnstileRendered.current) return
      const id = (window as any).turnstile.render(turnstileRef.current, {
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
      turnstileWidgetId.current = id
      turnstileRendered.current = true
    }

    tryRender()

    return () => {
      // Cleanup widget when component unmounts or view changes
      if (turnstileWidgetId.current !== null && (window as any).turnstile) {
        try {
          ;(window as any).turnstile.remove(turnstileWidgetId.current)
        } catch {
          /* noop */
        }
        turnstileWidgetId.current = null
      }
      turnstileRendered.current = false
    }
  }, [view, needsTurnstile, turnstileScriptReady])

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
    setCountryOpen(false)
    setTurnstileToken('')
    setTurnstileStatus('idle')
    setOtp('')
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
    } else if (!/^[a-z0-9_]{4,15}$/.test(username.trim())) {
      next.username = 'Username: 4-15 characters, lowercase letters, numbers, or underscore only.'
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
    } else if (data?.errorCode === 'ACCOUNT_NOT_FOUND') {
      setErrors({ submit: 'No account found. Please sign up.' })
    } else if (data?.errorCode === 'INVALID_CREDENTIALS') {
      setErrors({ submit: 'Invalid email or password.' })
    } else if (data?.errorCode === 'EMAIL_NOT_VERIFIED' || data?.errorCode === 'ACCOUNT_PENDING') {
      setErrors({ submit: 'Please verify your email/OTP before signing in.' })
      if (identifier.includes('@')) {
        setVerificationEmail(identifier.trim())
        setOtp('')
        setView('verify-otp')
      }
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
      setVerificationEmail(email.trim())
      setOtp('')
      setView('verify-otp')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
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

  async function handleOtpSubmit(event: React.FormEvent) {
    event.preventDefault()
    setErrors({})
    setSubmitMessage(null)
    if (!verificationEmail) {
      setErrors({ submit: 'Enter your email address first.' })
      return
    }
    if (!/^\d{6}$/.test(otp)) {
      setErrors({ otp: 'Enter the 6-digit code.' })
      return
    }
    setSubmitting(true)
    try {
      const { res, data } = await postJson('/email/verification/otp', {
        email: verificationEmail,
        code: otp,
      })
      if (!res.ok || !data.success) {
        applyApiError(data, 'Could not verify the code.')
        setSubmitting(false)
        return
      }

      setOtp('')
      const sessionRes = await fetch(`${API_BASE}/session`, { credentials: 'include' })
      const sessionData = await sessionRes.json().catch(() => ({}))
      if (sessionRes.ok && sessionData.success) {
        navigate('/home')
        return
      }

      // Sign-up may not have issued a usable session; fall back to login with
      // the credentials still in memory.
      setView('login')
      setIdentifier(verificationEmail)
      setEmail(verificationEmail)
      setErrors({ submit: 'Email verified. Please log in.' })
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
        applyApiError(data, 'Failed to resend verification code.')
        return
      }
      setSubmitMessage('New code sent.')
      setOtp('')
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
                  <Mail size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-identifier"
                    className="cxp-di-input"
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    placeholder="Username / CMX ID / Email"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    aria-label="Username / CMX ID / Email"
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

              <p className="cxp-auth-switch">
                Don’t have an account?{' '}
                <button type="button" className="cxp-switch-link" onClick={() => switchView('register')}>
                  Sign Up
                </button>
              </p>

              <div className="cxp-auth-bottomrow">
                <button
                  type="submit"
                  className="cxp-auth-footbox"
                  aria-label="Log in with the details filled in"
                  title="Tap to log in"
                >
                  <img
                    src={checkmaitrexLogo}
                    alt=""
                    className="cxp-auth-footlogo"
                  />
                </button>
                <button
                  type="button"
                  className="cxp-social-btn"
                  aria-label="Continue with Google"
                  onClick={() => setSocialNotice('Google sign-in is not available yet. Please use your email address.')}
                >
                  <GoogleLogo />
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

          {view === 'verify-otp' && (
            <form className="cxp-auth-form" onSubmit={handleOtpSubmit} noValidate>
              <div className="cxp-auth-head">
                <h1 className="cxp-auth-title">Verify Your Email</h1>
                <p className="cxp-auth-subtitle">
                  Enter the 6-digit code we sent to {verificationEmail || 'your email'}.
                  The code expires in 10 minutes.
                </p>
              </div>

              <div className="cxp-di-field">
                <label className="cxp-sr-only" htmlFor="cxp-otp">Verification code</label>
                <div className={`cxp-di ${errors.otp ? 'is-error' : ''}`}>
                  <ShieldCheck size={20} aria-hidden="true" className="cxp-di-icon" />
                  <input
                    id="cxp-otp"
                    className="cxp-di-input cxp-otp-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="123456"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    aria-label="6-digit verification code"
                    aria-invalid={Boolean(errors.otp)}
                    aria-describedby={errors.otp ? 'cxp-otp-error' : undefined}
                    disabled={submitting}
                  />
                </div>
                {fieldError('cxp-otp-error', errors.otp)}
              </div>

              {errors.submit && (
                <p className="cxp-submit-error" role="alert">{errors.submit}</p>
              )}
              {submitMessage && (
                <p className="cxp-inline-note" role="status">{submitMessage}</p>
              )}

              <button type="submit" className="cxp-auth-submit" disabled={submitting}>
                <span>{submitting ? 'Verifying…' : 'Verify & Continue'}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="cxp-btn-ghost"
                onClick={handleResendOtp}
                disabled={submitting || resendCooldown > 0}
              >
                <span>
                  {resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : 'Resend Code'}
                </span>
              </button>

              <button type="button" className="cxp-btn-ghost" onClick={backToLogin}>
                Back to Login
              </button>
            </form>
          )}
        </div>

        <p className="cxp-auth-footnote">
          <ShieldCheck size={14} aria-hidden="true" /> Secured with Cloudflare Turnstile
        </p>
      </div>
    </div>
  )
}
// trigger rebuild
console.log('build trigger:', Date.now());
