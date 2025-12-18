import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import ErrandDetails from '../components/ErrandDetails'
import ProfilePanel from '../components/ProfilePanel'
import { sanitizeInput, validateAmount } from '../utils/security'
import './MyErrands.css'

function MyErrands() {
  const { user } = useAuth()
  const { addNotification } = useNotifications()
  const [selectedErrand, setSelectedErrand] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newErrand, setNewErrand] = useState({
    title: '',
    description: '',
    pay: '',
    location: '',
    selectedDoer: null
  })
  const [showDoerSelection, setShowDoerSelection] = useState(false)

  // Mock available doers
  const availableDoers = [
    { id: 1, name: 'Sarah Johnson', avatar: 'SJ', rating: 4.8, errandsCompleted: 127 },
    { id: 2, name: 'Mike Chen', avatar: 'MC', rating: 4.9, errandsCompleted: 98 },
    { id: 3, name: 'Emma Wilson', avatar: 'EW', rating: 4.7, errandsCompleted: 156 },
  ]

  // Mock errands posted by current user
  const [myErrands, setMyErrands] = useState([
    {
      id: 1,
      title: 'Grocery Shopping at Whole Foods',
      description: 'Need someone to pick up organic vegetables, fruits, and dairy products. List will be provided.',
      status: 'open',
      pay: 'KSh 6,000',
      timePosted: '2 hours ago',
      assignedDoer: null,
      taskerId: user?.id,
    },
    {
      id: 2,
      title: 'Package Pickup from Post Office',
      description: 'Pick up a package from the main post office downtown. I have the tracking number ready.',
      status: 'in_progress',
      pay: 'KSh 3,300',
      timePosted: '5 hours ago',
      assignedDoer: { id: 1, name: 'Sarah Johnson', avatar: 'SJ' },
      taskerId: user?.id,
    },
  ])

  const handleCreateErrand = (e) => {
    e.preventDefault()
    
    // Sanitize inputs
    const sanitizedTitle = sanitizeInput(newErrand.title.trim())
    const sanitizedDescription = sanitizeInput(newErrand.description.trim())
    const sanitizedLocation = sanitizeInput(newErrand.location.trim())
    
    // Validate inputs
    if (!sanitizedTitle || sanitizedTitle.length < 3) {
      addNotification('error', 'Title must be at least 3 characters')
      return
    }
    
    if (!sanitizedDescription || sanitizedDescription.length < 10) {
      addNotification('error', 'Description must be at least 10 characters')
      return
    }
    
    // Extract and validate amount
    const amountStr = newErrand.pay.replace(/[^\d]/g, '')
    const amount = parseInt(amountStr)
    
    if (!validateAmount(amount)) {
      addNotification('error', 'Please enter a valid payment amount (between KSh 1 and KSh 10,000,000)')
      return
    }
    
    const errand = {
      id: Date.now(),
      title: sanitizedTitle,
      description: sanitizedDescription,
      location: sanitizedLocation,
      pay: `KSh ${amount.toLocaleString()}`,
      status: newErrand.selectedDoer ? 'in_progress' : 'open',
      timePosted: 'Just now',
      assignedDoer: newErrand.selectedDoer,
      taskerId: user?.id,
    }
    setMyErrands([errand, ...myErrands])
    setShowCreateModal(false)
    setNewErrand({ title: '', description: '', pay: '', location: '', selectedDoer: null })
    addNotification('success', 'Errand created successfully!')
  }

  const handleErrandSelect = (errand) => {
    setSelectedErrand(errand)
    if (errand.assignedDoer) {
      setSelectedUser(errand.assignedDoer)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'status-open'
      case 'in_progress': return 'status-progress'
      case 'completed': return 'status-completed'
      default: return ''
    }
  }

  return (
    <div className="my-errands-page">
      <div className="page-header">
        <h1>My Errands</h1>
        <button className="create-btn" onClick={() => setShowCreateModal(true)}>
          + Create New Errand
        </button>
      </div>

      <div className="my-errands-content">
        <div className="errands-list-panel">
          <div className="errands-stats">
            <div className="stat-box">
              <div className="stat-value">{myErrands.length}</div>
              <div className="stat-label">Total Errands</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{myErrands.filter(e => e.status === 'open').length}</div>
              <div className="stat-label">Open</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{myErrands.filter(e => e.status === 'completed').length}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>

          <div className="errands-list">
            {myErrands.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <p>You haven't posted any errands yet</p>
                <button className="create-btn" onClick={() => setShowCreateModal(true)}>
                  Create Your First Errand
                </button>
              </div>
            ) : (
              myErrands.map(errand => (
                <div
                  key={errand.id}
                  className={`errand-item ${selectedErrand?.id === errand.id ? 'selected' : ''}`}
                  onClick={() => handleErrandSelect(errand)}
                >
                  <div className="errand-item-header">
                    <h3>{errand.title}</h3>
                    <span className={`status-badge ${getStatusColor(errand.status)}`}>
                      {errand.status === 'in_progress' ? 'In Progress' : errand.status.charAt(0).toUpperCase() + errand.status.slice(1)}
                    </span>
                  </div>
                  <p className="errand-item-description">{errand.description}</p>
                  <div className="errand-item-footer">
                    <span className="errand-pay">{errand.pay}</span>
                    <span className="errand-time">{errand.timePosted}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="errand-details-panel">
          <ErrandDetails errand={selectedErrand} onUserSelect={setSelectedUser} />
        </div>

        {selectedUser && (
          <div className="profile-panel-wrapper">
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
                  placeholder="e.g., Grocery Shopping"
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
              <div className="form-group">
                <label>Payment Amount (KSh)</label>
                <input
                  type="number"
                  value={newErrand.pay}
                  onChange={(e) => setNewErrand({ ...newErrand, pay: `KSh ${e.target.value.replace(/\D/g, '')}` })}
                  placeholder="e.g., 5000"
                  required
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={newErrand.location}
                  onChange={(e) => setNewErrand({ ...newErrand, location: e.target.value })}
                  placeholder="e.g., Nairobi, Westlands"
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
                  {newErrand.selectedDoer ? `Selected: ${newErrand.selectedDoer.name}` : 'Select a Doer (or leave open)'}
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
                    {availableDoers.map(doer => (
                      <button
                        key={doer.id}
                        type="button"
                        className={`doer-option-btn ${newErrand.selectedDoer?.id === doer.id ? 'selected' : ''}`}
                        onClick={() => {
                          setNewErrand({ ...newErrand, selectedDoer: doer })
                          setShowDoerSelection(false)
                        }}
                      >
                        <div className="doer-option-avatar">{doer.avatar}</div>
                        <div className="doer-option-info">
                          <div className="doer-option-name">{doer.name}</div>
                          <div className="doer-option-details">⭐ {doer.rating} • {doer.errandsCompleted} completed</div>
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
    </div>
  )
}

export default MyErrands

