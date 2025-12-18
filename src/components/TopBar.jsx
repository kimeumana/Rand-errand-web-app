import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import './TopBar.css'

function TopBar() {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="topbar">
      <div className="topbar-search">
        <span className="topbar-search-icon">🔍</span>
        <input 
          type="text" 
          placeholder="Search errands or users..." 
          className="topbar-search-input"
        />
      </div>

      <div className="topbar-actions">
        <div className="topbar-notification-wrapper">
          <button 
            className="topbar-notification-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <span>🔔</span>
            {unreadCount > 0 && (
              <span className="topbar-notification-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="mark-all-read">Mark all as read</button>
                )}
              </div>
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">No notifications</div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`notification-item ${notif.read ? 'read' : ''}`}
                      onClick={() => markAsRead(notif.id)}
                    >
                      <div className={`notification-icon ${notif.type}`}>
                        {notif.type === 'success' ? '✅' : notif.type === 'error' ? '❌' : notif.type === 'warning' ? '⚠️' : 'ℹ️'}
                      </div>
                      <div className="notification-content">
                        <p>{notif.message}</p>
                        <span>{new Date(notif.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="topbar-profile">
          <button 
            className="topbar-profile-btn"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div className="topbar-profile-avatar">{user?.avatar || 'U'}</div>
            <span className="topbar-profile-name">{user?.name || 'User'}</span>
            <span className="topbar-profile-arrow">▼</span>
          </button>
          
          {showProfileMenu && (
            <div className="topbar-profile-menu">
              <button onClick={() => { navigate('/settings'); setShowProfileMenu(false) }}>Settings</button>
              <button onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TopBar

