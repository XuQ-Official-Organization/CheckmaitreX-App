
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Puzzle, Map, ChevronRight, Target } from 'lucide-react'
import { puzzleAreas, puzzleRegions } from '../data/puzzleAreas'
import '../styles/PuzzleWorldThemes.css'
import '../styles/PlayPuzzlesPage.css'

function PlayPuzzlesPage() {
  const navigate = useNavigate()
  const [selectedRegionId, setSelectedRegionId] = useState(puzzleRegions[0].id)

  const selectedRegion = puzzleRegions.find(
    (region) => region.id === selectedRegionId
  ) ?? puzzleRegions[0]

  const visibleAreas = puzzleAreas.filter(
    (area) => area.regionId === selectedRegion.id
  )

  return (
    <main className="cx-play-puzzles">
      <header className="cx-play-puzzles-header">
        <button type="button" onClick={() => navigate('/puzzles')} aria-label="Back to Puzzle Journey">
          <ArrowLeft size={21} />
        </button>
        <h1><Puzzle size={19} /> Play Puzzles</h1>
        <div />
      </header>

      <div className="cx-play-puzzles-content">
        <section className="cx-play-puzzles-hero">
          <span>CHECKMAÎTRÉX PUZZLES</span>
          <h2>Sharpen Your Chess Skills</h2>
          <p>Choose a puzzle area and continue your training journey.</p>
          <div className="cx-play-puzzles-hero-icon"><Target size={35} /></div>
        </section>

        <div className="cx-play-puzzles-section-title">
          <div><span>YOUR TRAINING WORLDS</span><h2>Choose an Area</h2></div>
          <Map size={19} />
        </div>

        <div className="cx-play-puzzles-region-row" role="tablist" aria-label="Puzzle regions">
          {puzzleRegions.map((region, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={selectedRegionId === region.id}
              key={region.id}
              className={`cx-play-puzzles-region-tab region-theme-${String(index + 1).padStart(2, '0')} ${selectedRegionId === region.id ? 'active' : ''}`}
              onClick={() => setSelectedRegionId(region.id)}
            >
              <span>REGION {String(index + 1).padStart(2, '0')}</span>
              {region.name}
            </button>
          ))}
        </div>

        <div className="cx-play-puzzles-selected-region">
          <strong>{selectedRegion.name}</strong>
          <span>{visibleAreas.length} AREAS</span>
        </div>

        <div className="cx-play-puzzles-area-list">
          {visibleAreas.map((area) => (
            <button
              type="button"
              key={area.id}
              className={`cx-play-puzzles-area ${area.theme} region-theme-${String(puzzleRegions.findIndex((region) => region.id === area.regionId) + 1).padStart(2, '0')} area-stage-${String(((area.number - 1) % 20) + 1).padStart(2, '0')}`}
              onClick={() => navigate(`/puzzles/area/${area.id}/level/1`)}
            >
              <span className="cx-play-puzzles-area-symbol">{area.icon}</span>
              <span className="cx-play-puzzles-area-info">
                <small>AREA {String(area.number).padStart(3, '0')}</small>
                <strong>{area.name}</strong>
                <span>10 levels · +1 Puzzlee per completed level</span>
              </span>
              <ChevronRight size={19} />
            </button>
          ))}
        </div>

        <section className="cx-play-puzzles-rule">
          <strong>How progression works</strong>
          <p>Answer at least 8 out of 10 puzzles correctly to pass a level. If you do not pass, you only repeat the puzzles you missed.</p>
        </section>

        <button className="cx-play-puzzles-return" type="button" onClick={() => navigate('/puzzles')}>
          Return to Puzzle Journey
        </button>
      </div>
    </main>
  )
}

export default PlayPuzzlesPage
