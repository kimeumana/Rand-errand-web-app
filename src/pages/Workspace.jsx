import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useErrands } from '../context/ErrandContext'
import { useNotifications } from '../context/NotificationContext'
import ErrandDetails from '../components/ErrandDetails'
import ProfilePanel from '../components/ProfilePanel'
import { sanitizeInput, validateAmount } from '../utils/security'
import './Workspace.css'

function Workspace() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { addNotification } = useNotifications()
  const {
    errands,
    createErrand,
    assignErrand,
    getErrandsByTasker,
    getErrandsByDoer,
    getAvailableErrands,
  } = useErrands()

  const [selectedErrand, setSelectedErrand] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [confirmAssignment, setConfirmAssignment] = useState(null)
  const [newErrand, setNewErrand] = useState({
    title: '',
    description: '',
    pay: '',
    city: user?.location?.city || '',
    country: user?.location?.country || 'Kenya',
    selectedDoer: null,
  })
  const [showDoerSelection, setShowDoerSelection] = useState(false)

  const availableDoers = [
    { id: 11, name: 'Amina Otieno', avatar: 'AO', rating: 4.9, errandsCompleted: 142, email: 'amina.otieno@gmail.com' },
    { id: 12, name: 'Collins Mwangi', avatar: 'CM', rating: 4.8, errandsCompleted: 118, email: 'collins.mwangi@gmail.com' },
    { id: 13, name: 'Linet Naliaka', avatar: 'LN', rating: 4.7, errandsCompleted: 96, email: 'linet.naliaka@gmail.com' },
  ]

  const myErrands = useMemo(() => getErrandsByTasker(user?.id), [errands, user?.id, getErrandsByTasker])
  const myAcceptedErrands = useMemo(
    () => getErrandsByDoer(user?.id),
    [errands, user?.id, getErrandsByDoer],
  )
  const availableErrands = useMemo(() => getAvailableErrands(user), [errands, user, getAvailableErrands])
  const recentErrands = useMemo(
    () => [...errands].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6),
    [errands],
  )

  if (!user) {
    return null
  }

  const handleErrandSelect = (errand) => {
    setSelectedErrand(errand)
    if (errand.assignedDoer) {
      setSelectedUser(errand.assignedDoer)
    } else {
      setSelectedUser(null)
    }
    // Always open the full errand room so chat + details are visible
    navigate(`/errands/${errand.id}`)
  }

  const handleCreateErrand = (e) => {
    e.preventDefault()

    const sanitizedTitle = sanitizeInput(newErrand.title.trim())
    const sanitizedDescription = sanitizeInput(newErrand.description.trim())
    const sanitizedCity = sanitizeInput(newErrand.city.trim())
    const sanitizedCountry = sanitizeInput(newErrand.country.trim())
    const amountStr = newErrand.pay.replace(/[^\d]/g, '')
    const amount = parseInt(amountStr, 10)

    if (!sanitizedTitle || sanitizedTitle.length < 3) {
      addNotification('error', 'Title must be at least 3 characters')
      return
    }

    if (!sanitizedDescription || sanitizedDescription.length < 10) {
      addNotification('error', 'Description must be at least 10 characters')
      return
    }

    if (!validateAmount(amount)) {
      addNotification('error', 'Please enter a valid payment amount (between KSh 1 and KSh 10,000,000)')
      return
    }

    const errand = createErrand({
      title: sanitizedTitle,
      description: sanitizedDescription,
      pay: `KSh ${amount.toLocaleString()}`,
      location: { city: sanitizedCity, country: sanitizedCountry },
      tasker: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        email: user.email,
        phone: user.phone,
      },
      assignedDoer: newErrand.selectedDoer,
    })

    addNotification('success', 'Errand created successfully!')
    setShowCreateModal(false)
    setNewErrand({
      title: '',
      description: '',
      pay: '',
      city: user?.location?.city || '',
      country: user?.location?.country || 'Kenya',
      selectedDoer: null,
    })
    setSelectedErrand(errand)
  }

  const reputation = {
    rating: user?.rating ?? 0,
    completed: user?.completedErrands ?? 0,
    bio: user?.bio || 'Finish errands to build your profile.',
  }

  const handleAcceptTask = (errand) => {
    if (errand.tasker?.id === user?.id) {
      addNotification('info', 'You already own this errand.')
      return
    }
    if (errand.assignedDoer) {
      addNotification('warning', 'Someone else is already handling this errand.')
      return
    }
    setConfirmAssignment(errand)
  }

  const confirmAcceptTask = () => {
    if (!confirmAssignment) return
    if (confirmAssignment.tasker?.id === user?.id) {
      addNotification('info', 'You already own this errand.')
      setConfirmAssignment(null)
      return
    }
    if (confirmAssignment.assignedDoer) {
      addNotification('warning', 'This errand has already been assigned.')
      setConfirmAssignment(null)
      return
    }

    const updated = assignErrand(confirmAssignment.id, {
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      email: user.email,
      phone: user.phone,
    })
    setSelectedErrand(updated)
    addNotification('success', 'Task accepted! Please coordinate with the task owner.')
    setConfirmAssignment(null)
  }

  const formatStatus = (status) => {
    if (status === 'in_progress') return 'In Progress'
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'open':
        return 'status-open'
      case 'in_progress':
        return 'status-progress'
      case 'completed':
        return 'status-completed'
      default:
        return ''
    }
  }

  const formatPosted = (timestamp) => {
    if (!timestamp) return 'moments ago'
    const diffMs = Date.now() - Number(timestamp)
    if (diffMs < 0) return 'moments ago'
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    if (diffMinutes < 1) return 'seconds ago'
    if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes === 1 ? '' : 's'} ago`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours} hr${diffHours === 1 ? '' : 's'} ago`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
  }

  const postedEmptyState = (
    <div className="empty-state">
      <div className="empty-icon">📋</div>
      <p>You haven&apos;t posted any errands yet</p>
      <button className="primary-btn" onClick={() => setShowCreateModal(true)}>
        Create Your First Errand
      </button>
    </div>
  )

  const availableEmptyState = (
    <div className="empty-state">
      <div className="empty-icon">🎯</div>
      <p>No errands available in your location right now.</p>
      <small>Keep checking back or update your location in Settings.</small>
    </div>
  )

  return (
    <div className="workspace-page">
      <div className="workspace-header">
        <div>
          <h1>My Workspace</h1>
          <p>Manage your errands and find new opportunities in your area.</p>
        </div>
        <div className="workspace-actions">
          <button className="primary-btn" onClick={() => setShowCreateModal(true)}>
            + Create Errand
          </button>
        </div>
      </div>

      <div className="workspace-feed">
        <div className="workspace-feed-header">
          <div>
            <h2>Fresh board</h2>
            <p>Most recent errands near you</p>
          </div>
          <span className="feed-count">{recentErrands.length} live</span>
        </div>
        <div className="workspace-feed-grid">
          {recentErrands.map((errand) => (
            <button
              key={errand.id}
              className="feed-card"
              onClick={() => handleErrandSelect(errand)}
            >
              <div className="feed-card-top">
                <span className="feed-location">
                  {errand.location?.city}, {errand.location?.country}
                </span>
                <span className={`status-badge ${getStatusClass(errand.status)}`}>
                  {formatStatus(errand.status)}
                </span>
              </div>
              <h3>{errand.title}</h3>
              <p>{errand.description.substring(0, 80)}...</p>
              <div className="feed-card-footer">
                <span>{errand.pay}</span>
                <small>by {errand.tasker?.name}</small>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="workspace-content">
        <div className="workspace-column">
          <h2>Posted Errands</h2>
          <div className="workspace-list">
            {myErrands.length === 0 ? (
              postedEmptyState
            ) : (
              myErrands.map((errand) => (
                <div
                  key={errand.id}
                  className={`workspace-card ${selectedErrand?.id === errand.id ? 'selected' : ''}`}
                  onClick={() => handleErrandSelect(errand)}
                >
                  <div className="workspace-card-header">
                    <h3>{errand.title}</h3>
                    <span className={`status-badge ${getStatusClass(errand.status)}`}>
                      {formatStatus(errand.status)}
                    </span>
                  </div>
                  <p className="workspace-card-description">{errand.description}</p>
                  <div className="workspace-card-footer">
                    <div>
                      <div className="workspace-pay">{errand.pay}</div>
                      <div className="workspace-location">{errand.location?.city}, {errand.location?.country}</div>
                    </div>
                    <div className="workspace-meta">
                      <span>{formatPosted(errand.createdAt)}</span>
                      {errand.assignedDoer && (
                        <div className="workspace-assignee">
                          <div className="avatar">{errand.assignedDoer.avatar || errand.assignedDoer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                          <span>{errand.assignedDoer.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/errands/${errand.id}`)
                    }}
                  >
                    Open Room
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="workspace-column">
          <h2>Available Errands</h2>
          <p className="workspace-subtext">Showing errands in {user?.location?.country || 'your region'}</p>
          <div className="workspace-list">
            {availableErrands.length === 0 ? (
              availableEmptyState
            ) : (
              availableErrands.map((errand) => (
                <div
                  key={errand.id}
                  className="workspace-card available"
                  onClick={() => handleErrandSelect(errand)}
                >
                  <div className="workspace-card-header">
                    <h3>{errand.title}</h3>
                    <span className="workspace-pay">{errand.pay}</span>
                  </div>
                  <p className="workspace-card-description">{errand.description}</p>
                  <div className="workspace-card-footer">
                    <div className="workspace-location">📍 {errand.location?.city}, {errand.location?.country}</div>
                    <div className="workspace-meta">
                      <span>Posted {formatPosted(errand.createdAt)}</span>
                      <span>By {errand.tasker?.name}</span>
                    </div>
                  </div>
                  <button
                    className="primary-btn outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAcceptTask(errand)
                    }}
                  >
                    Accept Errand
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="workspace-column">
          <h2>My Accepted Errands</h2>
          <div className="workspace-list">
            {myAcceptedErrands.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👀</div>
                <p>You haven&apos;t signed up for any errands yet.</p>
              </div>
            ) : (
              myAcceptedErrands.map((errand) => (
                <div
                  key={errand.id}
                  className="workspace-card"
                  onClick={() => handleErrandSelect(errand)}
                >
                  <div className="workspace-card-header">
                    <h3>{errand.title}</h3>
                    <span className={`status-badge ${getStatusClass(errand.status)}`}>
                      {formatStatus(errand.status)}
                    </span>
                  </div>
                  <p className="workspace-card-description">{errand.description}</p>
                  <div className="workspace-card-footer">
                    <div>
                      <div className="workspace-pay">{errand.pay}</div>
                      <div className="workspace-location">📍 {errand.location?.city}, {errand.location?.country}</div>
                    </div>
                    <div className="workspace-meta">
                      <span>Tasker: {errand.tasker?.name}</span>
                      <span>{formatPosted(errand.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/errands/${errand.id}`)
                    }}
                  >
                    Open Room
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="workspace-details-panel">
          {selectedErrand ? (
            <ErrandDetails errand={selectedErrand} onUserSelect={setSelectedUser} />
          ) : (
            <div className="empty-state panel">
              <div className="empty-icon">ℹ️</div>
              <p>Select an errand to view details</p>
            </div>
          )}
        </div>

        {selectedUser && (
          <div className="workspace-profile-panel">
            <ProfilePanel user={selectedUser} />
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content create-errand-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Errand</h2>
            <form onSubmit={handleCreateErrand}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={newErrand.title}
                  onChange={(e) => setNewErrand({ ...newErrand, title: e.target.value })}
                  placeholder="e.g., Deliver parcels to Westlands"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newErrand.description}
                  onChange={(e) => setNewErrand({ ...newErrand, description: e.target.value })}
                  placeholder="Describe what you need done..."
                  rows={4}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Estimated Pay (KSh)</label>
                  <input
                    type="number"
                    min="100"
                    value={newErrand.pay}
                    onChange={(e) => setNewErrand({ ...newErrand, pay: e.target.value })}
                    placeholder="e.g., 5000"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <select
                    value={newErrand.country}
                    onChange={(e) => setNewErrand({ ...newErrand, country: e.target.value })}
                  >
                    <option value="Kenya">Kenya</option>
                    <option value="United States">United States</option>
                    <option value="Australia">Australia</option>
                    <option value="United Kingdom">United Kingdom</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={newErrand.city}
                  onChange={(e) => setNewErrand({ ...newErrand, city: e.target.value })}
                  placeholder="e.g., Nairobi"
                  required
                />
              </div>
              <div className="form-group">
                <label>Assign Doer (Optional)</label>
                <button
                  type="button"
                  className="select-doer-btn"
                  onClick={() => setShowDoerSelection(!showDoerSelection)}
                >
                  {newErrand.selectedDoer ? `Assigned: ${newErrand.selectedDoer.name}` : 'Select a doer or leave open'}
                </button>
                {showDoerSelection && (
                  <div className="doer-selection-list">
                    <button
                      type="button"
                      className={`doer-option-btn ${!newErrand.selectedDoer ? 'selected' : ''}`}
                      onClick={() => {
                        setNewErrand({ ...newErrand, selectedDoer: null })
                        setShowDoerSelection(false)
                      }}
                    >
                      Leave Open
                    </button>
                    {availableDoers.map((doer) => (
                      <button
                        type="button"
                        key={doer.id}
                        className={`doer-option-btn ${newErrand.selectedDoer?.id === doer.id ? 'selected' : ''}`}
                        onClick={() => {
                          setNewErrand({ ...newErrand, selectedDoer: doer })
                          setShowDoerSelection(false)
                        }}
                      >
                        <div className="doer-option-avatar">{doer.avatar}</div>
                        <div className="doer-option-info">
                          <div className="doer-option-name">{doer.name}</div>
                          <div className="doer-option-details">⭐ {doer.rating} • {doer.errandsCompleted} errands</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="modal-close" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit">
                  Create Errand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmAssignment && (
        <div className="modal-overlay" onClick={() => setConfirmAssignment(null)}>
          <div className="modal-content confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Accept Errand</h3>
            <p>Heads up! You&apos;re committing to:</p>
            <p className="confirm-details">
              <strong>{confirmAssignment.title}</strong> • {confirmAssignment.location?.city},{' '}
              {confirmAssignment.location?.country}
            </p>
            <div className="reputation-preview">
              <h4>Your public card</h4>
              <p className="reputation-rating">⭐ {reputation.rating} • {reputation.completed} errands</p>
              <p className="reputation-bio">{reputation.bio}</p>
            </div>
            <div className="modal-actions">
              <button className="modal-close" onClick={() => setConfirmAssignment(null)}>
                Cancel
              </button>
              <button className="modal-submit" onClick={confirmAcceptTask}>
                Confirm Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Workspace

