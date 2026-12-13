import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Star, Swords, BookOpen, ChartNoAxesCombined } from 'lucide-react'

const featuredPgn = `[Event "Featured Profile Demo"]
[Site "CheckmaitreX"]
[Date "2026.12.13"]
[Round "1"]
[White "Sample Player"]
[Black "Sample Opponent"]
[Result "1-0"]
[Opening "Ruy Lopez"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 1-0`

const openingSamples = [
  { name: 'Ruy Lopez', eco: 'C60–C99', side: 'White', games: 24, winRate: 58, level: 'Classical' },
  { name: 'Italian Game', eco: 'C50–C59', side: 'White', games: 19, winRate: 63, level: 'Open Game' },
  { name: 'Queen’s Gambit', eco: 'D06–D69', side: 'White', games: 15, winRate: 53, level: 'Closed Game' },
  { name: 'Sicilian Defense', eco: 'B20–B99', side: 'Black', games: 31, winRate: 55, level: 'Semi-Open' },
  { name: 'French Defense', eco: 'C00–C19', side: 'Black', games: 12, winRate: 50, level: 'Semi-Open' },
  { name: 'Caro-Kann Defense', eco: 'B10–B19', side: 'Black', games: 17, winRate: 59, level: 'Semi-Open' },
]

const sampleGames = [
  { mode: 'Blitz', result: 'Win' }, { mode: 'Rapid', result: 'Win' },
  { mode: 'Blitz', result: 'Loss' }, { mode: 'Bullet', result: 'Win' },
  { mode: 'Rapid', result: 'Draw' }, { mode: 'Blitz', result: 'Win' },
  { mode: 'Classical', result: 'Loss' }, { mode: 'Rapid', result: 'Win' },
  { mode: 'Bullet', result: 'Draw' }, { mode: 'Blitz', result: 'Win' },
]

const pieceGlyph: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
}

function FeaturedGameReplay() {
  const moves = useMemo(() => {
    const source = new Chess()
    source.loadPgn(featuredPgn)
    return source.history({ verbose: true })
  }, [])
  const positions = useMemo(() => {
    const replay = new Chess()
    const result = [replay.fen()]
    moves.forEach((move) => {
      replay.move({ from: move.from, to: move.to, promotion: move.promotion })
      result.push(replay.fen())
    })
    return result
  }, [moves])
  const [ply, setPly] = useState(0)
  const board = useMemo(() => new Chess(positions[ply]).board(), [positions, ply])
  const lastMove = moves[ply - 1]

  return (
    <section className="cx-profile-section" aria-labelledby="cx-featured-game-title">
      <div className="cx-profile-section-heading">
        <h2 id="cx-featured-game-title">Featured Game</h2>
        <span className="cx-profile-preview-note" style={{ margin: 0 }}>Interactive sample replay</span>
      </div>
      <article className="cx-profile-chart-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Swords size={18} />
          <strong>Ruy Lopez · Sample game</strong>
        </div>
        <p>Sample Player · White vs Sample Opponent · 1–0</p>
        <div style={{ width: 'min(100%, 340px)', margin: '14px auto', aspectRatio: '1', display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', overflow: 'hidden', border: '1px solid var(--cx-border)', borderRadius: 5 }}>
          {board.flatMap((row, rowIndex) => row.map((piece, colIndex) => {
            const square = String.fromCharCode(97 + colIndex) + (8 - rowIndex)
            const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square)
            const light = (rowIndex + colIndex) % 2 === 0
            return (
              <div key={square} aria-label={`${square} ${piece ? piece.color === 'w' ? 'white' : 'black' : 'empty'} ${piece?.type || ''}`} style={{ display: 'grid', placeItems: 'center', minWidth: 0, background: isLastMove ? '#b6a15c' : light ? '#eadfc9' : '#8b6b4d', color: piece?.color === 'w' ? '#fffaf0' : '#211b17', fontSize: 'clamp(18px, 5vw, 34px)', lineHeight: 1, textShadow: piece?.color === 'w' ? '0 1px 2px #514638' : '0 1px 1px #e4d5b8' }}>
                {piece ? pieceGlyph[piece.color + piece.type] : ''}
              </div>
            )
          }))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--cx-muted)', fontSize: 11 }}>Move {Math.ceil(ply / 2)} of {Math.ceil(moves.length / 2)} · {ply === 0 ? 'Starting position' : moves[ply - 1]?.san}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="cx-profile-secondary-button" type="button" aria-label="First move" onClick={() => setPly(0)} disabled={ply === 0}><ChevronsLeft size={15} /></button>
            <button className="cx-profile-secondary-button" type="button" aria-label="Previous move" onClick={() => setPly((value) => Math.max(0, value - 1))} disabled={ply === 0}><ChevronLeft size={15} /></button>
            <button className="cx-profile-secondary-button" type="button" aria-label="Next move" onClick={() => setPly((value) => Math.min(moves.length, value + 1))} disabled={ply === moves.length}><ChevronRight size={15} /></button>
            <button className="cx-profile-secondary-button" type="button" aria-label="Last move" onClick={() => setPly(moves.length)} disabled={ply === moves.length}><ChevronsRight size={15} /></button>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 13 }}>
          {moves.map((move, index) => (
            <button key={`${move.from}-${move.to}-${index}`} type="button" onClick={() => setPly(index + 1)} aria-pressed={ply === index + 1} style={{ border: '1px solid var(--cx-border)', borderRadius: 6, padding: '5px 8px', color: ply === index + 1 ? '#17130d' : 'var(--cx-text)', background: ply === index + 1 ? 'var(--cx-gold)' : 'var(--cx-surface-2)', fontSize: 11, cursor: 'pointer' }}>
              {index % 2 === 0 ? `${Math.floor(index / 2) + 1}.` : ''}{move.san}
            </button>
          ))}
        </div>
        <small>Demonstration replay only. No player game record is connected.</small>
      </article>
    </section>
  )
}

function SamplePlayerStatistics() {
  const wins = sampleGames.filter((game) => game.result === 'Win').length
  const draws = sampleGames.filter((game) => game.result === 'Draw').length
  const losses = sampleGames.filter((game) => game.result === 'Loss').length
  const winRate = Math.round((wins / sampleGames.length) * 100)
  const formats = ['Bullet', 'Blitz', 'Rapid', 'Classical']
  return (
    <section className="cx-profile-section" aria-labelledby="cx-sample-statistics-title">
      <div className="cx-profile-section-heading">
        <h2 id="cx-sample-statistics-title">Player Statistics</h2>
        <span className="cx-profile-preview-note" style={{ margin: 0 }}>Sample dataset</span>
      </div>
      <div className="cx-profile-chart-card">
        <div><ChartNoAxesCombined size={18} /><strong>Performance Overview</strong></div>
        <p>Illustrative statistics showing how the complete player dashboard will work.</p>
        <div className="cx-profile-stat-summary">
          <span><strong>{sampleGames.length}</strong>Games</span>
          <span><strong>{wins}</strong>Wins</span>
          <span><strong>{draws}</strong>Draws</span>
          <span><strong>{losses}</strong>Losses</span>
          <span><strong>{winRate}%</strong>Win rate</span>
        </div>
        <div style={{ display: 'grid', gap: 10, marginTop: 15 }}>
          {formats.map((format) => {
            const total = sampleGames.filter((game) => game.mode === format).length
            const won = sampleGames.filter((game) => game.mode === format && game.result === 'Win').length
            const rate = total ? Math.round((won / total) * 100) : 0
            return (
              <div key={format}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 5, fontSize: 10 }}>
                  <span style={{ color: 'var(--cx-text)' }}>{format}</span>
                  <span style={{ color: 'var(--cx-muted)' }}>{total ? `${rate}% wins · ${total} sample games` : 'No sample games'}</span>
                </div>
                <div style={{ height: 6, overflow: 'hidden', borderRadius: 9, background: 'var(--cx-surface-3)' }}>
                  <span style={{ display: 'block', width: `${rate}%`, height: '100%', borderRadius: 9, background: 'var(--cx-gold)' }} />
                </div>
              </div>
            )
          })}
        </div>
        <small>All figures are illustrative sample values, not account statistics.</small>
      </div>
    </section>
  )
}

function OpeningRepertoire() {
  const [side, setSide] = useState<'All' | 'White' | 'Black'>('All')
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cx-profile-opening-favorites') || '[]')
      return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string') : []
    } catch {
      return []
    }
  })
  const visible = openingSamples.filter((opening) => side === 'All' || opening.side === side)
  const toggleFavorite = (name: string) => {
    setFavorites((current) => {
      const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name]
      try {
        localStorage.setItem('cx-profile-opening-favorites', JSON.stringify(next))
      } catch {
        // The repertoire remains usable for this session if storage is unavailable.
      }
      return next
    })
  }

  return (
    <section className="cx-profile-section" aria-labelledby="cx-opening-repertoire-title">
      <div className="cx-profile-section-heading">
        <h2 id="cx-opening-repertoire-title">Opening Repertoire</h2>
        <BookOpen size={18} color="var(--cx-gold)" />
      </div>
      <div className="cx-profile-chart-card">
        <p>Explore a sample repertoire and save openings to your personal shortlist.</p>
        <div style={{ display: 'flex', gap: 7, marginBottom: 12 }}>
          {(['All', 'White', 'Black'] as const).map((value) => (
            <button key={value} type="button" className={`cx-profile-secondary-button ${side === value ? 'active' : ''}`} aria-pressed={side === value} onClick={() => setSide(value)}>{value}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {visible.map((opening) => (
            <article key={opening.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 0', borderTop: '1px solid var(--cx-border)' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', color: 'var(--cx-text)', fontSize: 12 }}>{opening.name}</strong>
                <span style={{ display: 'block', marginTop: 4, color: 'var(--cx-muted)', fontSize: 10 }}>{opening.side} · {opening.eco} · {opening.level}</span>
                <small style={{ display: 'block', marginTop: 4, color: 'var(--cx-muted)', fontSize: 9 }}>{opening.games} sample games · {opening.winRate}% sample win rate</small>
              </div>
              <button type="button" onClick={() => toggleFavorite(opening.name)} aria-label={favorites.includes(opening.name) ? `Remove ${opening.name} from favorites` : `Save ${opening.name} to favorites`} aria-pressed={favorites.includes(opening.name)} style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, flex: '0 0 36px', border: '1px solid var(--cx-border)', borderRadius: 9, color: favorites.includes(opening.name) ? 'var(--cx-gold)' : 'var(--cx-muted)', background: 'var(--cx-surface-2)', cursor: 'pointer' }}>
                <Star size={16} fill={favorites.includes(opening.name) ? 'currentColor' : 'none'} />
              </button>
            </article>
          ))}
        </div>
        <small>Sample repertoire only. Favorites are stored locally on this device.</small>
      </div>
    </section>
  )
}

export default function ProfileShowcase() {
  return (
    <>
      <SamplePlayerStatistics />
      <FeaturedGameReplay />
      <OpeningRepertoire />
    </>
  )
}
