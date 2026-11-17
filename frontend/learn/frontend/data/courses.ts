import type { Course } from '../types/learn'

export const courses: Course[] = [
  {
    id: 1,
    title: 'Chess Opening Fundamentals',
    category: 'Openings',
    level: 'Beginner',
    instructor: 'CCC-Team',
    lessons: 8,
    completed: 3,
    icon: '♞',
    description: 'Understand opening principles, development, and center control.'
  },
  {
    id: 2,
    title: 'Tactical Thinking',
    category: 'Tactics',
    level: 'Intermediate',
    instructor: 'CCC-Team',
    lessons: 12,
    completed: 3,
    icon: '♜',
    description: 'Recognize tactical patterns and calculate variations.'
  },
  {
    id: 3,
    title: 'The Art of the Endgame',
    category: 'Endgames',
    level: 'Advanced',
    instructor: 'CCC-Team',
    lessons: 10,
    completed: 0,
    icon: '♔',
    description: 'Learn essential endgame principles and practical techniques.'
  },
  {
    id: 4,
    title: 'Strategic Middlegame Plans',
    category: 'Middlegames',
    level: 'Advanced',
    instructor: 'CCC-Team',
    lessons: 14,
    completed: 0,
    icon: '♛',
    description: 'Build plans based on pawn structures and piece activity.'
  },
  {
    id: 5,
    title: 'The Masters: Famous Games',
    category: 'Master Games',
    level: 'Mastery',
    instructor: 'CCC-Team',
    lessons: 6,
    completed: 0,
    icon: '♚',
    description: 'Study important decisions from historical chess games.'
  },
  {
    id: 6,
    title: 'Chess Strategy Essentials',
    category: 'Strategy',
    level: 'Intermediate',
    instructor: 'CCC-Team',
    lessons: 9,
    completed: 0,
    icon: '♝',
    description: 'Improve your positional understanding and long-term planning.'
  }
]
