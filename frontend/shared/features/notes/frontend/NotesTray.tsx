import { useState } from 'react'
import { Plus, Send, X, Smile } from 'lucide-react'

import './NotesTray.css'

type Note = {
  id: string
  author: string
  avatar?: string
  body: string
  audience: 'mutuals' | 'close_friends' | 'custom'
  createdAt: number
  expiresAt: number
}

const NOTE_MAX = 60
const TWENTY_FOUR_H = 24 * 60 * 60 * 1000

const initialNotes: Note[] = [
  { id: 'n1', author: 'You', body: 'Working on CheckmaîtréX today.', audience: 'mutuals', createdAt: Date.now() - 1000 * 60 * 30, expiresAt: Date.now() + TWENTY_FOUR_H },
  { id: 'n2', author: 'Alex', body: 'Bullet time! ♟️', audience: 'mutuals', createdAt: Date.now() - 1000 * 60 * 60, expiresAt: Date.now() + TWENTY_FOUR_H },
  { id: 'n3', author: 'Sam', body: 'New opening prep.', audience: 'close_friends', createdAt: Date.now() - 1000 * 60 * 90, expiresAt: Date.now() + TWENTY_FOUR_H },
]

function timeAgo(ts: number) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h`
}

export default function NotesTray() {
  const [notes, setNotes] = useState<Note[]>(initialNotes)
  const [composerOpen, setComposerOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [audience, setAudience] = useState<Note['audience']>('mutuals')
  const [replyOpen, setReplyOpen] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  const myNote = notes.find((n) => n.author === 'You')

  const submitNote = () => {
    const body = draft.trim()
    if (!body) return
    const now = Date.now()
    const newNote: Note = {
      id: `n-${now}`,
      author: 'You',
      body,
      audience,
      createdAt: now,
      expiresAt: now + TWENTY_FOUR_H,
    }
    setNotes((prev) => [newNote, ...prev.filter((n) => n.author !== 'You')])
    setDraft('')
    setComposerOpen(false)
  }

  const deleteMine = () => {
    setNotes((prev) => prev.filter((n) => n.author !== 'You'))
  }

  const sendReply = () => {
    if (!replyText.trim()) return
    setReplyText('')
    setReplyOpen(null)
  }

  const now = Date.now()
  const visibleNotes = notes.filter((n) => n.expiresAt > now)

  return (
    <section className="cx-notes-tray" aria-label="Notes">
      <div className="cx-notes-tray-header">
        <strong>Notes</strong>
        <span className="cx-notes-tray-hint">Disappears in 24h</span>
      </div>

      <div className="cx-notes-tray-scroll" role="list">
        {/* Current user first */}
        <button
          type="button"
          className="cx-note-avatar cx-note-avatar--me"
          onClick={() => (myNote ? setComposerOpen(true) : setComposerOpen(true))}
          aria-label="Leave a note"
        >
          <span className="cx-note-avatar-ring">
            {myNote ? (
              <span className="cx-note-bubble-above">{myNote.body}</span>
            ) : (
              <span className="cx-note-bubble-above cx-note-bubble--empty">Leave a note</span>
            )}
            <span className="cx-note-avatar-circle">
              <Plus size={18} />
            </span>
          </span>
          <span className="cx-note-avatar-name">You</span>
        </button>

        {visibleNotes
          .filter((n) => n.author !== 'You')
          .map((note) => (
            <button
              type="button"
              key={note.id}
              className="cx-note-avatar"
              onClick={() => setReplyOpen(note.id)}
              aria-label={`View note from ${note.author}`}
            >
              <span className="cx-note-avatar-ring">
                <span className="cx-note-bubble-above">{note.body}</span>
                <span className="cx-note-avatar-circle">{note.author[0]}</span>
              </span>
              <span className="cx-note-avatar-name">{note.author}</span>
              <span className="cx-note-time">{timeAgo(note.createdAt)}</span>
            </button>
          ))}
      </div>

      {composerOpen && (
        <div className="cx-note-sheet" role="dialog" aria-label="Compose note">
          <div className="cx-note-sheet-header">
            <strong>Leave a note</strong>
            <button type="button" onClick={() => setComposerOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, NOTE_MAX))}
            placeholder="Share a quick thought..."
            maxLength={NOTE_MAX}
            rows={2}
          />
          <div className="cx-note-sheet-footer">
            <select value={audience} onChange={(e) => setAudience(e.target.value as Note['audience'])}>
              <option value="mutuals">Mutuals</option>
              <option value="close_friends">Close friends</option>
              <option value="custom">Custom</option>
            </select>
            <span>{draft.length}/{NOTE_MAX}</span>
            <div className="cx-note-sheet-actions">
              {myNote && (
                <button type="button" className="cx-note-delete" onClick={deleteMine}>
                  Delete
                </button>
              )}
              <button type="button" className="cx-note-send" onClick={submitNote} disabled={!draft.trim()}>
                <Send size={14} /> Share
              </button>
            </div>
          </div>
        </div>
      )}

      {replyOpen && (
        <div className="cx-note-sheet" role="dialog" aria-label="Reply to note">
          <div className="cx-note-sheet-header">
            <strong>Reply</strong>
            <button type="button" onClick={() => setReplyOpen(null)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <p className="cx-note-reply-target">
            {visibleNotes.find((n) => n.id === replyOpen)?.body}
          </p>
          <div className="cx-note-reactions">
            {['❤️', '😂', '😮', '😢', '🔥', '👏'].map((emoji) => (
              <button key={emoji} type="button" onClick={() => sendReply()}>
                {emoji}
              </button>
            ))}
          </div>
          <div className="cx-note-reply-composer">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Send a message..."
            />
            <button type="button" onClick={() => sendReply()} disabled={!replyText.trim()}>
              <Send size={14} />
            </button>
          </div>
          <small className="cx-note-reply-hint">
            <Smile size={12} /> Replying opens a DM thread.
          </small>
        </div>
      )}
    </section>
  )
}
