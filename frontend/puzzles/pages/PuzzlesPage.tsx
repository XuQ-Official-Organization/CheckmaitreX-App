import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Menu,
  X,
  Puzzle,
  CalendarDays,
  Layers,
  Flame,
  Zap,
  Swords,
  Gauge,
  LayoutDashboard,
  History,
  Lock,
  Check,
  ChevronRight,
  Play,
  Crown,
  Target,
  Map,
  BarChart3,
} from 'lucide-react'
import { puzzleAreas, puzzleRegions, type PuzzleArea } from '../data'
import FirstLandsMap from '../components/puzzles/FirstLandsMap'
import '../styles/PuzzlesPage.css'
import '../styles/PuzzleWorldThemes.css'
