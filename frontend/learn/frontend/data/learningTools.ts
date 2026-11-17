import {
  CalendarDays,
  Target,
  NotebookPen,
  Trophy,
  Video,
  Layers,
  ClipboardList,
  BookMarked,
  Brain,
  Library,
  MessageCircle,
  Award
} from 'lucide-react'
import type { LearningTool } from '../types/learn'

export const learningTools: LearningTool[] = [
  { title: 'CCC Daily Chess Lesson', subtitle: 'A new lesson every day', icon: CalendarDays, panel: 'daily' },
  { title: 'Practice After Learning', subtitle: 'Apply what you learned', icon: Target, panel: 'practice' },
  { title: 'My Chess Notes', subtitle: 'Your personal study notebook', icon: NotebookPen, panel: 'notes' },
  { title: 'CCC Achievements', subtitle: 'Your learning milestones', icon: Trophy, panel: 'achievements' },
  { title: 'Masterclass & Game Analysis', subtitle: 'Learn from expert games', icon: Video, panel: 'masterclass' },
  { title: 'CCC Opening Explorer', subtitle: 'Explore opening variations', icon: Layers, panel: 'openings' },
  { title: 'Lesson Knowledge Check', subtitle: 'Test your understanding', icon: ClipboardList, panel: 'quiz' },
  { title: 'Annotated Chess Games', subtitle: 'Moves explained step by step', icon: BookMarked, panel: 'games' },
  { title: 'Personalized Learning Path', subtitle: 'A guided learning journey', icon: Brain, panel: 'path' },
  { title: 'CCC Chess Dictionary', subtitle: 'Chess terms and definitions', icon: Library, panel: 'dictionary' },
  { title: 'Ask CCC-Team', subtitle: 'Questions about your lessons', icon: MessageCircle, panel: 'ask' },
  { title: 'Course Certificates', subtitle: 'Your course accomplishments', icon: Award, panel: 'certificates' }
]
