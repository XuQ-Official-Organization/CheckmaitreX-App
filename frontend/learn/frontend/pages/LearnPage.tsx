import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Bookmark,
  Brain,
  CalendarDays,
  ChevronRight,
  Clock3,
  Download,
  Flame,
  GraduationCap,
  Layers,
  Library,
  Menu,
  Play,
  Search,
  Settings,
  Sparkles,
  Star,
  Target,
  Zap
} from 'lucide-react'

import { courses } from '../data/courses'
import { categories } from '../data/categories'
import { levels } from '../data/levels'
import { learningTools } from '../data/learningTools'
import { dictionary } from '../data/dictionary'
import { panelTitles } from '../data/panelTitles'

import type { Course, LearnPanelKey } from '../types/learn'

import { CourseCard } from '../components/CourseCard'

import { LibraryPanel } from '../components/panels/LibraryPanel'
import { DashboardPanel } from '../components/panels/DashboardPanel'
import { NotesPanel } from '../components/panels/NotesPanel'
import { QuizPanel } from '../components/panels/QuizPanel'
import { DictionaryPanel } from '../components/panels/DictionaryPanel'
import { AskPanel } from '../components/panels/AskPanel'
import { OpeningExplorerPanel } from '../components/panels/OpeningExplorerPanel'
import { PracticePanel } from '../components/panels/PracticePanel'
import { DailyLessonPanel } from '../components/panels/DailyLessonPanel'
import { AchievementsPanel } from '../components/panels/AchievementsPanel'
import { MasterclassPanel } from '../components/panels/MasterclassPanel'
import { LearningPathPanel } from '../components/panels/LearningPathPanel'
import { PlaceholderPanel } from '../components/panels/PlaceholderPanel'
import { DownloadsPanel } from '../components/panels/DownloadsPanel'
import { WatchLaterPanel } from '../components/panels/WatchLaterPanel'

import '../styles/LearnPage.css'

const menuItems: { label: string; value: LearnPanelKey; icon: typeof BookOpen }[] = [
  { label: 'CCC-Lesson Library', value: 'library', icon: Library },
  { label: 'Downloads', value: 'downloads', icon: Download },
  { label: 'Watch Later', value: 'later', icon: Bookmark },
  { label: 'My Learning Dashboard', value: 'dashboard', icon: BarChart3 },
  { label: 'CCC Chess Dictionary', value: 'dictionary', icon: BookOpen }
]

const recentActivity = [
  { id: 1, title: 'Completed "Opening Principles"', detail: 'Chess Opening Fundamentals · Lesson 3', time: '2h ago', icon: BookOpen, tone: 'gold' },
  { id: 2, title: 'Solved 7 tactical puzzles', detail: 'Practice After Learning · Tactics set', time: 'Yesterday', icon: Target, tone: 'green' },
  { id: 3, title: 'Earned "First Steps" badge', detail: 'CCC Achievements · Beginner milestone', time: '2 days ago', icon: Award, tone: 'gold' },
  { id: 4, title: 'Reviewed annotated game', detail: 'Annotated Chess Games · Ruy Lopez', time: '3 days ago', icon: Play, tone: 'muted' }
]

const studyWeek = [
  { day: 'Mon', value: 45 },
  { day: 'Tue', value: 70 },
  { day: 'Wed', value: 30 },
  { day: 'Thu', value: 85 },
  { day: 'Fri', value: 60 },
  { day: 'Sat', value: 95 },
  { day: 'Sun', value: 20 }
]

const achievements = [
  { id: 1, title: 'First Steps', detail: 'Complete your first lesson', progress: 100, icon: Star },
  { id: 2, title: 'Tactics Sharp', detail: 'Solve 50 puzzles', progress: 64, icon: Target },
  { id: 3, title: 'Opening Explorer', detail: 'Study 5 openings', progress: 40, icon: Layers },
  { id: 4, title: 'Streak Keeper', detail: '7-day learning streak', progress: 14, icon: Flame }
]

function LearnPage() {
  const navigate = useNavigate()

  const [activeCategory, setActiveCategory] = useState('All')
  const [activeLevel, setActiveLevel] = useState('All')
  const [panel, setPanel] = useState<LearnPanelKey | ''>('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [saved, setSaved] = useState<number[]>([2])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'tools'>('overview')
  const [apiCourses, setApiCourses] = useState<any[]>([])
  const [coursesLoaded, setCoursesLoaded] = useState(false)

  const [notes, setNotes] = useState('')
  const [quizAnswer, setQuizAnswer] = useState('')
  const [quizChecked, setQuizChecked] = useState(false)
  const [question, setQuestion] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [dictionarySearch, setDictionarySearch] = useState('')

  useEffect(() => {
    if (import.meta.env.VITE_DATA_MODE === 'api' && !coursesLoaded) {
      fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/learn/courses', {
        credentials: 'include',
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data?.courses) {
            setApiCourses(data.data.courses)
          }
          setCoursesLoaded(true)
        })
        .catch(() => {
          setCoursesLoaded(true)
        })
    } else if (!coursesLoaded) {
      setCoursesLoaded(true)
    }
  }, [coursesLoaded])

  const displayCourses = import.meta.env.VITE_DATA_MODE === 'api' && coursesLoaded ? apiCourses : courses

  const filteredCourses = useMemo(() => {
    return displayCourses.filter(course => {
      const categoryMatch =
        activeCategory === 'All' || course.category === activeCategory
      const levelMatch =
        activeLevel === 'All' || course.level === activeLevel
      const searchMatch =
        searchQuery === '' ||
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category.toLowerCase().includes(searchQuery.toLowerCase())
      return categoryMatch && levelMatch && searchMatch
    })
  }, [activeCategory, activeLevel, searchQuery, displayCourses])

  const filteredDictionary = dictionary
    .filter(item =>
      `${item.term} ${item.definition}`
        .toLowerCase()
        .includes(dictionarySearch.toLowerCase())
    )
    .map(item => [item.term, item.definition])

  const openPanel = (value: LearnPanelKey) => {
    setPanel(value)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleSaved = (id: number) => {
    setSaved(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    )
  }

  const totalLessons = displayCourses.reduce((sum, course) => sum + (course.lessons ?? 0), 0)
  const completedLessons = displayCourses.reduce((sum, course) => sum + (course.completed ?? 0), 0)
  const progress = Math.round((completedLessons / totalLessons) * 100)
  const inProgressCourses = displayCourses.filter(course => (course.completed ?? 0) > 0)
  const nextCourse = inProgressCourses[0] ?? displayCourses[0]

  return (
    <main className="learn-page">
      <header className="learn-header">
        <button
          className="learn-icon-btn"
          onClick={() => (panel ? setPanel('') : navigate('/home'))}
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="learn-header-title">
          <span>CHECKMAÎTRÉX CHESS CLUB</span>
          <h1>{panel ? panelTitles[panel] : 'Learn'}</h1>
        </div>

        <div className="learn-header-actions">
          <div className="learn-header-search">
            <Search size={14} />
            <input
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder="Search lessons…"
              aria-label="Search lessons"
            />
          </div>
          <button
            className="learn-icon-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Learning menu"
            aria-expanded={menuOpen}
          >
            <Menu size={20} />
          </button>
          <button
            className="learn-icon-btn"
            onClick={() => openPanel('dashboard')}
            aria-label="Learning dashboard"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="learn-menu">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.value} onClick={() => openPanel(item.value)}>
                <span className="learn-menu-icon"><Icon size={15} /></span>
                {item.label}
                <ChevronRight size={16} />
              </button>
            )
          })}
        </div>
      )}

      {panel ? (
        <section className="learn-panel">
          <button className="learn-back-link" onClick={() => setPanel('')}>
            <ArrowLeft size={16} />
            Back to Learn
          </button>
          <PanelContent
            panel={panel}
            notes={notes}
            setNotes={setNotes}
            quizAnswer={quizAnswer}
            setQuizAnswer={setQuizAnswer}
            quizChecked={quizChecked}
            setQuizChecked={setQuizChecked}
            question={question}
            setQuestion={setQuestion}
            submitted={submitted}
            setSubmitted={setSubmitted}
            dictionarySearch={dictionarySearch}
            setDictionarySearch={setDictionarySearch}
            filteredDictionary={filteredDictionary}
            filteredCourses={filteredCourses}
          />
        </section>
      ) : (
        <div className="learn-content">
          <nav className="learn-tabs" role="tablist" aria-label="Learn sections">
            {(['overview', 'courses', 'tools'] as const).map(tab => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`learn-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'overview' ? 'Overview' : tab === 'courses' ? 'Courses' : 'Academy Tools'}
              </button>
            ))}
          </nav>

          {activeTab === 'overview' && (
            <>
              <section className="learn-welcome">
                <div>
                  <span className="learn-eyebrow">YOUR CHESS JOURNEY STARTS HERE</span>
                  <h2>Learn. Improve. <em>Master.</em></h2>
                  <p>Build your chess knowledge with structured lessons, guided training, and a personal study space.</p>
                  <div className="learn-welcome-actions">
                    <button className="learn-primary-btn" onClick={() => openPanel('library')}>
                      Explore Academy <ChevronRight size={16} />
                    </button>
                    <button className="learn-ghost-btn" onClick={() => openPanel(nextCourse ? 'masterclass' : 'library')}>
                      <Play size={14} fill="currentColor" /> Continue
                    </button>
                  </div>
                </div>
                <div className="learn-hero-piece">♞</div>
                <div className="learn-welcome-stats">
                  <div><strong>{progress}%</strong><span>Progress</span></div>
                  <div><strong>{completedLessons}</strong><span>Lessons</span></div>
                  <div><strong>7</strong><span>Day streak</span></div>
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">PICK UP WHERE YOU LEFT OFF</span>
                    <h2>Continue Learning</h2>
                  </div>
                  <button className="learn-text-link" onClick={() => setActiveTab('courses')}>
                    View all <ChevronRight size={15} />
                  </button>
                </div>
                {inProgressCourses.length > 0 ? (
                  <div className="learn-continue-list">
                    {inProgressCourses.map(course => {
                      const pct = Math.round((course.completed / course.lessons) * 100)
                      return (
                        <article className="learn-continue-card" key={course.id}>
                          <div className="learn-continue-thumb"><span>{course.icon}</span></div>
                          <div className="learn-continue-info">
                            <div className="learn-continue-top">
                              <strong>{course.title}</strong>
                              <span>{course.completed}/{course.lessons} lessons</span>
                            </div>
                            <small>{course.category} · {course.level}</small>
                            <div className="learn-progress-bar"><span style={{ width: `${pct}%` }} /></div>
                            <button className="learn-continue-btn" onClick={() => openPanel('masterclass')}>
                              <Play size={13} fill="currentColor" /> Resume
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="learn-empty">
                    <Sparkles size={22} />
                    <p>No courses in progress yet. Start your first lesson from the library.</p>
                    <button className="learn-primary-btn" onClick={() => openPanel('library')}>Browse courses</button>
                  </div>
                )}
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">FEATURED MASTERCLASS</span>
                    <h2>Master the Art of Chess</h2>
                  </div>
                  <button className="learn-text-link" onClick={() => openPanel('masterclass')}>
                    Open <ChevronRight size={15} />
                  </button>
                </div>
                <article className="learn-featured-course">
                  <div className="learn-featured-art">
                    <span>♟</span>
                    <small>CCC ACADEMY · FEATURED</small>
                  </div>
                  <div className="learn-featured-info">
                    <span className="learn-gold-label">FEATURED MASTERCLASS</span>
                    <h3>Master the Art of Chess</h3>
                    <p>Learn essential principles, understand positions, and develop a stronger chess foundation with annotated games.</p>
                    <div className="learn-featured-meta">
                      <span><Clock3 size={12} /> 6 lessons</span>
                      <span><GraduationCap size={12} /> All levels</span>
                      <span><Star size={12} /> 4.9 rating</span>
                    </div>
                    <button className="learn-primary-btn" onClick={() => openPanel('masterclass')}>
                      <Play size={15} fill="currentColor" /> Start Learning
                    </button>
                  </div>
                </article>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">YOUR PERSONAL STUDY SPACE</span>
                    <h2>My Learning</h2>
                  </div>
                  <button className="learn-text-link" onClick={() => openPanel('dashboard')}>
                    Dashboard <ChevronRight size={15} />
                  </button>
                </div>
                <div className="learn-dashboard-preview">
                  <div className="learn-progress-ring" style={{ ['--learn-pct' as string]: `${progress}%` }}>
                    <strong>{progress}%</strong>
                    <small>Progress</small>
                  </div>
                  <div className="learn-progress-details">
                    <h3>Your learning progress</h3>
                    <p>{completedLessons} of {totalLessons} sample lessons completed</p>
                    <div className="learn-progress-bar"><span style={{ width: `${progress}%` }} /></div>
                    <div className="learn-stats-row">
                      <span><BookOpen size={14} /> {completedLessons} Lessons</span>
                      <span><Flame size={14} /> 7 Day Streak</span>
                      <span><Zap size={14} /> 320 XP</span>
                    </div>
                    <div className="learn-week-chart" role="img" aria-label="Weekly study activity">
                      {studyWeek.map(bar => (
                        <div key={bar.day} className="learn-week-bar">
                          <i style={{ height: `${bar.value}%` }} />
                          <span>{bar.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">RECENT ACTIVITY</span>
                    <h2>Study Timeline</h2>
                  </div>
                </div>
                <div className="learn-activity-list">
                  {recentActivity.map(item => {
                    const Icon = item.icon
                    return (
                      <article className="learn-activity-row" key={item.id}>
                        <span className={`learn-activity-icon ${item.tone}`}>
                          <Icon size={15} />
                        </span>
                        <div className="learn-activity-info">
                          <strong>{item.title}</strong>
                          <small>{item.detail}</small>
                        </div>
                        <span className="learn-activity-time">{item.time}</span>
                      </article>
                    )
                  })}
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">ACHIEVEMENTS</span>
                    <h2>Learning Milestones</h2>
                  </div>
                  <button className="learn-text-link" onClick={() => openPanel('achievements')}>
                    All <ChevronRight size={15} />
                  </button>
                </div>
                <div className="learn-achievement-grid">
                  {achievements.map(a => {
                    const Icon = a.icon
                    return (
                      <article className="learn-achievement-card" key={a.id}>
                        <span className="learn-achievement-icon"><Icon size={18} /></span>
                        <div className="learn-achievement-copy">
                          <strong>{a.title}</strong>
                          <small>{a.detail}</small>
                          <div className="learn-progress-bar"><span style={{ width: `${a.progress}%` }} /></div>
                        </div>
                        <span className="learn-achievement-pct">{a.progress}%</span>
                      </article>
                    )
                  })}
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">EXPLORE THE GAME</span>
                    <h2>Learning Categories</h2>
                  </div>
                  <button className="learn-text-link" onClick={() => { setActiveCategory('All'); openPanel('library') }}>
                    View all <ChevronRight size={15} />
                  </button>
                </div>
                <div className="learn-category-grid">
                  {categories.map(category => (
                    <button
                      className="learn-category-card"
                      key={category.name}
                      onClick={() => { setActiveCategory(category.name); openPanel('library') }}
                    >
                      <span>{category.icon}</span>
                      <strong>{category.name}</strong>
                      <small>{category.description}</small>
                      <div className="learn-category-bar">
                        <i style={{ width: `${Math.round(Math.random() * 40 + 20)}%` }} />
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">YOUR STUDY COLLECTION</span>
                    <h2>Your Library</h2>
                  </div>
                </div>
                <div className="learn-library-grid">
                  <button onClick={() => openPanel('library')}>
                    <Library size={23} />
                    <strong>CCC-Lesson Library</strong>
                    <small>Browse all courses</small>
                  </button>
                  <button onClick={() => openPanel('downloads')}>
                    <Download size={23} />
                    <strong>Downloads</strong>
                    <small>Saved learning materials</small>
                  </button>
                  <button onClick={() => openPanel('later')}>
                    <Bookmark size={23} />
                    <strong>Watch Later</strong>
                    <small>Your saved lessons</small>
                  </button>
                </div>
              </section>

              <footer className="learn-footer">
                <strong>CHECKMAÎTRÉX CHESS CLUB</strong>
                <span>Calculate. Conquer. Checkmate.</span>
              </footer>
            </>
          )}

          {activeTab === 'courses' && (
            <>
              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">CHOOSE YOUR CHALLENGE</span>
                    <h2>Learning Levels</h2>
                  </div>
                </div>
                <div className="learn-level-grid">
                  {levels.map((level, index) => (
                    <button
                      key={level}
                      className={`learn-level-card ${activeLevel === level ? 'active' : ''}`}
                      onClick={() => setActiveLevel(activeLevel === level ? 'All' : level)}
                    >
                      <span className="learn-level-number">0{index + 1}</span>
                      <strong>{level}</strong>
                      <small>{['Build your foundation', 'Develop your skills', 'Refine your understanding', 'Advanced mastery'][index]}</small>
                    </button>
                  ))}
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">ALL COURSES</span>
                    <h2>{filteredCourses.length} courses</h2>
                  </div>
                  <div className="learn-filter-row">
                    {['All', ...categories.map(c => c.name)].map(cat => (
                      <button
                        key={cat}
                        className={`learn-filter-chip ${activeCategory === cat ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="learn-course-list">
                  {filteredCourses.map(course => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      saved={saved.includes(course.id)}
                      onSave={() => toggleSaved(course.id)}
                      onOpen={() => openPanel('masterclass')}
                    />
                  ))}
                  {filteredCourses.length === 0 && (
                    <div className="learn-empty">
                      <Search size={22} />
                      <p>No courses match your filters. Try a different category or level.</p>
                      <button className="learn-ghost-btn" onClick={() => { setActiveCategory('All'); setActiveLevel('All'); setSearchQuery('') }}>Clear filters</button>
                    </div>
                  )}
                </div>
              </section>

              <footer className="learn-footer">
                <strong>CHECKMAÎTRÉX CHESS CLUB</strong>
                <span>Calculate. Conquer. Checkmate.</span>
              </footer>
            </>
          )}

          {activeTab === 'tools' && (
            <>
              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">LEARN SOMETHING NEW</span>
                    <h2>Academy Features</h2>
                  </div>
                </div>
                <div className="learn-tools-grid">
                  {learningTools.map(tool => {
                    const Icon = tool.icon
                    return (
                      <button className="learn-tool-card" key={tool.panel} onClick={() => openPanel(tool.panel)}>
                        <span className="learn-tool-icon"><Icon size={20} /></span>
                        <span className="learn-tool-text">
                          <strong>{tool.title}</strong>
                          <small>{tool.subtitle}</small>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="learn-section">
                <div className="learn-section-heading">
                  <div>
                    <span className="learn-eyebrow">QUICK ACCESS</span>
                    <h2>Study Shortcuts</h2>
                  </div>
                </div>
                <div className="learn-shortcuts-grid">
                  <button className="learn-shortcut-card" onClick={() => openPanel('daily')}>
                    <CalendarDays size={20} />
                    <div><strong>Daily Lesson</strong><small>A new lesson every day</small></div>
                  </button>
                  <button className="learn-shortcut-card" onClick={() => openPanel('practice')}>
                    <Target size={20} />
                    <div><strong>Practice</strong><small>Apply what you learned</small></div>
                  </button>
                  <button className="learn-shortcut-card" onClick={() => openPanel('notes')}>
                    <BookOpen size={20} />
                    <div><strong>My Notes</strong><small>Personal study notebook</small></div>
                  </button>
                  <button className="learn-shortcut-card" onClick={() => openPanel('quiz')}>
                    <Brain size={20} />
                    <div><strong>Knowledge Check</strong><small>Test your understanding</small></div>
                  </button>
                  <button className="learn-shortcut-card" onClick={() => openPanel('openings')}>
                    <Layers size={20} />
                    <div><strong>Opening Explorer</strong><small>Explore variations</small></div>
                  </button>
                  <button className="learn-shortcut-card" onClick={() => openPanel('path')}>
                    <Sparkles size={20} />
                    <div><strong>Learning Path</strong><small>Guided journey</small></div>
                  </button>
                </div>
              </section>

              <footer className="learn-footer">
                <strong>CHECKMAÎTRÉX CHESS CLUB</strong>
                <span>Calculate. Conquer. Checkmate.</span>
              </footer>
            </>
          )}
        </div>
      )}
    </main>
  )
}

function PanelContent({ panel, notes, setNotes, quizAnswer, setQuizAnswer, quizChecked, setQuizChecked, question, setQuestion, submitted, setSubmitted, dictionarySearch, setDictionarySearch, filteredDictionary, filteredCourses }: {
  panel: LearnPanelKey
  notes: string
  setNotes: (value: string) => void
  quizAnswer: string
  setQuizAnswer: (value: string) => void
  quizChecked: boolean
  setQuizChecked: (value: boolean) => void
  question: string
  setQuestion: (value: string) => void
  submitted: boolean
  setSubmitted: (value: boolean) => void
  dictionarySearch: string
  setDictionarySearch: (value: string) => void
  filteredDictionary: string[][]
  filteredCourses: Course[]
}) {
  switch (panel) {
    case 'library': return <LibraryPanel panel={panel} filteredCourses={filteredCourses} />
    case 'downloads': return <DownloadsPanel />
    case 'later': return <WatchLaterPanel />
    case 'dashboard': return <DashboardPanel />
    case 'notes': return <NotesPanel notes={notes} setNotes={setNotes} />
    case 'quiz': return <QuizPanel quizAnswer={quizAnswer} setQuizAnswer={setQuizAnswer} quizChecked={quizChecked} setQuizChecked={setQuizChecked} />
    case 'dictionary': return <DictionaryPanel dictionarySearch={dictionarySearch} setDictionarySearch={setDictionarySearch} filteredDictionary={filteredDictionary} />
    case 'ask': return <AskPanel question={question} setQuestion={setQuestion} submitted={submitted} setSubmitted={setSubmitted} />
    case 'openings': return <OpeningExplorerPanel />
    case 'practice': return <PracticePanel />
    case 'daily': return <DailyLessonPanel />
    case 'achievements':
    case 'certificates': return <AchievementsPanel panel={panel} />
    case 'masterclass':
    case 'games': return <MasterclassPanel panel={panel} />
    case 'path': return <LearningPathPanel />
    default: return <PlaceholderPanel panel={panel} />
  }
}

export default LearnPage
