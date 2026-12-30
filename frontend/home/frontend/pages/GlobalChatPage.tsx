import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronRight,
  Flame,
  Globe,
  Hash,
  Info,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  chatChannels,
  initialChatMessages,
  totalOnline,
} from '../data/globalChat'
import type { ChatMessage } from '../data/globalChat'
import '../styles/GlobalChatPage.css'

const quickReplies = ['Good game!', 'Rematch?', 'Nice tactic', 'Anyone for 10+0?']

const trendingTopics = [
  '#SicilianDefense',
  '#EndgameTechnique',
  '#BlitzArena',
  '#Chess960',
  '#RapidOpen',
]

const channelRules = [
  {
    icon: ShieldCheck,
    title: 'Be respectful',
    detail: 'Keep trash talk friendly and on the board.',
  },
  {
    icon: Info,
    title: 'No spam or links',
    detail: 'Share games and studies, not ads or invites.',
  },
  {
    icon: Flame,
    title: 'Play fair',
    detail: 'No engine hints or cheating talk.',
  },
]

function GlobalChatPage() {
  const navigate = useNavigate()

  const [activeChannelId, setActiveChannelId] = useState(chatChannels[0].id)
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(
    initialChatMessages,
  )
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [showMembers, setShowMembers] = useState(false)

  const messagesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const activeChannel =
    chatChannels.find((channel) => channel.id === activeChannelId) ??
    chatChannels[0]
  const activeMessages = messages[activeChannel.id] ?? []

  const filteredChannels = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return chatChannels
    return chatChannels.filter(
      (channel) =>
        channel.name.toLowerCase().includes(query) ||
        channel.topic.toLowerCase().includes(query),
    )
  }, [search])

  const members = useMemo(() => {
    const seen = new Map<
      string,
      { author: string; initials: string; color: string; flag?: string; rating?: number }
    >()
    chatChannels.forEach((channel) => {
      ;(messages[channel.id] ?? []).forEach((message) => {
        if (message.self || seen.has(message.author)) return
        seen.set(message.author, {
          author: message.author,
          initials: message.initials,
          color: message.color,
          flag: message.flag,
          rating: message.rating,
        })
      })
    })
    return Array.from(seen.values()).sort(
      (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    )
  }, [messages])

  const activeMembers = Array.from(
    new Map(
      activeMessages
        .filter((message) => !message.self)
        .map((message) => [
          message.initials,
          { initials: message.initials, color: message.color },
        ]),
    ).values(),
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const container = messagesRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [activeChannelId, activeMessages.length])

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return

    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

    setMessages((current) => ({
      ...current,
      [activeChannel.id]: [
        ...(current[activeChannel.id] ?? []),
        {
          id: `self-${Date.now()}`,
          author: 'Player Name',
          initials: 'PN',
          color: '#d9b45b',
          time,
          text,
          self: true,
        },
      ],
    }))
    setDraft('')
    inputRef.current?.focus()
  }

  return (
    <main className="cx-gcp-page">
      <header className="cx-gcp-header">
        <button
          type="button"
          className="cx-gcp-back"
          onClick={() => navigate('/home')}
          aria-label="Back to Home"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="cx-gcp-header-title">
          <span className="cx-gcp-header-orb" aria-hidden="true">
            <Globe size={18} />
            <i className="cx-gcp-pulse-dot" />
          </span>
          <div>
            <span className="cx-gcp-eyebrow">GLOBAL CHAT · LIVE</span>
            <h1>Chess Community Hub</h1>
          </div>
        </div>

        <div className="cx-gcp-header-meta">
          <span className="cx-gcp-online">
            <i />
            {totalOnline.toLocaleString()} online
          </span>
        </div>
      </header>

      <div className="cx-gcp-shell">
        <aside className="cx-gcp-rail" aria-label="Channels">
          <div className="cx-gcp-rail-head">
            <span className="cx-gcp-rail-label">CHANNELS</span>
            <label className="cx-gcp-search">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a channel"
                aria-label="Find a channel"
              />
            </label>
          </div>

          <nav className="cx-gcp-channels" aria-label="Global Chat channels">
            {filteredChannels.map((channel) => {
              const Icon = channel.icon
              const isActive = channel.id === activeChannelId

              return (
                <button
                  type="button"
                  key={channel.id}
                  className={`cx-gcp-channel ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveChannelId(channel.id)}
                  aria-current={isActive}
                >
                  <span className="cx-gcp-channel-icon">
                    <Icon size={16} />
                  </span>
                  <span className="cx-gcp-channel-copy">
                    <strong>{channel.name}</strong>
                    <small>{channel.topic}</small>
                  </span>
                  <span className="cx-gcp-channel-count">
                    {channel.online.toLocaleString()}
                  </span>
                </button>
              )
            })}
            {filteredChannels.length === 0 && (
              <p className="cx-gcp-rail-empty">
                No channel matches “{search}”.
              </p>
            )}
          </nav>

          <div className="cx-gcp-rail-foot">
            <ShieldCheck size={14} />
            <span>Be kind. Play fair. Have fun.</span>
          </div>
        </aside>

        <section className="cx-gcp-main" aria-label={activeChannel.name}>
          <div className="cx-gcp-channel-bar">
            <div className="cx-gcp-channel-bar-copy">
              <span className="cx-gcp-channel-hash">
                <Hash size={17} />
              </span>
              <div>
                <strong>{activeChannel.name}</strong>
                <small>{activeChannel.topic}</small>
              </div>
            </div>

            <div className="cx-gcp-channel-bar-meta">
              <div
                className="cx-gcp-avatars"
                aria-label={`${activeMembers.length} recent members`}
              >
                {activeMembers.slice(0, 4).map((member) => (
                  <span key={member.initials} style={{ background: member.color }}>
                    {member.initials}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="cx-gcp-members-toggle"
                onClick={() => setShowMembers((value) => !value)}
                aria-expanded={showMembers}
              >
                <Users size={14} />
                {activeChannel.online.toLocaleString()} in channel
              </button>
            </div>
          </div>

          {showMembers && (
            <div className="cx-gcp-inline-members" aria-label="Members in channel">
              {members.slice(0, 8).map((member, index) => (
                <span key={member.author} className="cx-gcp-member-chip">
                  <i
                    className="cx-gcp-member-avatar"
                    style={{ background: member.color }}
                  >
                    {member.initials}
                  </i>
                  <span>
                    <strong>
                      {member.flag ? `${member.flag} ` : ''}
                      {member.author}
                    </strong>
                    <small>
                      {member.rating ? `${member.rating} rating` : 'Member'}
                      {index < 4 ? ' · online' : ''}
                    </small>
                  </span>
                </span>
              ))}
            </div>
          )}

          <div
            className="cx-gcp-messages"
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-label={`Messages in ${activeChannel.name}`}
          >
            <div className="cx-gcp-intro">
              <span className="cx-gcp-intro-orb" aria-hidden="true">
                <MessageCircle size={20} />
              </span>
              <div>
                <strong>Welcome to #{activeChannel.name}</strong>
                <p>
                  {activeChannel.topic}. Messages in this preview stay on this
                  device.
                </p>
              </div>
            </div>

            <div className="cx-gcp-day-divider">
              <span>Today</span>
            </div>

            {activeMessages.map((message) => (
              <article
                className={`cx-gcp-message ${message.self ? 'self' : ''}`}
                key={message.id}
              >
                <span
                  className="cx-gcp-avatar"
                  style={{ background: message.color }}
                  aria-hidden="true"
                >
                  {message.initials}
                </span>

                <div className="cx-gcp-message-body">
                  <div className="cx-gcp-message-meta">
                    <strong>{message.author}</strong>
                    {message.flag && <span>{message.flag}</span>}
                    {message.rating && (
                      <span className="cx-gcp-rating">{message.rating}</span>
                    )}
                    {message.self && (
                      <span className="cx-gcp-self-tag">You</span>
                    )}
                    <time>{message.time}</time>
                  </div>
                  <p>{message.text}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="cx-gcp-quick">
            {quickReplies.map((reply) => (
              <button
                type="button"
                key={reply}
                onClick={() => {
                  setDraft(reply)
                  inputRef.current?.focus()
                }}
              >
                {reply}
              </button>
            ))}
          </div>

          <form className="cx-gcp-composer" onSubmit={handleSend}>
            <span className="cx-gcp-composer-mark" aria-hidden="true">
              ♟
            </span>
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`Message #${activeChannel.name}`}
              aria-label="Message Global Chat"
              maxLength={280}
            />
            <span className="cx-gcp-counter" aria-hidden="true">
              {draft.length}/280
            </span>
            <button type="submit" disabled={!draft.trim()}>
              <Send size={15} />
              <span>Send</span>
            </button>
          </form>
        </section>

        <aside className="cx-gcp-side" aria-label="Community information">
          <section className="cx-gcp-side-card">
            <div className="cx-gcp-side-heading">
              <div>
                <span className="cx-gcp-rail-label">COMMUNITY</span>
                <h2>Online now</h2>
              </div>
              <span className="cx-gcp-side-count">{members.length}</span>
            </div>

            <ul className="cx-gcp-member-list">
              {members.slice(0, 6).map((member, index) => (
                <li key={member.author}>
                  <span
                    className="cx-gcp-member-avatar"
                    style={{ background: member.color }}
                  >
                    {member.initials}
                  </span>
                  <div>
                    <strong>
                      {member.flag ? `${member.flag} ` : ''}
                      {member.author}
                    </strong>
                    <small>
                      {member.rating ? `${member.rating} rating` : 'Member'}
                    </small>
                  </div>
                  <i
                    className={`cx-gcp-status-dot ${
                      index < 4 ? 'online' : ''
                    }`}
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>
          </section>

          <section className="cx-gcp-side-card">
            <div className="cx-gcp-side-heading">
              <div>
                <span className="cx-gcp-rail-label">DISCOVER</span>
                <h2>Trending topics</h2>
              </div>
              <Sparkles size={17} />
            </div>

            <div className="cx-gcp-topics">
              {trendingTopics.map((topic) => (
                <button
                  type="button"
                  key={topic}
                  onClick={() => {
                    setDraft(`Let's talk about ${topic} `)
                    inputRef.current?.focus()
                  }}
                >
                  {topic}
                  <ChevronRight size={12} />
                </button>
              ))}
            </div>
          </section>

          <section className="cx-gcp-side-card">
            <div className="cx-gcp-side-heading">
              <div>
                <span className="cx-gcp-rail-label">HOUSE RULES</span>
                <h2>Keep chat healthy</h2>
              </div>
              <ShieldCheck size={17} />
            </div>

            <ul className="cx-gcp-rules">
              {channelRules.map((rule) => {
                const Icon = rule.icon
                return (
                  <li key={rule.title}>
                    <span className="cx-gcp-rule-icon">
                      <Icon size={15} />
                    </span>
                    <div>
                      <strong>{rule.title}</strong>
                      <small>{rule.detail}</small>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </aside>
      </div>

      <footer className="cx-gcp-foot">
        <span>
          <ShieldCheck size={13} />
          Community chat preview · be respectful and play fair.
        </span>
        <span>Sample messages stay on this device.</span>
      </footer>
    </main>
  )
}

export default GlobalChatPage
