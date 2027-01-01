import { useMemo, useState, useEffect } from 'react'
import {
  Bell,
  Bookmark,
  CalendarDays,
  Clock3,
  Eye,
  Flame,
  Play,
  Radio,
  Search,
  TrendingUp,
  Users
} from 'lucide-react'
import FeaturedVideo from '../components/FeaturedVideo'
import VideoCard from '../components/VideoCard'
import WatchToolbar from '../components/WatchToolbar'
import VideoPreviewModal from '../components/VideoPreviewModal'
import SeriesCard, { type WatchSeries } from '../components/SeriesCard'
import EmptyState from '../components/EmptyState'
import { videos } from '../data/videos'
import { categories } from '../data/categories'
import type { WatchCategory, WatchItem } from '../types/watch'
import { repository } from '../../../shared/data/repository'
import '../styles/WatchPage.css'

const series: WatchSeries[] = [
  { number: '01', title: 'Tournament Series', subtitle: 'Events and competitions', className: 'series-events', category: 'Events' },
  { number: '02', title: 'Player Stories', subtitle: 'People behind the board', className: 'series-stories', category: 'Interviews' },
  { number: '03', title: 'Best of Chess', subtitle: 'Memorable chess moments', className: 'series-highlights', category: 'Highlights' },
  { number: '04', title: 'Learning Lab', subtitle: 'Lessons and analysis', className: 'series-prep', category: 'Highlights' }
]

const trending = [
  { id: 1, title: 'Blitz Championship Final', views: '12.4K', duration: '18:42', category: 'Events' },
  { id: 2, title: 'Magnus vs Hikaru Recap', views: '9.8K', duration: '24:10', category: 'Highlights' },
  { id: 3, title: 'Endgame Masterclass', views: '7.2K', duration: '31:05', category: 'Lessons' },
  { id: 4, title: 'Behind the Board: Sofia', views: '5.1K', duration: '12:30', category: 'Interviews' }
]

const liveEvents = [
  { id: 1, title: 'CCC Rapid Open · Round 4', viewers: '1,284', time: 'LIVE', category: 'Events' },
  { id: 2, title: 'Blitz Arena · Top 16', viewers: '842', time: 'LIVE', category: 'Events' },
  { id: 3, title: 'Community Stream', viewers: '312', time: 'LIVE', category: 'Community' }
]

const continueWatching = [
  { id: 1, title: 'Opening Principles Explained', progress: 62, duration: '22:10', category: 'Lessons' },
  { id: 2, title: 'Tactical Patterns Vol. 2', progress: 38, duration: '18:45', category: 'Lessons' },
  { id: 3, title: 'Tournament Recap · Day 1', progress: 80, duration: '14:20', category: 'Events' }
]

function WatchPage() {
  const [activeCategory, setActiveCategory] = useState<WatchCategory>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [savedVideos, setSavedVideos] = useState<number[]>(() => repository().watchLater())
  const [showWatchLater, setShowWatchLater] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<WatchItem | null>(null)
  const [activeTab, setActiveTab] = useState<'discover' | 'live' | 'saved'>('discover')
  const [apiVideos, setApiVideos] = useState<any[]>([])
  const [apiStreams, setApiStreams] = useState<any[]>([])
  const [watchLoaded, setWatchLoaded] = useState(false)

  useEffect(() => {
    if (import.meta.env.VITE_DATA_MODE === 'api' && !watchLoaded) {
      Promise.all([
        fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/watch/videos?limit=50', { credentials: 'include' }),
        fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/watch/streams?live=true', { credentials: 'include' }),
      ])
        .then(([videosRes, streamsRes]) => Promise.all([videosRes.json(), streamsRes.json()]))
        .then(([videosData, streamsData]) => {
          if (videosData.success && videosData.data?.videos) {
            setApiVideos(videosData.data.videos)
          }
          if (streamsData.success && streamsData.data?.streams) {
            setApiStreams(streamsData.data.streams)
          }
          setWatchLoaded(true)
        })
        .catch(() => {
          setWatchLoaded(true)
        })
    } else if (!watchLoaded) {
      setWatchLoaded(true)
    }
  }, [watchLoaded])

  const displayVideos = import.meta.env.VITE_DATA_MODE === 'api' && watchLoaded ? apiVideos : videos
  const displayStreams = import.meta.env.VITE_DATA_MODE === 'api' && watchLoaded ? apiStreams : liveEvents

  const filteredVideos = useMemo(() => {
    return displayVideos.filter(video => {
      const matchesCategory = activeCategory === 'All' || video.category === activeCategory
      const matchesSearch =
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesSaved = !showWatchLater || savedVideos.includes(video.id)
      return matchesCategory && matchesSearch && matchesSaved
    })
  }, [activeCategory, searchQuery, showWatchLater, savedVideos, displayVideos])

  const featuredVideo = displayVideos.find(video => video.featured)

  const toggleSaved = (id: number) => {
    const next = savedVideos.includes(id)
      ? savedVideos.filter(savedId => savedId !== id)
      : [...savedVideos, id]
    setSavedVideos(next)
    repository().saveWatchLater(next)
  }

  const openVideo = (video: WatchItem) => setSelectedVideo(video)

  const shareVideo = async (video: WatchItem) => {
    const shareText = `${video.title} — CheckmaîtréX Chess Club`
    if (navigator.share) {
      try { await navigator.share({ title: video.title, text: shareText, url: window.location.href }) } catch { /* cancelled */ }
    } else if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`); window.alert('Link copied.') } catch { window.alert('Unable to copy the link on this device.') }
    }
  }

  const visibleVideos = showWatchLater
    ? filteredVideos
    : filteredVideos.filter(video => !video.featured)

  const handleExplore = () => { setSearchQuery(''); setActiveCategory('All'); setShowWatchLater(false) }
  const selectSeries = (category: WatchSeries['category']) => { setActiveCategory(category as WatchCategory); setShowWatchLater(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="cx-watch-page">
      <header className="cx-watch-header">
        <div className="cx-watch-header-copy">
          <span className="cx-watch-eyebrow">CHECKMAÎTRÉX CHESS CLUB</span>
          <h1>Watch</h1>
          <p>Events, stories, announcements, and moments from the chess community.</p>
          <span className="glass-badge" data-tone="gold">SAMPLE CONTENT — NO VIDEO FILES ATTACHED</span>
        </div>
        <div className="cx-watch-header-actions">
          <div className="cx-watch-header-search">
            <Search size={14} />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search videos…" aria-label="Search videos" />
          </div>
          <button
            className="cx-watch-icon-button"
            aria-label="Watch Later"
            onClick={() => { setShowWatchLater(v => !v); setActiveCategory('All') }}
            title="Watch Later"
          >
            <Bookmark size={19} />
            {savedVideos.length > 0 && <span className="cx-watch-count">{savedVideos.length}</span>}
          </button>
        </div>
      </header>

      <main className="cx-watch-content">
        <nav className="cx-watch-tabs" role="tablist" aria-label="Watch sections">
          {(['discover', 'live', 'saved'] as const).map(tab => (
            <button key={tab} role="tab" aria-selected={activeTab === tab} className={`cx-watch-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => { setActiveTab(tab); if (tab === 'saved') setShowWatchLater(true); else setShowWatchLater(false) }}>
              {tab === 'discover' ? 'Discover' : tab === 'live' ? 'Live' : 'Watch Later'}
            </button>
          ))}
        </nav>

        {activeTab === 'discover' && (
          <>
            {!showWatchLater && featuredVideo && (
              <FeaturedVideo video={featuredVideo} isSaved={savedVideos.includes(featuredVideo.id)} onOpen={openVideo} onToggleSaved={toggleSaved} />
            )}

            <section className="cx-watch-section cx-watch-continue">
              <div className="cx-watch-section-heading">
                <div>
                  <span className="cx-watch-overline">CONTINUE WATCHING</span>
                  <h2>Pick up where you left off</h2>
                </div>
              </div>
              <div className="cx-watch-continue-row">
                {continueWatching.map(item => (
                  <article className="cx-watch-continue-card" key={item.id}>
                    <div className="cx-watch-continue-thumb">
                      <Play size={18} />
                      <span className="cx-watch-continue-duration">{item.duration}</span>
                    </div>
                    <div className="cx-watch-continue-info">
                      <strong>{item.title}</strong>
                      <small>{item.category}</small>
                      <div className="cx-watch-continue-bar"><span style={{ width: `${item.progress}%` }} /></div>
                      <span className="cx-watch-continue-pct">{item.progress}% watched</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="cx-watch-section cx-watch-trending">
              <div className="cx-watch-section-heading">
                <div>
                  <span className="cx-watch-overline">TRENDING NOW</span>
                  <h2>Most watched this week</h2>
                </div>
                <button className="cx-watch-clear-filter" onClick={handleExplore}>See all</button>
              </div>
              <div className="cx-watch-trending-list">
                {trending.map((item, idx) => (
                  <article className="cx-watch-trending-row" key={item.id}>
                    <span className="cx-watch-trending-rank">{idx + 1}</span>
                    <div className="cx-watch-trending-info">
                      <strong>{item.title}</strong>
                      <small>{item.category} · {item.duration}</small>
                    </div>
                    <span className="cx-watch-trending-views"><Eye size={12} /> {item.views}</span>
                    <button className="cx-watch-trending-play" aria-label={`Play ${item.title}`}><Play size={14} fill="currentColor" /></button>
                  </article>
                ))}
              </div>
            </section>

            <section className="cx-watch-library-section">
              <div className="cx-watch-section-heading">
                <div>
                  <span className="cx-watch-overline">EXPLORE CONTENT</span>
                  <h2>{showWatchLater ? 'Watch Later' : 'Discover'}</h2>
                </div>
                {showWatchLater && <button className="cx-watch-clear-filter" onClick={() => setShowWatchLater(false)}>Back to Watch</button>}
              </div>
              <WatchToolbar categories={categories} activeCategory={activeCategory} searchQuery={searchQuery} onCategoryChange={setActiveCategory} onSearchChange={setSearchQuery} />
              <div className="cx-watch-results-heading">
                <div>
                  <h3>{showWatchLater ? 'Saved videos' : 'Latest content'}</h3>
                  <span>{visibleVideos.length} {visibleVideos.length === 1 ? 'video' : 'videos'}</span>
                </div>
              </div>
              {visibleVideos.length > 0 ? (
                <div className="cx-watch-grid">
                  {visibleVideos.map(video => (
                    <VideoCard key={video.id} video={video} isSaved={savedVideos.includes(video.id)} onOpen={openVideo} onToggleSaved={toggleSaved} onShare={shareVideo} />
                  ))}
                </div>
              ) : (
                <EmptyState showWatchLater={showWatchLater} onExplore={handleExplore} />
              )}
            </section>

            <section className="cx-watch-playlists">
              <div className="cx-watch-section-heading">
                <div>
                  <span className="cx-watch-overline">CURATED FOR YOU</span>
                  <h2>Explore Series</h2>
                </div>
              </div>
              <div className="cx-watch-series-grid">
                {series.map(item => <SeriesCard key={item.number} series={item} onSelect={selectSeries} />)}
              </div>
            </section>

            <section className="cx-watch-stats">
              <div className="cx-watch-stat-card">
                <TrendingUp size={18} />
                <div><strong>1.2K</strong><span>Videos watched</span></div>
              </div>
              <div className="cx-watch-stat-card">
                <Clock3 size={18} />
                <div><strong>18h</strong><span>Watch time</span></div>
              </div>
              <div className="cx-watch-stat-card">
                <Bookmark size={18} />
                <div><strong>{savedVideos.length}</strong><span>Saved</span></div>
              </div>
              <div className="cx-watch-stat-card">
                <Flame size={18} />
                <div><strong>5</strong><span>Day streak</span></div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'live' && (
          <section className="cx-watch-live">
            <div className="cx-watch-section-heading">
              <div>
                <span className="cx-watch-overline">LIVE NOW</span>
                <h2>Streams happening right now</h2>
              </div>
              <span className="cx-watch-live-pill"><Radio size={12} /> {displayStreams.length} live</span>
            </div>
            <div className="cx-watch-live-grid">
              {displayStreams.map(event => (
                <article className="cx-watch-live-card" key={event.id}>
                  <div className="cx-watch-live-thumb">
                    <span className="cx-watch-live-badge">LIVE</span>
                    <Play size={22} />
                    <span className="cx-watch-live-viewers"><Eye size={12} /> {event.viewers}</span>
                  </div>
                  <div className="cx-watch-live-info">
                    <strong>{event.title}</strong>
                    <small>{event.category}</small>
                    <div className="cx-watch-live-meta">
                      <span><Users size={12} /> {event.viewers} watching</span>
                      <span><Clock3 size={12} /> {event.time}</span>
                    </div>
                    <button className="cx-watch-primary-button" onClick={() => {}}>Join stream</button>
                  </div>
                </article>
              ))}
            </div>

            <section className="cx-watch-playlists" style={{ marginTop: 28 }}>
              <div className="cx-watch-section-heading">
                <div>
                  <span className="cx-watch-overline">UPCOMING</span>
                  <h2>Scheduled broadcasts</h2>
                </div>
              </div>
              <div className="cx-watch-schedule-list">
                {[
                  { title: 'CCC Classical Masters · Round 5', time: 'Tomorrow 18:00', category: 'Events' },
                  { title: 'Q&A with GM Sofia', time: 'Sat 15:00', category: 'Interviews' },
                  { title: 'Endgame Workshop', time: 'Sun 10:00', category: 'Lessons' }
                ].map((item, idx) => (
                  <article className="cx-watch-schedule-row" key={idx}>
                    <span className="cx-watch-schedule-time"><CalendarDays size={14} /> {item.time}</span>
                    <div className="cx-watch-schedule-info">
                      <strong>{item.title}</strong>
                      <small>{item.category}</small>
                    </div>
                    <button className="cx-watch-secondary-button"><Bell size={14} /> Remind me</button>
                  </article>
                ))}
              </div>
            </section>
          </section>
        )}

        {activeTab === 'saved' && (
          <section className="cx-watch-library-section">
            <div className="cx-watch-section-heading">
              <div>
                <span className="cx-watch-overline">YOUR COLLECTION</span>
                <h2>Watch Later ({savedVideos.length})</h2>
              </div>
              {showWatchLater && <button className="cx-watch-clear-filter" onClick={() => { setShowWatchLater(false); setActiveTab('discover') }}>Back to Watch</button>}
            </div>
            <WatchToolbar categories={categories} activeCategory={activeCategory} searchQuery={searchQuery} onCategoryChange={setActiveCategory} onSearchChange={setSearchQuery} />
            {visibleVideos.length > 0 ? (
              <div className="cx-watch-grid">
                {visibleVideos.map(video => (
                  <VideoCard key={video.id} video={video} isSaved={savedVideos.includes(video.id)} onOpen={openVideo} onToggleSaved={toggleSaved} onShare={shareVideo} />
                ))}
              </div>
            ) : (
              <EmptyState showWatchLater={showWatchLater} onExplore={handleExplore} />
            )}
          </section>
        )}

        <footer className="cx-watch-footer">
          <span>CHECKMAÎTRÉX CHESS CLUB</span>
          <p>Every move has a story.</p>
        </footer>
      </main>

      {selectedVideo && (
        <VideoPreviewModal video={selectedVideo} isSaved={savedVideos.includes(selectedVideo.id)} onClose={() => setSelectedVideo(null)} onToggleSaved={toggleSaved} onShare={shareVideo} />
      )}
    </div>
  )
}


export default WatchPage
