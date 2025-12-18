import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import ErrandDetails from '../components/ErrandDetails'
import ProfilePanel from '../components/ProfilePanel'
import './OpenTasks.css'

function OpenTasks() {
  const { user } = useAuth()
  const { addNotification } = useNotifications()
  const [selectedErrand, setSelectedErrand] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [filter, setFilter] = useState('all')

  // Mock open errands available for doers
  const [openErrands, setOpenErrands] = useState([
    {
      id: 1,
      title: 'Grocery Shopping at Whole Foods',
      description: 'Need someone to pick up organic vegetables, fruits, and dairy products. List will be provided.',
      status: 'open',
      pay: 'KSh 6,000',
      timePosted: '2 hours ago',
      location: 'Nairobi, Westlands',
      tasker: { id: 1, name: 'John Tasker', avatar: 'JT', rating: 4.8 },
    },
    {
      id: 2,
      title: 'Furniture Assembly',
      description: 'Help assemble a new desk and chair. Tools will be provided. Should take about 2 hours.',
      status: 'open',
      pay: 'KSh 8,000',
      timePosted: '3 hours ago',
      location: 'Nairobi, Kilimani',
      tasker: { id: 2, name: 'Mary Smith', avatar: 'MS', rating: 4.9 },
    },
    {
      id: 3,
      title: 'Pet Sitting - Weekend',
      description: 'Need someone to take care of my cat for the weekend. Food and instructions provided.',
      status: 'open',
      pay: 'KSh 5,000',
      timePosted: '1 day ago',
      location: 'Nairobi, Karen',
      tasker: { id: 3, name: 'David Kim', avatar: 'DK', rating: 4.7 },
    },
  ])

  const filteredErrands = filter === 'all' 
    ? openErrands 
    : openErrands.filter(e => e.status === filter)

  const handleErrandSelect = (errand) => {
    setSelectedErrand(errand)
    if (errand.tasker) {
      setSelectedUser(errand.tasker)
    }
  }

  const handleAcceptTask = (errandId) => {
    setOpenErrands(prev => prev.map(e => 
      e.id === errandId 
        ? { ...e, status: 'in_progress', assignedDoer: { id: user.id, name: user.name, avatar: user.avatar } }
        : e
    ))
    addNotification('success', 'Task accepted! You can now start working on it.')
    if (selectedErrand?.id === errandId) {
      setSelectedErrand({ ...selectedErrand, status: 'in_progress', assignedDoer: { id: user.id, name: user.name, avatar: user.avatar } })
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
    <div className="open-tasks-page">
      <div className="page-header">
        <h1>Open Tasks</h1>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'open' ? 'active' : ''}`}
            onClick={() => setFilter('open')}
          >
            Open
          </button>
          <button 
            className={`filter-btn ${filter === 'in_progress' ? 'active' : ''}`}
            onClick={() => setFilter('in_progress')}
          >
            My Tasks
          </button>
        </div>
      </div>

      <div className="open-tasks-content">
        <div className="tasks-list-panel">
          <div className="tasks-stats">
            <div className="stat-box">
              <div className="stat-value">{openErrands.filter(e => e.status === 'open').length}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{openErrands.filter(e => e.status === 'in_progress' && e.assignedDoer?.id === user?.id).length}</div>
              <div className="stat-label">My Tasks</div>
            </div>
          </div>

          <div className="tasks-list">
            {filteredErrands.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <p>No tasks available</p>
              </div>
            ) : (
              filteredErrands.map(errand => (
                <div
                  key={errand.id}
                  className={`task-item ${selectedErrand?.id === errand.id ? 'selected' : ''}`}
                  onClick={() => handleErrandSelect(errand)}
                >
                  <div className="task-item-header">
                    <h3>{errand.title}</h3>
                    <span className={`status-badge ${getStatusColor(errand.status)}`}>
                      {errand.status === 'in_progress' ? 'In Progress' : errand.status.charAt(0).toUpperCase() + errand.status.slice(1)}
                    </span>
                  </div>
                  <p className="task-item-description">{errand.description}</p>
                  <div className="task-item-meta">
                    <div className="task-location">📍 {errand.location}</div>
                    <div className="task-tasker">
                      <span>By: {errand.tasker?.name}</span>
                      <span className="task-rating">⭐ {errand.tasker?.rating}</span>
                    </div>
                  </div>
                  <div className="task-item-footer">
                    <span className="task-pay">{errand.pay}</span>
                    {errand.status === 'open' && (
                      <button 
                        className="accept-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleAcceptTask(errand.id)
                        }}
                      >
                        Accept Task
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="task-details-panel">
          <ErrandDetails errand={selectedErrand} onUserSelect={setSelectedUser} />
        </div>

        {selectedUser && (
          <div className="profile-panel-wrapper">
            <ProfilePanel user={selectedUser} />
          </div>
        )}
      </div>
    </div>
  )
}

export default OpenTasks

