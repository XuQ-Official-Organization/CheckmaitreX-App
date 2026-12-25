import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, User, MapPin, Swords, Eye, Users, Lock } from 'lucide-react'

import '../styles/ProfileLayout.css'

type Visibility = 'public' | 'friends' | 'private'

const otherPlayer = {
  accountName: 'KnightMaster',
  username: '@knightmaster',
  country: 'Philippines',
  bio: 'Chess enthusiast and tactical player.',
  rating: 1720,
  games: 124,
  wins: 78,
  losses: 32,
  draws: 14,
  visibility: 'public' as Visibility,
}

export default function OtherPlayerProfilePage() {
  const navigate = useNavigate()
  const [visibility] = useState<Visibility>(otherPlayer.visibility)

  // Viewer relationship (prototype: assume viewer is NOT a friend unless added)
  const viewerIsFriend = false
  const canSeeDetails = visibility === 'public' || (visibility === 'friends' && viewerIsFriend)

  const isPrivate = visibility === 'private'
  const isFriendsOnly = visibility === 'friends' && !viewerIsFriend

  return (
    <main className="cx-profile-page">
      <header className="cx-profile-page-header">
        <button type="button" className="cx-profile-back" onClick={() => navigate(-1)} aria-label="Back">
          <ArrowLeft size={17} /> Back
        </button>
        <h1>Player Profile</h1>
        <span style={{ width: 92 }} />
      </header>

      <div className="cx-profile-cover">
        <div className="cx-profile-cover-placeholder" />
      </div>

      <div className="cx-profile-content">
        <section className="cx-profile-identity">
          <div className="cx-profile-identity-top">
            <div className="cx-profile-avatar-column">
              <div className="cx-profile-photo" data-border="Default Gold">
                <User size={54} />
              </div>
            </div>
            <div className="cx-profile-name-area">
              <span className="cx-profile-account-name">{otherPlayer.accountName}</span>
              <span className="cx-profile-username">{otherPlayer.username}</span>
              <div className="cx-profile-location-status">
                <span className="cx-profile-location"><MapPin size={12} /> {otherPlayer.country}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 8, fontSize: 10, color: 'var(--cx-muted)' }}>
                  {visibility === 'public' && <><Eye size={12} /> Public</>}
                  {visibility === 'friends' && <><Users size={12} /> Friends only</>}
                  {visibility === 'private' && <><Lock size={12} /> Private</>}
                </span>
              </div>
              {canSeeDetails && (
                <p style={{ color: 'var(--cx-muted)', fontSize: 12, marginTop: 8 }}>{otherPlayer.bio}</p>
              )}
            </div>
          </div>
        </section>

        {canSeeDetails && (
          <section className="cx-profile-section" aria-label="Player stats">
            <div className="cx-profile-section-heading">
              <h2>Chess Statistics</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
              {[
                { label: 'Rating', value: otherPlayer.rating },
                { label: 'Games', value: otherPlayer.games },
                { label: 'Wins', value: otherPlayer.wins },
                { label: 'Losses', value: otherPlayer.losses },
                { label: 'Draws', value: otherPlayer.draws },
              ].map((s) => (
                <div key={s.label} className="cx-profile-stat">
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {isPrivate && (
          <section className="cx-profile-section" aria-label="Private profile notice">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 32, textAlign: 'center', color: 'var(--cx-muted)' }}>
              <Lock size={32} />
              <p style={{ fontSize: 13 }}>This profile is private.</p>
              <p style={{ fontSize: 11 }}>Only basic information is shown.</p>
            </div>
          </section>
        )}

        {isFriendsOnly && (
          <section className="cx-profile-section" aria-label="Friends only notice">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 32, textAlign: 'center', color: 'var(--cx-muted)' }}>
              <Users size={32} />
              <p style={{ fontSize: 13 }}>This profile is visible to friends only.</p>
              <p style={{ fontSize: 11 }}>Add this player as a friend to see their details.</p>
            </div>
          </section>
        )}

        {canSeeDetails && (
          <section className="cx-profile-section" aria-label="Actions">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="cx-profile-primary-button" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Swords size={14} /> Challenge
              </button>
              <button type="button" className="cx-profile-primary-button" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--cx-surface-2)', color: 'var(--cx-text)' }}>
                <User size={14} /> Add Friend
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
