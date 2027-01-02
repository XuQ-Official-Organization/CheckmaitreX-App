import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  X,
  CheckCheck,
  ChevronRight,
  Clock3,
} from 'lucide-react'
import '../styles/NotificationsPage.css'
import {
  initialNotifications,
  type NotificationItem,
  DATA_MODE,
  isPrototypeData,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  partitionNotifications,
  fetchNotificationsFromAPI,
  markNotificationReadFromAPI,
} from '../data/notificationsRepository'

function NotificationsPage() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [selected, setSelected] = useState<NotificationItem | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (DATA_MODE === 'api' && !loaded) {
      fetchNotificationsFromAPI().then((items) => {
        setNotifications(items)
        setLoaded(true)
      })
    } else if (!loaded) {
      setNotifications(initialNotifications)
      setLoaded(true)
    }
  }, [loaded])

  const unreadCount = getUnreadCount(notifications)

  const openNotification = (item: NotificationItem) => {
    if (DATA_MODE === 'api') {
      markNotificationReadFromAPI(item.id).then(() => {
        setNotifications((current) =>
          current.map((i) => (i.id === item.id ? { ...i, read: true } : i))
        )
      })
    } else {
      setNotifications((current) => markNotificationRead(current, item.id))
    }
    setSelected({ ...item, read: true })
  }

  const markAllAsRead = () => {
    if (DATA_MODE === 'api') {
      markNotificationReadFromAPI('all').then(() => {
        setNotifications((current) =>
          current.map((i) => ({ ...i, read: true }))
        )
      })
    } else {
      setNotifications((current) => markAllNotificationsRead(current))
    }
  }

  const {
    today: todayNotifications,
    yesterday: yesterdayNotifications,
    earlier: earlierNotifications,
  } = partitionNotifications(notifications)

  const renderNotification = (item: NotificationItem) => {
    const Icon = item.icon

    return (
      <button
        className={`cx-notification-item ${item.read ? 'is-read' : 'is-unread'}`}
        key={item.id}
        onClick={() => openNotification(item)}
        type="button"
      >
        <span className="cx-notification-icon">
          <Icon size={21} />
        </span>

        <span className="cx-notification-copy">
          <span className="cx-notification-category">
            {item.category}
          </span>
          <strong>{item.title}</strong>
          <span className="cx-notification-message">
            {item.message}
          </span>
          <span className="cx-notification-time">
            <Clock3 size={12} />
            {item.time}
          </span>
        </span>

        <span className="cx-notification-indicator">
          {!item.read && <span className="cx-unread-dot" />}
          <ChevronRight size={17} />
        </span>
      </button>
    )
  }

  if (DATA_MODE === 'unavailable') {
    return (
      <div className="cx-notifications-page">
        <main className="cx-notifications-content">
          <div className="cx-notifications-unavailable">
            <Bell size={30} />
            <h2>Notifications will be available soon</h2>
            <p>
              The notifications backend is not connected yet. This prototype
              will be enabled after the backend integration.
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="cx-notifications-page">
      <header className="cx-notifications-header">
        <button
          className="cx-notifications-back"
          type="button"
          aria-label="Go back"
          onClick={() => navigate(-1)}
        >
          <X size={21} />
        </button>

        <h1>Notifications</h1>

        <span className="cx-notifications-header-space" />
      </header>

      <main className="cx-notifications-content">
        <div className="cx-notifications-summary">
          <div>
            <span className="cx-notifications-overline">
              YOUR ACTIVITY
            </span>
            <p>
              {unreadCount > 0
                ? `${unreadCount} unread notifications`
                : 'You are all caught up'}
            </p>
          {isPrototypeData && (
              <span className="cx-notifications-prototype">Prototype data</span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              className="cx-mark-all-read"
              type="button"
              onClick={markAllAsRead}
            >
              <CheckCheck size={15} />
              Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="cx-notifications-empty">
            <span className="cx-notifications-empty-icon">
              <Bell size={30} />
            </span>
            <h2>No notifications yet</h2>
            <p>
              When you receive notifications, they will appear here.
            </p>
          </div>
        ) : (
          <>
            {todayNotifications.length > 0 && (
              <section className="cx-notification-group">
                <h2>Today</h2>
                <div className="cx-notification-list">
                  {todayNotifications.map(renderNotification)}
                </div>
              </section>
            )}

            {yesterdayNotifications.length > 0 && (
              <section className="cx-notification-group">
                <h2>Yesterday</h2>
                <div className="cx-notification-list">
                  {yesterdayNotifications.map(renderNotification)}
                </div>
              </section>
            )}

            {earlierNotifications.length > 0 && (
              <section className="cx-notification-group">
                <h2>Earlier · 30-day history</h2>
                <div className="cx-notification-list">
                  {earlierNotifications.map(renderNotification)}
                </div>
                <p className="cx-notification-retention">
                  History is retained for 30 days in this preview.
                </p>
              </section>
            )}
          </>
        )}
      </main>

      {selected && (
        <div className="cx-notification-modal-backdrop">
          <section
            className="cx-notification-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cx-notification-modal-title"
          >
            <div className="cx-notification-modal-top">
              <span className="cx-notification-modal-icon">
                <selected.icon size={23} />
              </span>

              <button
                className="cx-notification-modal-close"
                type="button"
                aria-label="Close notification"
                onClick={() => setSelected(null)}
              >
                <X size={19} />
              </button>
            </div>

            <span className="cx-notification-category">
              {selected.category}
            </span>

            <h2 id="cx-notification-modal-title">
              {selected.title}
            </h2>

            <p>{selected.message}</p>

            <span className="cx-notification-modal-time">
              <Clock3 size={13} />
              {selected.time}
            </span>

            <div className="cx-notification-modal-actions">
              <button
                className="cx-notification-modal-secondary"
                type="button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>

              <button
                className="cx-notification-modal-primary"
                type="button"
                onClick={() => navigate(selected.destination)}
              >
                Open section
                <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
