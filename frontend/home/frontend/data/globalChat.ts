import {
  BookOpen,
  Crown,
  Globe,
  GraduationCap,
  Swords,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ChatMessage = {
  id: string
  author: string
  initials: string
  color: string
  flag?: string
  rating?: number
  time: string
  text: string
  self?: boolean
}

export type ChatChannel = {
  id: string
  name: string
  topic: string
  icon: LucideIcon
  online: number
  messages: ChatMessage[]
}

export const chatChannels: ChatChannel[] = [
  {
    id: 'global-lobby',
    name: 'Global Lobby',
    topic: 'Talk chess with players from around the world',
    icon: Globe,
    online: 1284,
    messages: [
      {
        id: 'lobby-1',
        author: 'Mika Tanaka',
        initials: 'MT',
        color: '#7c6cf0',
        flag: '🇯🇵',
        rating: 1924,
        time: '09:41',
        text: 'Good morning everyone! Anyone up for a few rapid games before lunch?',
      },
      {
        id: 'lobby-2',
        author: 'Ravi Sharma',
        initials: 'RS',
        color: '#e08a4b',
        flag: '🇮🇳',
        rating: 1768,
        time: '09:42',
        text: 'I am in. 10+0 arena style? I need to test a new Sicilian line.',
      },
      {
        id: 'lobby-3',
        author: 'Sofia Alvarez',
        initials: 'SA',
        color: '#4fb8c9',
        flag: '🇪🇸',
        rating: 2011,
        time: '09:43',
        text: 'Count me in too. Just finished my morning puzzles and my brain is warm.',
      },
      {
        id: 'lobby-4',
        author: 'Daniel Okafor',
        initials: 'DO',
        color: '#d9b45b',
        flag: '🇳🇬',
        rating: 1842,
        time: '09:45',
        text: 'Who else is following the classical tournament this week? That round six endgame was wild.',
      },
    ],
  },
  {
    id: 'blitz-arena',
    name: 'Blitz Arena',
    topic: 'Fast games, quick challenges, instant rematches',
    icon: Zap,
    online: 312,
    messages: [
      {
        id: 'blitz-1',
        author: 'Lucas Martin',
        initials: 'LM',
        color: '#5b9cf0',
        flag: '🇫🇷',
        rating: 1803,
        time: '09:30',
        text: '3+2 blitz anyone? I promise no scholar mates in the first five moves.',
      },
      {
        id: 'blitz-2',
        author: 'Hana Kim',
        initials: 'HK',
        color: '#e0709e',
        flag: '🇰🇷',
        rating: 1898,
        time: '09:33',
        text: 'Send the challenge. I will be online for the next twenty minutes.',
      },
    ],
  },
  {
    id: 'openings',
    name: 'Openings & Theory',
    topic: 'Share lines, ideas, and opening surprises',
    icon: BookOpen,
    online: 168,
    messages: [
      {
        id: 'open-1',
        author: 'Nathan Cole',
        initials: 'NC',
        color: '#71c48d',
        flag: '🇨🇦',
        rating: 1920,
        time: '08:58',
        text: 'What do you all play against the London System? I keep switching between setups.',
      },
      {
        id: 'open-2',
        author: 'Alex Morgan',
        initials: 'AM',
        color: '#d9b45b',
        flag: '🇺🇸',
        rating: 1842,
        time: '09:02',
        text: 'King’s Indian setup works well for me. Keep the center flexible and aim for the c5 break.',
      },
    ],
  },
  {
    id: 'endgames',
    name: 'Endgame Lab',
    topic: 'Technique, studies, and tricky final positions',
    icon: Crown,
    online: 94,
    messages: [
      {
        id: 'end-1',
        author: 'Omar Hassan',
        initials: 'OH',
        color: '#d97f6c',
        flag: '🇪🇬',
        rating: 1512,
        time: '08:22',
        text: 'Practice idea: spend ten minutes on rook and pawn endings before every session.',
      },
      {
        id: 'end-2',
        author: 'Chloe Bennett',
        initials: 'CB',
        color: '#9f8be8',
        flag: '🇦🇺',
        rating: 1628,
        time: '08:31',
        text: 'Lucena and Philidor positions are worth reviewing again and again.',
      },
    ],
  },
  {
    id: 'study',
    name: 'Study Groups',
    topic: 'Find a group and grow together',
    icon: GraduationCap,
    online: 57,
    messages: [
      {
        id: 'study-1',
        author: 'Sophia Cruz',
        initials: 'SC',
        color: '#4fb8c9',
        flag: '🇵🇭',
        rating: 1650,
        time: '07:55',
        text: 'Our beginners group meets at 7 PM tonight. We are reviewing basic tactics.',
      },
    ],
  },
  {
    id: 'find-game',
    name: 'Find a Game',
    topic: 'Challenges, casual games, and friendly matches',
    icon: Swords,
    online: 403,
    messages: [
      {
        id: 'find-1',
        author: 'Diego Silva',
        initials: 'DS',
        color: '#6fbf7f',
        flag: '🇧🇷',
        rating: 1706,
        time: '09:12',
        text: 'Open to casual games with anyone around 1600–1800. No timer pressure.',
      },
      {
        id: 'find-2',
        author: 'Hana Kim',
        initials: 'HK',
        color: '#e0709e',
        flag: '🇰🇷',
        rating: 1898,
        time: '09:15',
        text: 'I will take that game. Sending an invite in a moment.',
      },
    ],
  },
]

export const totalOnline = chatChannels.reduce(
  (sum, channel) => sum + channel.online,
  0,
)

export function initialChatMessages() {
  return Object.fromEntries(
    chatChannels.map((channel) => [channel.id, channel.messages]),
  ) as Record<string, ChatMessage[]>
}
