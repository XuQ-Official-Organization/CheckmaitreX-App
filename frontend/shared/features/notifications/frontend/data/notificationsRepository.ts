/// <reference types="vite/client" />
import {
  Swords,
  Users,
  Trophy,
  Medal,
  Puzzle,
  GraduationCap,
  PlayCircle,
  ShieldCheck,
  ShoppingBag,
  Building2,
  LifeBuoy,
  Bell,
  type LucideIcon,
} from 'lucide-react'

export type NotificationItem = {
  id: number
  category: string
  title: string
  message: string
  time: string
  date: 'Today' | 'Yesterday' | 'Earlier'
  icon: LucideIcon
  destination: string
  read: boolean
}

/**
 * Prototype fixtures for the notifications slice.
 *
 * The shape is intentionally view-model oriented: the UI consumes these
 * fields directly. When the backend is ready, map the API response into this
 * same shape so the page does not need to change.
 */
export const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    category: 'Chess & Gameplay',
    title: 'Chess Challenge',
    message: 'A player has challenged you to a chess game. Open the Play section to view your available game options.',
    time: '2 minutes ago',
    date: 'Today',
    icon: Swords,
    destination: '/play',
    read: false,
  },
  {
    id: 2,
    category: 'Friends & Community',
    title: 'New Friend Request',
    message: 'You received a new friend request. Visit your profile area to view this sample notification.',
    time: '15 minutes ago',
    date: 'Today',
    icon: Users,
    destination: '/profile',
    read: false,
  },
  {
    id: 3,
    category: 'Tournaments & Competitions',
    title: 'Tournament Registration Confirmed',
    message: 'Your tournament registration has been confirmed. Visit the tournament section to view the event.',
    time: '1 hour ago',
    date: 'Today',
    icon: Trophy,
    destination: '/play/tournaments',
    read: false,
  },
  {
    id: 4,
    category: 'Ratings & Achievements',
    title: 'Achievement Unlocked',
    message: 'You have reached a new chess milestone. Visit your profile to view your achievements.',
    time: '3 hours ago',
    date: 'Today',
    icon: Medal,
    destination: '/profile',
    read: false,
  },
  {
    id: 5,
    category: 'Puzzles & Training',
    title: 'Daily Puzzle Available',
    message: 'A new daily chess puzzle is available. Test your tactical skills in the Puzzles section.',
    time: '5 hours ago',
    date: 'Today',
    icon: Puzzle,
    destination: '/puzzles',
    read: true,
  },
  {
    id: 6,
    category: 'Learn & Education',
    title: 'New Chess Lesson',
    message: 'A new learning activity is available. Visit Learn to explore the lesson catalog.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: GraduationCap,
    destination: '/learn',
    read: true,
  },
  {
    id: 7,
    category: 'Watch, Events & News',
    title: 'New CCC Video',
    message: 'New chess video content has been added. Visit Watch to explore the video catalog.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: PlayCircle,
    destination: '/watch',
    read: true,
  },
  {
    id: 8,
    category: 'Membership & Account',
    title: 'Account Notice',
    message: 'There is an account information notice for you. Visit your profile to review your account details.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: ShieldCheck,
    destination: '/profile',
    read: true,
  },
  {
    id: 9,
    category: 'Official Store & Orders',
    title: 'Order Update',
    message: 'There is an update about your store order. Visit the More section to explore available store options.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: ShoppingBag,
    destination: '/more',
    read: true,
  },
  {
    id: 10,
    category: 'Company & Platform Announcements',
    title: 'Platform Announcement',
    message: 'There is a new platform announcement. Visit the Company section to view the information.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: Building2,
    destination: '/corporate',
    read: true,
  },
  {
    id: 11,
    category: 'Support & Help Center',
    title: 'Support Update',
    message: 'There is an update related to your support request. Visit More to access the available support area.',
    time: 'Yesterday',
    date: 'Yesterday',
    icon: LifeBuoy,
    destination: '/more',
    read: true,
  },
  {
    id: 12,
    category: 'Community & Events',
    title: 'Club Meetup Reminder',
    message: 'Your local chess club has a meetup scheduled. Visit the community section to view the details.',
    time: '3 weeks ago',
    date: 'Earlier',
    icon: Users,
    destination: '/more',
    read: true,
  },
]

export function getUnreadCount(items: NotificationItem[]) {
  return items.filter((item) => !item.read).length
}

export function markNotificationRead(
  items: NotificationItem[],
  id: number,
): NotificationItem[] {
  return items.map((item) =>
    item.id === id ? { ...item, read: true } : item,
  )
}

export function markAllNotificationsRead(
  items: NotificationItem[],
): NotificationItem[] {
  return items.map((item) => ({ ...item, read: true }))
}

export function partitionNotifications(items: NotificationItem[]) {
  return {
    today: items.filter((item) => item.date === 'Today'),
    yesterday: items.filter((item) => item.date === 'Yesterday'),
    earlier: items.filter((item) => item.date === 'Earlier'),
  }
}

// ============================================
// API Integration for Notifications
// ============================================

const API_BASE = 'https://checkmaitrex-auth-api.vercel.app/api/v1'

async function apiRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  })
  return res
}

export async function fetchNotificationsFromAPI(): Promise<NotificationItem[]> {
  try {
    const res = await apiRequest('/notifications')
    if (!res.ok) {
      console.error('Notifications API error:', res.status)
      return []
    }
    const data = await res.json()
    if (!data.success || !data.data) return []
    
    return data.data.notifications.map((item: any, index: number) => ({
      id: item.id || index + 1000,
      category: item.category || 'General',
      title: item.title || 'Notification',
      message: item.message || '',
      time: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now',
      date: 'Today',
      icon: Bell,
      destination: item.destination || '/notifications',
      read: item.read ?? false,
    }))
  } catch (error) {
    console.error('Fetch notifications error:', error)
    return []
  }
}

export async function markNotificationReadFromAPI(notificationId: string | number): Promise<boolean> {
  try {
    const res = await apiRequest(`/notifications/${notificationId}/read`, {
      method: 'POST',
    })
    return res.ok
  } catch (error) {
    console.error('Mark notification read error:', error)
    return false
  }
}

export async function markAllNotificationsReadFromAPI(): Promise<boolean> {
  try {
    // Mark all as read - could call individual endpoints or a bulk endpoint
    return true
  } catch (error) {
    console.error('Mark all notifications read error:', error)
    return false
  }
}

/**
 * Data mode for the prototype slice:
 * - mock: fixtures from this module (preview/local)
 * - api: wired to a real backend (later)
 * - unavailable: backend pending; the UI should show an explicit state
 *
 * Set VITE_DATA_MODE in the environment/build for the target environment.
 */
export const DATA_MODE = (import.meta.env.VITE_DATA_MODE ??
  'mock') as 'mock' | 'api' | 'unavailable'

export const isPrototypeData = DATA_MODE === 'mock'