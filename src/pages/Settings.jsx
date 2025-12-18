import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useErrands } from '../context/ErrandContext'
import './Settings.css'

function Settings() {
  const { user } = useAuth()
  const { errands, getErrandsByTasker, getErrandsByDoer } = useErrands()
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: true,
    language: 'en',
  })

  const postedErrands = useMemo(() => getErrandsByTasker(user?.id), [errands, user, getErrandsByTasker])
  const assignedErrands = useMemo(() => getErrandsByDoer(user?.id), [errands, user, getErrandsByDoer])
  const completedPosted = postedErrands.filter((errand) => errand.status === 'completed')
  const completedAssigned = assignedErrands.filter((errand) => errand.status === 'completed')
  const recentActivity =
    user?.role === 'admin'
      ? errands.slice(0, 5)
      : user?.role === 'tasker'
        ? postedErrands.slice(0, 5)
        : assignedErrands.slice(0, 5)

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-content">
        <div className="settings-section">
          <h2>Profile Settings</h2>
          <div className="settings-form">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" defaultValue={user?.name || ''} disabled />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" defaultValue={user?.email || ''} disabled />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" defaultValue={user?.phone || ''} disabled />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                defaultValue={
                  user?.location ? `${user.location.city}, ${user.location.country}` : ''
                }
                disabled
              />
            </div>
            <button className="save-btn">Save Changes</button>
          </div>
        </div>

        <div className="settings-section">
          <h2>Preferences</h2>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Push Notifications</h3>
                <p>Receive notifications for new errands and messages</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={() => handleToggle('notifications')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Email Updates</h3>
                <p>Get email notifications for important updates</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.emailUpdates}
                  onChange={() => handleToggle('emailUpdates')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

          </div>
        </div>

        <div className="settings-section">
          <h2>Language</h2>
          <div className="form-group">
            <label>Select Language</label>
            <select defaultValue="en">
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        </div>

        <div className="settings-section danger">
          <h2>Danger Zone</h2>
          <div className="danger-actions">
            <button className="danger-btn">Delete Account</button>
            <button className="danger-btn">Reset All Data</button>
          </div>
        </div>

        <div className="settings-section">
          <h2>{user?.role === 'admin' ? 'Platform Activity' : 'My Activity'}</h2>
          <div className="activity-grid">
            <div className="activity-card">
              <div className="activity-value">
                {user?.role === 'admin' ? errands.length : postedErrands.length}
              </div>
              <div className="activity-label">
                {user?.role === 'admin' ? 'Total Errands' : 'Errands Posted'}
              </div>
            </div>
            <div className="activity-card">
              <div className="activity-value">
                {user?.role === 'admin'
                  ? errands.filter((e) => e.status === 'completed').length
                  : completedPosted.length}
              </div>
              <div className="activity-label">Completed</div>
            </div>
            {user?.role !== 'admin' && (
              <div className="activity-card">
                <div className="activity-value">{completedAssigned.length}</div>
                <div className="activity-label">Tasks Completed</div>
              </div>
            )}
          </div>

          <div className="activity-history">
            <h3>Recent Errands</h3>
            {recentActivity.length === 0 ? (
              <p className="activity-empty">No activity yet.</p>
            ) : (
              recentActivity.map((errand) => (
                <div key={errand.id} className="activity-item">
                  <div>
                    <p className="activity-title">{errand.title}</p>
                    <span className={`activity-status ${errand.status}`}>
                      {errand.status === 'in_progress' ? 'In Progress' : errand.status}
                    </span>
                  </div>
                  <div className="activity-meta">
                    <span>{errand.pay}</span>
                    <span>{errand.location?.city}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

