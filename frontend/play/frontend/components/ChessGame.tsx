import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Chess, Color, PieceSymbol } from 'chess.js'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Flag,
  Lightbulb,
  Menu,
  MessageCircle,
  RotateCcw,
  Scale,
  Share2,
  Star,
  Undo2,
  X,
  Zap,
} from 'lucide-react'

import ChessBoard from '../../../shared/components/chess/ChessBoard'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import type { BoardTheme } from '../../../shared/components/chess/ChessBoard'
import {
  capturedPieces,
  chooseComputerMove,
  createGame,
  gameFromPgn,
  gameToPgn,
  getStatus,
  isSquareString,
  legalMovesFrom,
  materialBalance,
  requiresPromotion,
  tryApplyMove,
} from '../../../shared/chess/engine'
import {
  crossCheckLegalMoves,
  loadRustWasm,
} from '../../../shared/chess/wasmAdapter'
import GlassButton from '../../../shared/components/glass/GlassButton'

import GlassModal from '../../../shared/components/glass/GlassModal'
import GlassPlayerCard from '../../../shared/components/glass/GlassPlayerCard'
import GlassToggle from '../../../shared/components/glass/GlassToggle'
import LiquidGlassSurface from '../../../shared/components/glass/LiquidGlassSurface'
import {
  repository,
  type StoredGame,
} from '../../../shared/data/repository'
import '../styles/ChessGame.css'

export type GameMode = 'local' | 'computer' | 'analysis'

/**
 * Short synthesized wood-block click for moves/captures.
 * Honors the Settings → Sound effects preference (cx-sound).
 * AudioContext is created lazily inside the move gesture, so it
 * never trips autoplay policies; any failure is silently ignored.
 */
let sharedAudioContext: AudioContext | null = null
function playMoveSound(captured: boolean) {
  try {
    if (window.localStorage.getItem('cx-sound') === 'off') return
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctor) return
    sharedAudioContext ??= new Ctor()
    const ctx = sharedAudioContext
    if (ctx.state === 'suspended') void ctx.resume()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const now = ctx.currentTime
    osc.type = 'sine'
    osc.frequency.setValueAtTime(captured ? 520 : 380, now)
    osc.frequency.exponentialRampToValueAtTime(captured ? 240 : 180, now + 0.07)
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.1)
  } catch {
    // Sound is decorative; never let it break a move.
  }
}

type Props = {
  mode: GameMode
  title: string
  initialFen?: string
  playerColor?: Color
  difficulty?: 1 | 2 | 3
  botName?: string
  variantNotice?: string
  backPath?: string
  backLabel?: string
  timeControlParam?: string
}

type TimeControl = { id: string; label: string; baseMs: number; incrementMs: number }

function makeControl(label: string): TimeControl {
  if (label === 'none') {
    return { id: 'none', label: 'No clock', baseMs: 0, incrementMs: 0 }
  }
  const [minutes, seconds] = label.split('+').map(Number)
  return {
    id: label,
    label,
    baseMs: minutes * 60_000,
    incrementMs: (seconds ?? 0) * 1000,
  }
}

const TIME_CONTROLS: TimeControl[] = [
  makeControl('none'),
  ...['1+0', '1+1', '2+1', '3+0', '3+1', '3+2', '5+0', '5+1', '10+0', '10+1', '15+0', '15+1', '30+0'].map(
    makeControl,
  ),
]

const GLYPHS: Record<Color, Record<PieceSymbol, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}
const PROMOTION_PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n']

function parseTimeControlId(id: string): TimeControl {
  return TIME_CONTROLS.find((c) => c.id === id) ?? TIME_CONTROLS[4]
}

function formatClock(ms: number): string {
  if (ms < 10000) {
    const totalCs = Math.max(0, Math.floor(ms / 10))
    const minutes = Math.floor(totalCs / 6000)
    const seconds = Math.floor((totalCs % 6000) / 100)
    const cs = totalCs % 100
    return `${minutes}:${String(seconds).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
  }
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function appendStoredGame(record: StoredGame) {
  // Persistence goes through the shared versioned repository (same
  // storage key as earlier builds, so existing games are preserved).
  repository().saveGame(record)
}

function ChessGame({
  mode,
  initialFen,
  playerColor = 'w',
  difficulty = 2,
  botName,
  variantNotice,
  backPath = '/play',
  backLabel = 'Back to Play',
  timeControlParam,
}: Props) {
  const navigate = useNavigate()
  const gameRef = useRef<Chess>(createGame(initialFen))
  const boardMenuRef = useRef<HTMLDivElement>(null)
  const boardActionsRef = useRef<HTMLDivElement>(null)
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)

  const [selected, setSelected] = useState<string | null>(null)
  const [orientation, setOrientation] = useState<Color>(playerColor)
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string
    to: string
  } | null>(null)
  const [snapshots, setSnapshots] = useState<string[]>([
    gameRef.current.fen(),
  ])
  const [viewIndex, setViewIndex] = useState<number | null>(null)
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  )
  const [resignedBy, setResignedBy] = useState<Color | null>(null)
  const [timeoutLoser, setTimeoutLoser] = useState<Color | null>(null)
  const [drawOfferedBy, setDrawOfferedBy] = useState<Color | null>(null)
  const [acceptedDraw, setAcceptedDraw] = useState(false)
  const [message, setMessage] = useState('')
  const [boardTheme, setBoardTheme] = useState<BoardTheme>(() => {
    try {
      const saved = window.localStorage.getItem('cx-board-theme')
      return saved === 'midnight' || saved === 'forest' || saved === 'classic'
        ? saved
        : 'classic'
    } catch {
      return 'classic'
    }
  })
  const [showCoordinates, setShowCoordinates] = useState(true)
  const [boardMenuOpen, setBoardMenuOpen] = useState(false)
  const [resignArmed, setResignArmed] = useState(false)
  const [showGameOverModal, setShowGameOverModal] = useState(false)
  const [showGameStartAnimation, setShowGameStartAnimation] = useState(true)
  const [boardReady, setBoardReady] = useState(false)
  const [boardDimensions, setBoardDimensions] = useState<{ width: number; height: number } | null>(null)
  const [startAnimationTick, setStartAnimationTick] = useState(0)
  const boardWrapperRef = useRef<HTMLDivElement>(null)
  const startAnimationStartedAtRef = useRef<number>(Date.now())
  const startAnimationTimerRef = useRef<number | null>(null)

  const clearStartAnimationTimer = () => {
    if (startAnimationTimerRef.current !== null) {
      window.clearTimeout(startAnimationTimerRef.current)
      startAnimationTimerRef.current = null
    }
  }

  const playStartAnimation = () => {
    clearStartAnimationTimer()
    startAnimationStartedAtRef.current = Date.now()
    setStartAnimationTick((v) => v + 1)
    setShowGameStartAnimation(true)
  }

  const interruptStartAnimation = () => {
    if (!showGameStartAnimation) return
    const elapsed = Date.now() - startAnimationStartedAtRef.current
    const remaining = Math.max(0, 700 - elapsed)
    clearStartAnimationTimer()
    startAnimationTimerRef.current = window.setTimeout(() => {
      startAnimationTimerRef.current = null
      setShowGameStartAnimation(false)
    }, remaining)
  }
  const defaultControlId = (() => {
    if (timeControlParam === 'No Timer') return 'none'
    if (
      timeControlParam &&
      TIME_CONTROLS.some((c) => c.id === timeControlParam)
    ) {
      return timeControlParam
    }
    return mode === 'analysis' ? 'none' : '10+0'
  })()
  const [timeControlId, setTimeControlId] = useState(defaultControlId)
  const control = parseTimeControlId(timeControlId)
  const [clocks, setClocks] = useState<Record<Color, number>>({
    w: parseTimeControlId(defaultControlId).baseMs,
    b: parseTimeControlId(defaultControlId).baseMs,
  })
  const savedResultRef = useRef<string | null>(null)
  const [wasmStatus, setWasmStatus] = useState(
    'Rules engine: chess.js · Rust/WASM check pending…',
  )

  // Load the Rust/WASM core (best-effort) and cross-verify its legal-move
  // generation against chess.js for the starting position. The UI reports
  // the outcome honestly; gameplay always continues on chess.js rules.
  useEffect(() => {
    let cancelled = false
    loadRustWasm()
      .then((loaded) => {
        if (cancelled) return
        if (loaded.status !== 'loaded') {
          setWasmStatus(
            `Rules engine: chess.js fallback · Rust/WASM unavailable (${loaded.error})`,
          )
          return
        }
        try {
          const check = crossCheckLegalMoves(gameRef.current.fen())
          setWasmStatus(
            check.match
              ? `Rules engine: Rust/WASM v${loaded.version} verified · ${check.rustCount} legal moves match chess.js`
              : `Rules engine: chess.js (Rust/WASM v${loaded.version} loaded but move sets differ: Rust ${check.rustCount} vs chess.js ${check.chessJsCount})`,
          )
        } catch (error) {
          setWasmStatus(
            `Rules engine: chess.js fallback · Rust/WASM check failed (${error instanceof Error ? error.message : 'unknown error'})`,
          )
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWasmStatus('Rules engine: chess.js fallback · Rust/WASM unavailable')
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Auto-disarm resign after 3s.
  useEffect(() => {
    if (!resignArmed) return
    const t = window.setTimeout(() => setResignArmed(false), 3000)
    return () => window.clearTimeout(t)
  }, [resignArmed])

  // Disarm resign on outside click.
  useEffect(() => {
    if (!resignArmed) return
    const handler = (e: MouseEvent) => {
      const btn = document.querySelector('.cx-game-board-action-resign')
      if (btn && btn.contains(e.target as Node)) return
      setResignArmed(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [resignArmed])
  // Close board menu when clicking outside.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!boardMenuOpen) return
      const menuEl = boardMenuRef.current
      const actionsEl = boardActionsRef.current
      const insideMenu = menuEl && menuEl.contains(event.target as Node)
      const insideActions = actionsEl && actionsEl.contains(event.target as Node)
      if (!insideMenu && !insideActions) {
        setBoardMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [boardMenuOpen])

  const liveGame = gameRef.current
  const liveStatus = getStatus(liveGame)
  const historyVerbose = liveGame.history({ verbose: true })

  const result = useMemo(() => {
    if (resignedBy) {
      return { value: resignedBy === 'w' ? '0-1' : '1-0', reason: 'Resignation' }
    }
    if (timeoutLoser) {
      return { value: timeoutLoser === 'w' ? '0-1' : '1-0', reason: 'Timeout' }
    }
    if (acceptedDraw) {
      return { value: '1/2-1/2', reason: 'Draw agreed' }
    }
    if (liveStatus.result) {
      return { value: liveStatus.result, reason: liveStatus.resultReason ?? '' }
    }
    return null
  }, [resignedBy, timeoutLoser, acceptedDraw, liveStatus.result, liveStatus.resultReason])
  const isOver = result !== null

  // Show game-over modal when game ends.
  useEffect(() => {
    if (isOver && result) {
      setShowGameOverModal(true)
    } else {
      setShowGameOverModal(false)
    }
  }, [isOver, result])

  // Game-start animation timing: hide once the board is ready and the
  // 2.5s minimum has elapsed; 8s hard fallback if the board never reports.
  useEffect(() => {
    if (!boardReady || !showGameStartAnimation) return
    const elapsed = Date.now() - startAnimationStartedAtRef.current
    const remaining = Math.max(0, 2500 - elapsed)
    const timer = window.setTimeout(() => {
      setShowGameStartAnimation(false)
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [boardReady, showGameStartAnimation, startAnimationTick])

  useEffect(() => {
    if (!showGameStartAnimation) return
    const timer = window.setTimeout(() => setShowGameStartAnimation(false), 8000)
    return () => window.clearTimeout(timer)
  }, [showGameStartAnimation, startAnimationTick])

  // Clear a pending user-interaction dismiss on unmount.
  useEffect(() => {
    return () => clearStartAnimationTimer()
  }, [])

  // ResizeObserver to measure actual board dimensions
  useEffect(() => {
    const boardWrapper = boardWrapperRef.current
    if (!boardWrapper) return

    // Find the actual board frame element
    const findBoardFrame = () => boardWrapper.querySelector('.cx-board-frame') as HTMLElement | null

    const observeBoard = (boardFrame: HTMLElement) => {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          // Use getBoundingClientRect to include padding/border
          const rect = entry.target.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            setBoardDimensions({ width: rect.width, height: rect.height })
            setBoardReady(true)
          }
        }
      })
      observer.observe(boardFrame)

      const rect = boardFrame.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setBoardDimensions({ width: rect.width, height: rect.height })
        setBoardReady(true)
      }

      return observer
    }

    let observer: ResizeObserver | null = null

    // Try immediately
    const boardFrame = findBoardFrame()
    if (boardFrame) {
      observer = observeBoard(boardFrame)
    } else {
      // Wait for board to render
      const pollTimer = window.setInterval(() => {
        const bf = findBoardFrame()
        if (bf) {
          window.clearInterval(pollTimer)
          observer = observeBoard(bf)
        }
      }, 50)
      // Clean up poll timer on unmount
      const cleanup = () => {
        window.clearInterval(pollTimer)
        if (observer) observer.disconnect()
      }
      return cleanup
    }

    return () => {
      if (observer) observer.disconnect()
    }
  }, [])

  const displayGame = useMemo(
    () =>
      viewIndex === null ? liveGame : createGame(snapshots[viewIndex]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viewIndex, snapshots, liveGame.fen()],
  )

  const legalTargets =
    selected && viewIndex === null ? legalMovesFrom(liveGame, selected) : []

  const canInteract =
    viewIndex === null &&
    !isOver &&
    pendingPromotion === null &&
    (mode !== 'computer' || liveGame.turn() === playerColor)

  const captured = capturedPieces(liveGame)
  const material = materialBalance(liveGame)

  function resetClocks(id: string) {
    const parsed = parseTimeControlId(id)
    setClocks({ w: parsed.baseMs, b: parsed.baseMs })
  }

  function doMove(from: string, to: string, promotion?: PieceSymbol): boolean {
    const applied = tryApplyMove(liveGame, { from, to, promotion })
    if (!applied.ok) {
      setMessage(applied.error)
      return false
    }
    if (control.incrementMs > 0) {
      setClocks((prev) => ({
        ...prev,
        [applied.move.color]: prev[applied.move.color] + control.incrementMs,
      }))
    }
    setSnapshots((prev) => [...prev, liveGame.fen()])
    setLastMove({ from, to })
    setSelected(null)
    setPendingPromotion(null)
    setDrawOfferedBy(null)
    setMessage('')
    playMoveSound(applied.move.captured !== undefined)
    bump()
    return true
  }

  function handleSquareClick(square: string) {
    if (pendingPromotion) return
    if (viewIndex !== null) {
      setMessage('Viewing an earlier position. Press “Live” to continue playing.')
      return
    }
    if (!canInteract) return
    interruptStartAnimation()

    if (selected) {
      const targets = legalMovesFrom(liveGame, selected)
      if (targets.some((m) => m.to === square)) {
        if (requiresPromotion(liveGame, selected, square)) {
          setPendingPromotion({ from: selected, to: square })
          return
        }
        doMove(selected, square)
        return
      }
    }

    if (!isSquareString(square)) return
    const piece = liveGame.get(square)
    if (piece && piece.color === liveGame.turn()) {
      setSelected(square === selected ? null : square)
    } else {
      setSelected(null)
    }
  }

  function handleDrop(from: string, to: string) {
    if (!canInteract || pendingPromotion) return
    interruptStartAnimation()
    if (requiresPromotion(liveGame, from, to)) {
      setPendingPromotion({ from, to })
      return
    }
    doMove(from, to)
  }

  // Computer reply (local heuristic search; clearly not a rated engine).
  useEffect(() => {
    if (mode !== 'computer' || isOver || viewIndex !== null) return
    if (liveGame.turn() === playerColor) return
    const fen = liveGame.fen()
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(fen, difficulty)
      if (move) doMove(move.from, move.to, move.promotion)
    }, 450)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, isOver, viewIndex, liveGame.fen(), playerColor, difficulty])

  // Clock ticking. Interval-based (not animation-frame based).
  useEffect(() => {
    if (control.id === 'none' || isOver || viewIndex !== null) return
    if (historyVerbose.length === 0) return
    const id = window.setInterval(() => {
      const turn = gameRef.current.turn()
      setClocks((prev) => ({
        ...prev,
        [turn]: Math.max(0, prev[turn] - 100),
      }))
    }, 100)
    return () => window.clearInterval(id)
  }, [control.id, isOver, viewIndex, historyVerbose.length])

  useEffect(() => {
    if (control.id === 'none' || isOver) return
    if (clocks.w <= 0 && historyVerbose.length > 0) setTimeoutLoser('w')
    else if (clocks.b <= 0 && historyVerbose.length > 0) setTimeoutLoser('b')
  }, [clocks, control.id, isOver, historyVerbose.length])

  // Persist a finished game to local history exactly once per result.
  const overKey = result ? `${liveGame.fen()}|${result.value}|${result.reason}` : null
  useEffect(() => {
    if (!overKey || savedResultRef.current === overKey || !result) return
    savedResultRef.current = overKey
    appendStoredGame({
      id: `${Date.now()}`,
      playedAt: new Date().toISOString(),
      mode,
      result: result.value,
      reason: result.reason,
      pgn: gameToPgn(liveGame),
      fen: liveGame.fen(),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overKey])

  function restart() {
    gameRef.current = createGame(initialFen)
    setSnapshots([gameRef.current.fen()])
    setViewIndex(null)
    setSelected(null)
    setPendingPromotion(null)
    setLastMove(null)
    setResignedBy(null)
    setTimeoutLoser(null)
    setDrawOfferedBy(null)
    setAcceptedDraw(false)
    setMessage('')
    savedResultRef.current = null
    resetClocks(timeControlId)
    playStartAnimation()
    bump()
  }

  function undo() {
    const length = gameRef.current.history().length
    if (length === 0) return
    const plies = mode === 'computer' ? Math.min(2, length) : 1
    for (let i = 0; i < plies; i++) gameRef.current.undo()
    setSnapshots((prev) => prev.slice(0, prev.length - plies))
    setResignedBy(null)
    setTimeoutLoser(null)
    setAcceptedDraw(false)
    setDrawOfferedBy(null)
    setLastMove(null)
    setSelected(null)
    setViewIndex(null)
    savedResultRef.current = null
    setMessage('Move undone.')
    bump()
  }

  function suggestMove() {
    const move = chooseComputerMove(liveGame.fen(), 3)
    if (!move) {
      setMessage('No legal move to suggest in this position.')
      return
    }
    setSelected(move.from)
    setMessage(
      `Heuristic suggestion: ${move.san} (material search, depth 3 — not an engine evaluation).`,
    )
  }

  function offerDraw() {
    if (isOver) return
    if (mode === 'computer') {
      if (Math.abs(material) <= 0.5) {
        setAcceptedDraw(true)
        setMessage('The computer accepts your draw offer.')
      } else {
        setMessage('The computer declines the draw offer.')
      }
      return
    }
    setDrawOfferedBy(liveGame.turn())
  }

  function importPosition(text: string, kind: 'fen' | 'pgn') {
    try {
      const game =
        kind === 'fen' ? createGame(text.trim()) : gameFromPgn(text.trim())
      gameRef.current = game
      setSnapshots([game.fen()])
      setViewIndex(null)
      setSelected(null)
      setPendingPromotion(null)
      setLastMove(null)
      setResignedBy(null)
      setTimeoutLoser(null)
      setDrawOfferedBy(null)
      setAcceptedDraw(false)
      savedResultRef.current = null
      setMessage(kind === 'fen' ? 'Position loaded from FEN.' : 'Game loaded from PGN.')
      bump()
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Could not load ${kind.toUpperCase()}: ${error.message}`
          : `Could not load ${kind.toUpperCase()}.`,
      )
    }
  }

  const [importText, setImportText] = useState('')

  function downloadPgn() {
    const blob = new Blob([gameToPgn(liveGame)], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'checkmaitrex-game.pgn'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function copyFen() {
    try {
      await navigator.clipboard.writeText(liveGame.fen())
      setMessage('FEN copied to clipboard.')
    } catch {
      setMessage('Clipboard unavailable. Use Export PGN instead.')
    }
  }

  function nameFor(color: Color): string {
    if (mode === 'computer') {
      return color === playerColor ? 'You' : (botName ?? 'Computer')
    }
    return color === 'w' ? 'White' : 'Black'
  }

  const topColor: Color = orientation === 'w' ? 'b' : 'w'
  const bottomColor: Color = orientation
  const capturedByTop = topColor === 'w' ? captured.byWhite : captured.byBlack
  const materialEdge = topColor === 'w' ? material : -material

  const statusText = result
    ? `${result.value} · ${result.reason}`
    : viewIndex !== null
      ? `Viewing move ${viewIndex} of ${historyVerbose.length} — press Live to continue`
      : `${nameFor(liveStatus.turn)} to move${liveStatus.inCheck ? ' — check!' : ''}`

  const moveButtons: Array<{ index: number; san: string }> =
    historyVerbose.map((m, i) => ({ index: i + 1, san: m.san }))

  return (
    <main className="cx-game-page">
      <header className="cx-game-header">
        <GlassButton onClick={() => navigate(backPath)} aria-label={backLabel} className="cx-game-back-btn">
          <ArrowLeft size={17} />
        </GlassButton>
        <h1 className="cx-game-header-title">
          {(() => {
            const id = timeControlId
            const format =
              id === 'none'
                ? 'Daily'
                : id.startsWith('1') || id.startsWith('2')
                  ? 'Bullet'
                  : id.startsWith('3') || id.startsWith('5')
                    ? 'Blitz'
                    : id.startsWith('10') || id.startsWith('15')
                      ? 'Rapid'
                      : 'Classical'
            return id === 'none' ? format : `${format} | ${id.replace('+', ' + ')}`
          })()}
        </h1>
        <div className="cx-game-logo-spinner">
          <img src={checkmaitrexLogo} alt="CheckmaîtréX" />
        </div>
      </header>

      {variantNotice && (
        <p className="cx-game-notice" role="note">
          {variantNotice}
        </p>
      )}


      <div className="cx-game-layout">
        <section className="cx-game-board-column">
          <GlassPlayerCard
            name={nameFor(topColor)}
            avatarGlyph={GLYPHS[topColor].p}
            capturedGlyphs={capturedByTop.map((p) => GLYPHS[topColor][p])}
            materialEdge={materialEdge > 0 ? `+${materialEdge.toFixed(1)}` : null}
            clockText={
              control.id !== 'none' ? formatClock(clocks[topColor]) : null
            }
            clockActive={liveGame.turn() === topColor && !isOver}
          />


          <div ref={boardWrapperRef} className="cx-game-board-wrapper" style={{ position: 'relative' }}>
{showGameStartAnimation && boardDimensions && (
        <div
          className="cx-game-start-overlay"
          aria-hidden="true"
        >
          {/* Background radial glow layers */}
          <div className="cx-game-start-bg-glow" />
          <div className="cx-game-start-bg-glow cx-game-start-bg-glow-2" />

          {/* Floating particles */}
          <div className="cx-game-start-particles">
            {Array.from({ length: 20 }, (_, i) => (
              <span
                key={i}
                className="cx-game-start-particle"
                style={{
                  left: `${5 + (i * 4.7) % 90}%`,
                  top: `${10 + (i * 7.3) % 80}%`,
                  animationDelay: `${i * 0.12}s`,
                  animationDuration: `${2 + (i % 3) * 0.5}s`,
                }}
              />
            ))}
          </div>

          {/* Chess board with radial reveal */}
          <div
            className="cx-game-start-board"
            style={
              boardDimensions
                ? { width: boardDimensions.width, height: boardDimensions.height }
                : undefined
            }
          >
            <div className="cx-game-start-grid">
              {Array.from({ length: 64 }, (_, i) => (
                <span
                  key={i}
                  className={`cx-game-start-square ${(Math.floor(i / 8) + (i % 8)) % 2 === 0 ? 'light' : 'dark'}`}
                  style={{ animationDelay: `${0.3 + (Math.abs(3.5 - (i % 8)) + Math.abs(3.5 - Math.floor(i / 8))) * 0.06}s` }}
                />
              ))}
            </div>
            <div className="cx-game-start-pieces">
              <span className="cx-game-start-piece cx-game-start-piece-w" style={{ animationDelay: '1.2s' }}>♔</span>
              <span className="cx-game-start-piece cx-game-start-piece-b" style={{ animationDelay: '1.5s' }}>♚</span>
            </div>
            <div className="cx-game-start-board-border" />
          </div>

          {/* Logo reveal */}
          <div className="cx-game-start-logo">
            <span className="cx-game-start-title">
              {'CheckmaîtréX'.split('').map((char, i) => (
                <span
                  key={i}
                  className="cx-game-start-letter"
                  style={{ animationDelay: `${1.4 + i * 0.05}s` }}
                >
                  {char}
                </span>
              ))}
            </span>
            <span className="cx-game-start-subtitle">Calculate. Conquer. Checkmate.</span>
          </div>

          {/* Bottom accent line */}
          <div className="cx-game-start-accent-line" />
        </div>
      )}
            <ChessBoard
              game={displayGame}
            orientation={orientation}
            selectedSquare={viewIndex === null ? selected : null}
            legalTargets={viewIndex === null ? legalTargets : []}
            lastMove={viewIndex === null ? lastMove : null}
            interactive={canInteract}
            showCoordinates={showCoordinates}
            boardTheme={boardTheme}
            onSquareClick={handleSquareClick}
            onDropMove={handleDrop}
          />

          {boardMenuOpen && (
            <div className="cx-game-board-menu" ref={boardMenuRef}>
              {mode === 'computer' ? (
                <>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      restart()
                    }}
                  >
                    New Game
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      restart()
                    }}
                  >
                    Rematch
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      setOrientation((c) => (c === 'w' ? 'b' : 'w'))
                    }}
                  >
                    Flip Board
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      downloadPgn()
                    }}
                  >
                    Export PGN
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      navigate('/analysis')
                    }}
                  >
                    Analysis
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      copyFen()
                    }}
                  >
                    Share Game
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      navigate('/settings')
                    }}
                  >
                    Settings
                  </button>
                </>
              ) : isOver ? (
                <>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      restart()
                    }}
                  >
                    New Game
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      restart()
                    }}
                  >
                    Rematch
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      setOrientation((c) => (c === 'w' ? 'b' : 'w'))
                    }}
                  >
                    Flip Board
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      downloadPgn()
                    }}
                  >
                    Export PGN
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      navigate('/analysis')
                    }}
                  >
                    Analysis
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      copyFen()
                    }}
                  >
                    Share Game
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      navigate('/settings')
                    }}
                  >
                    Settings
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      setOrientation((c) => (c === 'w' ? 'b' : 'w'))
                    }}
                  >
                    Flip Board
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      setResignedBy(liveGame.turn())
                    }}
                  >
                    Resign / Abort
                  </button>
                  <button
                    type="button"
                    className="cx-game-board-menu-item"
                    onClick={() => {
                      setBoardMenuOpen(false)
                      restart()
                    }}
                  >
                    New Game
                  </button>
                </>
              )}
            </div>
          )}
          </div>

          <GlassPlayerCard
            name={nameFor(bottomColor)}
            avatarGlyph={GLYPHS[bottomColor].p}
            capturedGlyphs={(bottomColor === 'w'
              ? captured.byBlack
              : captured.byWhite
            ).map((p) => GLYPHS[bottomColor][p])}
            materialEdge={
              materialEdge < 0 ? `+${Math.abs(materialEdge).toFixed(1)}` : null
            }
            clockText={
              control.id !== 'none' ? formatClock(clocks[bottomColor]) : null
            }
            clockActive={liveGame.turn() === bottomColor && !isOver}
          />

          <p className="cx-game-status glass-panel" role="status">
            {statusText}
            {mode === 'computer' && !isOver && liveGame.turn() !== playerColor
              ? ' · computer is thinking…'
              : ''}
          </p>
          <div className="cx-game-board-actions" ref={boardActionsRef}>
            <button
              type="button"
              className={`cx-game-board-action ${boardMenuOpen ? 'active' : ''}`}
              onClick={() => setBoardMenuOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={boardMenuOpen}
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              className={`cx-game-board-action cx-game-board-action-resign${resignArmed ? ' is-armed' : ''}`}
              onClick={() => {
                setBoardMenuOpen(false)
                if (!resignArmed) {
                  setResignArmed(true)
                  return
                }
                setResignArmed(false)
                setResignedBy(mode === 'computer' ? playerColor : liveGame.turn())
              }}
              aria-label="Resign"
            >
              <Flag size={18} />
            </button>
            <button
              type="button"
              className="cx-game-board-action cx-game-board-action-chat"
              onClick={() => setBoardMenuOpen(false)}
              aria-label="Chat"
            >
              {mode === 'computer' ? <Lightbulb size={18} /> : <MessageCircle size={18} />}
            </button>
            <button
              type="button"
              className="cx-game-board-action cx-game-board-action-nav"
              onClick={() => {
                setBoardMenuOpen(false)
                setViewIndex((v) => {
                  const current = v ?? snapshots.length - 1
                  return Math.max(0, current - 1)
                })
              }}
              aria-label="Previous position"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="cx-game-board-action cx-game-board-action-nav"
              onClick={() => {
                setBoardMenuOpen(false)
                setViewIndex((v) => {
                  if (v === null) return null
                  const next = v + 1
                  return next >= snapshots.length - 1 ? null : next
                })
              }}
              disabled={viewIndex === null}
              aria-label="Next position"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {message && (
            <p className="cx-game-message" role="alert">
              {message}
            </p>
          )}
        </section>

        <LiquidGlassSurface preset="card" className="cx-game-side" role="complementary" aria-label="Game panel">
          <section className="cx-game-controls" aria-label="Game controls">
            <GlassButton onClick={undo} disabled={historyVerbose.length === 0}>
              <Undo2 size={16} /> Undo
            </GlassButton>
            <GlassButton onClick={restart}>
              <RotateCcw size={16} /> Restart
            </GlassButton>
            <GlassButton
              onClick={() => setOrientation((c) => (c === 'w' ? 'b' : 'w'))}
            >
              Flip board
            </GlassButton>
            <GlassButton
              variant="danger"
              onClick={() => {
                setResignedBy(mode === 'computer' ? playerColor : liveGame.turn())
              }}
              disabled={isOver}
            >
              <Flag size={16} /> Resign
            </GlassButton>
            <GlassButton onClick={offerDraw} disabled={isOver || drawOfferedBy !== null}>
              <Scale size={16} /> Offer draw
            </GlassButton>
            {mode === 'analysis' && (
              <GlassButton onClick={suggestMove} disabled={isOver}>
                Suggest move (heuristic)
              </GlassButton>
            )}
          </section>

          {drawOfferedBy !== null && !isOver && (
            <div className="cx-game-draw-offer" role="group" aria-label="Draw offer">
              <span>{nameFor(drawOfferedBy)} offers a draw.</span>
              <GlassButton variant="primary" onClick={() => setAcceptedDraw(true)}>
                Accept
              </GlassButton>
              <GlassButton onClick={() => setDrawOfferedBy(null)}>
                Decline
              </GlassButton>
            </div>
          )}

          <section className="cx-game-settings" aria-label="Game settings">
            <label>
              <span>Clock</span>
              <select
                className="glass-select"
                value={timeControlId}
                disabled={historyVerbose.length > 0}
                onChange={(e) => {
                  setTimeControlId(e.target.value)
                  resetClocks(e.target.value)
                }}
              >
                {TIME_CONTROLS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Board theme</span>
              <select
                className="glass-select"
                value={boardTheme}
                onChange={(e) => {
                  const next = e.target.value as BoardTheme
                  setBoardTheme(next)
                  try {
                    window.localStorage.setItem('cx-board-theme', next)
                  } catch {
                    // Board preference is best-effort.
                  }
                }}
              >
                <option value="classic">Classic warm</option>
                <option value="midnight">Midnight</option>
                <option value="forest">Forest</option>
              </select>
            </label>
            <GlassToggle
              checked={showCoordinates}
              onChange={setShowCoordinates}
              label="Coordinates"
            />
          </section>

          <section className="cx-game-moves" aria-label="Move history">
            <div className="cx-game-moves-heading">
              <h2>Moves</h2>
              <div>
                <button
                  type="button"
                  className="glass-button cx-game-nav-button"
                  aria-label="Previous position"
                  onClick={() =>
                    setViewIndex((v) => {
                      const current = v ?? snapshots.length - 1
                      return Math.max(0, current - 1)
                    })
                  }
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="glass-button cx-game-nav-button"
                  aria-label="Next position"
                  onClick={() =>
                    setViewIndex((v) => {
                      if (v === null) return null
                      const next = v + 1
                      return next >= snapshots.length - 1 ? null : next
                    })
                  }
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="glass-button cx-game-nav-button"
                  onClick={() => setViewIndex(null)}
                  disabled={viewIndex === null}
                >
                  Live
                </button>
              </div>
            </div>
            {moveButtons.length === 0 ? (
              <p className="cx-game-empty">No moves yet. White to play.</p>
            ) : (
              <ol className="cx-game-move-list">
                {Array.from({ length: Math.ceil(moveButtons.length / 2) }, (_, row) => (
                  <li key={row}>
                    <span className="cx-game-move-number">{row + 1}.</span>
                    {[moveButtons[row * 2], moveButtons[row * 2 + 1]]
                      .filter(Boolean)
                      .map((m) => (
                        <button
                          key={m!.index}
                          type="button"
                          className={`cx-game-move-button${viewIndex === m!.index ? ' is-active' : ''}`}
                          onClick={() => setViewIndex(m!.index)}
                        >
                          {m!.san}
                        </button>
                      ))}
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="cx-game-io" aria-label="Import and export">
            <h2>PGN / FEN</h2>
            <textarea
              className="glass-textarea"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste a FEN position or a PGN game here, then choose Load FEN / Load PGN."
              aria-label="PGN or FEN input"
            />
            <div className="cx-game-io-buttons">
              <button type="button" className="glass-button" onClick={() => importPosition(importText, 'fen')}>
                Load FEN
              </button>
              <button type="button" className="glass-button" onClick={() => importPosition(importText, 'pgn')}>
                Load PGN
              </button>
              <button type="button" className="glass-button" onClick={downloadPgn}>
                <Download size={15} /> Export PGN
              </button>
              <button type="button" className="glass-button" onClick={copyFen}>
                <Copy size={15} /> Copy FEN
              </button>
            </div>
            <p className="cx-game-hint">{wasmStatus}</p>
            <p className="cx-game-hint">
              Material estimate (not an engine evaluation):{' '}
              {material > 0 ? `White +${material.toFixed(1)}` : material < 0 ? `Black +${Math.abs(material).toFixed(1)}` : 'Level'}
            </p>
          </section>
        </LiquidGlassSurface>
      </div>

      {pendingPromotion && (
        <GlassModal
          open
          onClose={() => setPendingPromotion(null)}
          label="Choose promotion piece"
        >
          <h2>Promote pawn to</h2>
          <div className="cx-game-promotion-row">
            {PROMOTION_PIECES.map((piece) => (
              <GlassButton
                key={piece}
                variant="ghost"
                className="cx-game-promotion-button"
                aria-label={`Promote to ${piece}`}
                onClick={() =>
                  doMove(pendingPromotion.from, pendingPromotion.to, piece)
                }
              >
                {GLYPHS[liveGame.turn()][piece]}
              </GlassButton>
            ))}
          </div>
          <GlassButton onClick={() => setPendingPromotion(null)}>
            Cancel
          </GlassButton>
        </GlassModal>
      )}
      {showGameOverModal && result && (
        <GlassModal
          open={showGameOverModal}
          onClose={() => setShowGameOverModal(false)}
          label="Game over"
        >
          <div className="cx-game-over-modal">
            <button
              type="button"
              className="cx-game-over-close"
              onClick={() => setShowGameOverModal(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <button
              type="button"
              className="cx-game-over-share"
              onClick={() => {
                copyFen()
              }}
              aria-label="Share"
            >
              <Share2 size={18} />
            </button>

            <h2 className="cx-game-over-title">
              {result.value === '1-0'
                ? mode === 'computer'
                  ? playerColor === 'w' ? 'You Won!' : 'You Lose!'
                  : 'White Wins!'
                : result.value === '0-1'
                  ? mode === 'computer'
                    ? playerColor === 'b' ? 'You Won!' : 'You Lose!'
                    : 'Black Wins!'
                  : 'Draw!'}
            </h2>

            <p className="cx-game-over-score">{result.value}</p>

            <p className="cx-game-over-rating">
              Rating change: <span className="cx-positive">+12</span> (sample)
            </p>

            <div className="cx-game-over-moves">
              <span className="cx-game-over-move-quality">
                <Zap size={14} /> 5 Great
              </span>
              <span className="cx-game-over-move-quality">
                <Star size={14} /> 3 Best
              </span>
            </div>

            <div className="cx-game-over-actions">
              <GlassButton onClick={() => { setShowGameOverModal(false); restart() }}>
                New Game
              </GlassButton>
              <GlassButton onClick={() => { setShowGameOverModal(false); restart() }}>
                Rematch
              </GlassButton>
              <GlassButton onClick={() => { setShowGameOverModal(false); navigate('/analysis') }}>
                Analyze
              </GlassButton>
            </div>
          </div>
        </GlassModal>
      )}

    </main>
  )
}

export default ChessGame
