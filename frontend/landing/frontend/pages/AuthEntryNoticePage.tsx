import { Link } from 'react-router-dom'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/LandingPage.css'

type Props = {
  mode: 'sign-in' | 'register'
}

/**
 * Honest frontend-only placeholder for the future authentication entry points.
 * No form is rendered and nothing is collected or sent anywhere: account
 * access is a post-approval backend phase (see
 * docs/backend-preparation/LANDING-PAGE-FRONTEND-REPORT.md).
 */
function AuthEntryNoticePage({ mode }: Props) {
  const isSignIn = mode === 'sign-in'

  return (
    <div className="landing">
      <main className="landing-auth-main">
        <section className="landing-auth-card" aria-labelledby="landing-auth-title">
          <img src={checkmaitrexLogo} alt="" className="landing-auth-logo" />
          <span className="landing-card-icon landing-auth-icon">
            <LockKeyhole size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h1 id="landing-auth-title" className="landing-auth-title">
            {isSignIn ? 'Sign-in' : 'Registration'} opens in the next phase
          </h1>
          <p className="landing-auth-copy">
            This preview is frontend-only, so there is no account, password or
            session to enter here — and nothing is collected. Sign-in and
            registration arrive with the backend integration that follows owner
            approval of this Landing Page.
          </p>
          <div className="landing-auth-actions">
            <Link to="/" className="landing-btn landing-btn-primary landing-btn-lg">
              Back to the Landing Page
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              to={isSignIn ? '/register' : '/sign-in'}
              className="landing-btn landing-btn-ghost landing-btn-lg"
            >
              {isSignIn ? 'Create an account' : 'Sign In'}
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default AuthEntryNoticePage
