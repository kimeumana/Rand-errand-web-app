import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const navItems =
    user?.role === 'admin'
      ? [
          { path: '/', icon: '📊', label: 'Dashboard' },
          { path: '/audit-log', icon: '🔒', label: 'Audit Log' },
          { path: '/reviews', icon: '⭐', label: 'Reviews' },
          { path: '/settings', icon: '⚙️', label: 'Settings' },
        ]
      : [
          { path: '/workspace', icon: '🗂️', label: 'Workspace' },
          { path: '/reviews', icon: '⭐', label: 'Reviews' },
          { path: '/settings', icon: '⚙️', label: 'Settings' },
        ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">RAND</div>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `sidebar-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
            {item.badge && (
              <span className="sidebar-badge">{item.badge}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{user?.avatar || 'U'}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name || 'User'}</div>
            <div className="sidebar-user-role">{user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || 'User'}</div>
          </div>
        </div>
        <div className="sidebar-footer-actions">
          <button className="sidebar-logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar


