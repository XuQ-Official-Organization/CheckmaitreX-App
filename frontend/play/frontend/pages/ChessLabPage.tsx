import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  FlaskConical,
  Play,
  BookOpen,
  Sparkles,
  TrendingUp,
  Clock3,
  Users,
  ShieldCheck,
} from 'lucide-react'

import '../styles/ChessLabPage.css'

const featuredExperiments = [
  { title: "King's Survival", category: 'Experimental Rules', status: 'Prototype', players: 128, description: 'Protect your king under unusual survival rules.' },
  { title: 'Double Move Chess', category: 'Hybrid Chess', status: 'Testing', players: 96, description: 'Experiment with alternative move sequences.' },
  { title: 'Reverse Chess', category: 'Custom Mechanics', status: 'Concept', players: 0, description: 'Try a different objective for winning.' },
  { title: 'Chaos Board', category: 'Prototype Modes', status: 'Beta', players: 214, description: 'Experience changing board conditions.' },
]

const categories = ['Experimental Rules', 'Hybrid Chess', 'Custom Mechanics', 'Prototype Modes', 'Community Experiments']

const popular = ['King\'s Survival', 'Chaos Board', 'Double Move Chess']
const recentlyAdded = ['Reverse Chess', 'Chaos Board']
const myExperiments = ['King\'s Survival', 'Double Move Chess']

const statusLegend = [
  { status: 'Concept', meaning: 'Idea pa lamang.' },
  { status: 'Prototype', meaning: 'May initial playable implementation.' },
  { status: 'Testing', meaning: 'Sumusubok ng functionality at balance.' },
  { status: 'Beta', meaning: 'Available sa limited testing.' },
  { status: 'Released', meaning: 'Approved at officially available.' },
  { status: 'Archived', meaning: 'Hindi na available for new games.' },
]

function ChessLabPage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string | null>(null)

  const selectedExperiment = featuredExperiments.find((item) => item.title === selected)

  return (
    <main className="cx-chess-lab-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/play')} aria-label="Back to Play">
          <ArrowLeft size={17} /> Play
        </button>
        <h1>Chess Lab</h1>
        <span style={{ width: 92 }} />
      </header>

      <section className="cx-chess-lab-hero">
        <div>
          <span className="cx-overline">CHESS LAB</span>
          <h2>Explore chess beyond traditional rules.</h2>
          <p>Discover new ways to play, experiment with unique mechanics, and experience chess in unexpected ways.</p>
          <button type="button" className="cx-discovery-action">
            <FlaskConical size={16} /> Explore Experiments
          </button>
        </div>
        <span className="cx-preview-tag">PROTOTYPE</span>
      </section>

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">FEATURED EXPERIMENTS</span><h2>Featured Experiments</h2></div>
          <Sparkles size={21} />
        </div>
        <div className="cx-chess-lab-carousel">
          {featuredExperiments.map((item) => (
            <article className="cx-chess-lab-card" key={item.title}>
              <div className="cx-chess-lab-art" aria-hidden="true" />
              <div className="cx-chess-lab-card-copy">
                <span className="cx-chess-lab-category">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="cx-chess-lab-meta">
                  <span>{item.status}</span>
                  <span><Users size={12} /> {item.players}</span>
                </div>
                <div className="cx-chess-lab-actions">
                  <button type="button" onClick={() => setSelected(item.title)}><Play size={14} /> Play Now</button>
                  <button type="button" onClick={() => setSelected(item.title)}><BookOpen size={14} /> Learn Rules</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">EXPLORE GAME MODES</span><h2>Explore Game Modes</h2></div>
        </div>
        <div className="cx-chess-lab-categories">
          {categories.map((category) => (
            <button type="button" key={category}>{category}</button>
          ))}
        </div>
      </section>

      {selectedExperiment && (
        <section className="cx-chess-lab-section cx-chess-lab-detail">
          <div className="cx-section-heading">
            <div><span className="cx-overline">GAME DETAILS</span><h2>{selectedExperiment.title}</h2></div>
            <ShieldCheck size={21} />
          </div>
          <div className="cx-chess-lab-detail-grid">
            <div><strong>Game Overview</strong><p>{selectedExperiment.description}</p></div>
            <div><strong>How to Play</strong><p>Prototype rules are illustrative. A full ruleset will be documented before release.</p></div>
            <div><strong>Rules & Mechanics</strong><p>Modified chess rules and custom mechanics are previewed here.</p></div>
            <div><strong>Board Preview</strong><p>Interactive board preview will be connected later.</p></div>
            <div><strong>Supported Time Controls</strong><p>Bullet, Blitz, Rapid</p></div>
            <div><strong>Player Requirements</strong><p>Prototype only. No live matchmaking yet.</p></div>
            <div><strong>Availability Status</strong><p>{selectedExperiment.status}</p></div>
          </div>
          <button type="button" className="cx-discovery-action"><FlaskConical size={16} /> Start Experiment</button>
        </section>
      )}

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">EXPERIMENT PLAYGROUND</span><h2>Experiment Playground</h2></div>
        </div>
        <div className="cx-chess-lab-playground">
          <p>Try experimental board setups, test new mechanics, adjust settings, and practice against AI when supported.</p>
          <div className="cx-chess-lab-playground-actions">
            <button type="button">Try Setup</button>
            <button type="button">Restart</button>
            <button type="button">Review Moves</button>
          </div>
          <small>Prototype only. It is clear which experiments are playable and which are preview-only.</small>
        </div>
      </section>

      <div className="cx-chess-lab-grid">
        <section className="cx-chess-lab-section">
          <div className="cx-section-heading">
            <div><span className="cx-overline">POPULAR & TRENDING</span><h2>Popular & Trending</h2></div>
            <TrendingUp size={21} />
          </div>
          <ul>
            {popular.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section className="cx-chess-lab-section">
          <div className="cx-section-heading">
            <div><span className="cx-overline">RECENTLY ADDED</span><h2>Recently Added</h2></div>
            <Clock3 size={21} />
          </div>
          <ul>
            {recentlyAdded.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section className="cx-chess-lab-section">
          <div className="cx-section-heading">
            <div><span className="cx-overline">MY EXPERIMENTS</span><h2>My Experiments</h2></div>
          </div>
          <ul>
            {myExperiments.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="cx-discovery-footnote">Recently played, saved, favorites, history, and continue playing will be connected later.</p>
        </section>
      </div>

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">COMMUNITY & DISCOVERY</span><h2>Community & Discovery</h2></div>
          <Users size={21} />
        </div>
        <p className="cx-discovery-footnote">Popular experiments, trending experiments, community favorites, new releases, player feedback, and ratings will be connected later.</p>
      </section>

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">EXPERIMENT STATUS</span><h2>Experiment Status System</h2></div>
        </div>
        <div className="cx-chess-lab-status-grid">
          {statusLegend.map((item) => (
            <article key={item.status}>
              <strong>{item.status}</strong>
              <span>{item.meaning}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="cx-chess-lab-section">
        <div className="cx-section-heading">
          <div><span className="cx-overline">EXPERIMENT CREATOR</span><h2>Experiment Creator</h2></div>
        </div>
        <p className="cx-discovery-footnote">
          Authorized creators can build experimental chess concepts with configurable rules. An approval process is required before public play. Arbitrary code or mechanics cannot be run by users.
        </p>
      </section>
    </main>
  )
}

export default ChessLabPage
