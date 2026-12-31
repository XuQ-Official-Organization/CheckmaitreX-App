import { useState } from 'react'
import {
  CalendarDays,
  Film,
  Newspaper,
  Radio,
} from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import type { PieceKind } from '../../visuals/ChessPiece.tsx'

interface WatchFeature {
  id: string
  tab: string
  category: string
  title: string
  blurb: string
  meta: string
  piece: PieceKind
  tone: 'gold' | 'ivory'
  icon: typeof Film
}

const watchFeatures: WatchFeature[] = [
  {
    id: 'film',
    tab: 'Film',
    category: 'FILM · 12:40',
    title: 'The Golden Age of Attack',
    blurb: 'A cinematic study of initiative, sacrifice, and the art of finishing a game with intent.',
    meta: 'CHECKMAÎTRÉX APP MEDIA · CONCEPT PREVIEW',
    piece: 'queen',
    tone: 'gold',
    icon: Film,
  },
  {
    id: 'event',
    tab: 'Event',
    category: 'EVENT · ARENA NIGHT',
    title: 'Arena Night · The Final Round',
    blurb: 'Rapid chess under the lights: top boards, decisive moments, and a crowd that stays to the last move.',
    meta: 'LIVE EVENT PREVIEW · SCHEDULE NOT CONNECTED',
    piece: 'king',
    tone: 'gold',
    icon: CalendarDays,
  },
  {
    id: 'story',
    tab: 'Story',
    category: 'STORY · 8 MIN READ',
    title: 'The Quiet Genius of Endgame Play',
    blurb: 'Why the smallest edge matters: king activity, passed pawns, and the patience to convert.',
    meta: 'CHESS CULTURE · EDITORIAL PREVIEW',
    piece: 'rook',
    tone: 'ivory',
    icon: Newspaper,
  },
]

const mediaCards = [
  { title: 'Opening Files', meta: 'Study series · preview', piece: 'bishop' as PieceKind, tone: 'ivory' as const },
  { title: 'Endgame Lab', meta: 'Technique series · preview', piece: 'rook' as const, tone: 'gold' as const },
  { title: 'Rising Talents', meta: 'Player stories · preview', piece: 'knight' as const, tone: 'gold' as const },
  { title: 'Chess Culture', meta: 'Documentary · preview', piece: 'pawns' as const, tone: 'ivory' as const },
]

const tickerItems = [
  'EVENTS',
  'HIGHLIGHTS',
  'VIDEOS',
  'STORIES',
  'OPENING LAB',
  'CHESS CULTURE',
]

export default function WatchSection() {
  const [featureId, setFeatureId] = useState(watchFeatures[0].id)
  const feature =
    watchFeatures.find((item) => item.id === featureId) ?? watchFeatures[0]
  const FeatureIcon = feature.icon

  return (
    <section className="cxp-section cxp-watch-section" id="watch" aria-labelledby="cxp-watch-title">
      <MotionScope experience="landing" scope="landing-watch" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--split">
          <div>
            <p className="cxp-overline" data-motion="watch-overline">
              WATCH
            </p>
            <h2 id="cxp-watch-title" className="cxp-section-title" data-motion="watch-title">
              Chess is better <em>in motion.</em>
            </h2>
          </div>
          <p className="cxp-section-lead" data-motion="watch-lead">
            A home for chess discovery: films, event coverage, sharp highlights,
            and stories that follow the game beyond the result.
          </p>
        </header>

        <div className="cxp-watch-grid">
          <article className="cxp-watch-featured cxp-glass" data-motion="watch-featured">
            <span className="cxp-watch-featured-glow" data-motion="watch-featured-glow" aria-hidden="true" />
            <span className="cxp-watch-scan" data-motion="watch-scan" aria-hidden="true" />

            <div className="cxp-watch-featured-art" aria-hidden="true">
              <span className="cxp-watch-featured-pattern" data-motion="watch-featured-pattern" />
              <span className="cxp-watch-ring cxp-watch-ring--a" data-motion="watch-ring" />
              <span className="cxp-watch-ring cxp-watch-ring--b" data-motion="watch-ring" />
              <div className="cxp-watch-featured-piece" key={feature.id}>
                <ChessPiece kind={feature.piece} tone={feature.tone} />
              </div>
              <span className="cxp-watch-featured-icon" data-motion="watch-featured-badge">
                <FeatureIcon size={16} aria-hidden="true" /> {feature.category}
              </span>
            </div>

            <div className="cxp-watch-featured-copy">
              <h3 data-motion="watch-featured-title">{feature.title}</h3>
              <p data-motion="watch-featured-blurb">{feature.blurb}</p>
              <span className="cxp-watch-featured-meta" data-motion="watch-featured-meta">
                {feature.meta}
              </span>
            </div>

            <div className="cxp-watch-tabs" role="group" aria-label="Preview a media format">
              {watchFeatures.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === feature.id ? 'is-active' : ''}
                  aria-pressed={item.id === feature.id}
                  onClick={() => setFeatureId(item.id)}
                  data-motion="watch-tab"
                >
                  {item.tab}
                </button>
              ))}
            </div>
          </article>

          <div className="cxp-watch-side">
            <div className="cxp-watch-grid-cards">
              {mediaCards.map((card) => (
                <article key={card.title} className="cxp-watch-card cxp-glass" data-motion="watch-card">
                  <div className="cxp-watch-card-art" aria-hidden="true">
                    <span className="cxp-watch-card-pattern" />
                    {card.piece === 'pawns' ? (
                      <span className="cxp-watch-card-pawns">
                        <ChessPiece kind="pawn" tone={card.tone} />
                        <ChessPiece kind="pawn" tone={card.tone} />
                      </span>
                    ) : (
                      <ChessPiece kind={card.piece} tone={card.tone} />
                    )}
                  </div>
                  <div className="cxp-watch-card-copy">
                    <strong>{card.title}</strong>
                    <small>{card.meta}</small>
                  </div>
                  <span className="cxp-tag">PREVIEW</span>
                </article>
              ))}
            </div>

            <div className="cxp-watch-live cxp-glass" data-motion="watch-ticker">
              <div className="cxp-watch-eq" aria-hidden="true">
                {[0.42, 0.78, 0.56, 0.94, 0.64, 0.86].map((height, index) => (
                  <i
                    key={index}
                    data-motion="watch-eq-bar"
                    style={{ height: `${Math.round(height * 32)}px` }}
                  />
                ))}
              </div>
              <div className="cxp-watch-live-copy">
                <span className="cxp-mini-title">NOW DISCOVERING · PREVIEW</span>
                <div className="cxp-watch-ticker" aria-hidden="true">
                  {tickerItems.map((item) => (
                    <span key={item}>
                      {item}
                      <i>◆</i>
                    </span>
                  ))}
                </div>
              </div>
              <span className="cxp-watch-live-icon" aria-hidden="true">
                <Radio size={15} />
              </span>
            </div>
          </div>
        </div>

        <p className="cxp-section-note" data-motion="watch-note">
          Media cards are original frontend concept previews. No video hosting,
          live event feed, or external media is connected.
        </p>
      </MotionScope>
    </section>
  )
}
