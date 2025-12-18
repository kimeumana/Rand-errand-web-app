import { useState } from 'react'
import './ErrandList.css'

const mockErrands = [
  {
    id: 1,
    title: 'Grocery Shopping at Whole Foods',
    description: 'Need someone to pick up organic vegetables, fruits, and dairy products. List will be provided.',
    status: 'open',
    pay: 'KSh 6,000',
    timePosted: '2 hours ago',
    assignedDoer: null,
  },
  {
    id: 2,
    title: 'Package Pickup from Post Office',
    description: 'Pick up a package from the main post office downtown. I have the tracking number ready.',
    status: 'in_progress',
    pay: 'KSh 3,300',
    timePosted: '5 hours ago',
    assignedDoer: { id: 1, name: 'Sarah Johnson', avatar: 'SJ' },
  },
  {
    id: 3,
    title: 'Dog Walking - Afternoon Session',
    description: 'Need someone to walk my golden retriever for 30 minutes in the park. Dog is friendly and well-trained.',
    status: 'completed',
    pay: 'KSh 4,000',
    timePosted: '1 day ago',
    assignedDoer: { id: 2, name: 'Mike Chen', avatar: 'MC' },
  },
  {
    id: 4,
    title: 'Furniture Assembly',
    description: 'Help assemble a new desk and chair. Tools will be provided. Should take about 2 hours.',
    status: 'open',
    pay: 'KSh 8,000',
    timePosted: '3 hours ago',
    assignedDoer: null,
  },
  {
    id: 5,
    title: 'Laundry Pickup and Delivery',
    description: 'Pick up laundry from dry cleaner and deliver to my apartment. Address will be shared.',
    status: 'in_progress',
    pay: 'KSh 2,700',
    timePosted: '6 hours ago',
    assignedDoer: { id: 3, name: 'Emma Wilson', avatar: 'EW' },
  },
]

function ErrandList({ onErrandSelect, selectedErrand }) {
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredErrands = mockErrands.filter(errand => {
    const matchesFilter = filter === 'all' || errand.status === filter
    const matchesSearch = errand.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         errand.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'status-open'
      case 'in_progress': return 'status-progress'
      case 'completed': return 'status-completed'
      default: return ''
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'open': return 'Open'
      case 'in_progress': return 'In Progress'
      case 'completed': return 'Completed'
      default: return status
    }
  }

  return (
    <div className="errand-list">
      <div className="errand-list-header">
        <h2>All Errands</h2>
        <div className="errand-list-filters">
          {['all', 'open', 'in_progress', 'completed'].map((filterType) => (
            <button
              key={filterType}
              className={`filter-btn ${filter === filterType ? 'active' : ''}`}
              onClick={() => setFilter(filterType)}
            >
              {filterType === 'all' ? 'All' : filterType === 'in_progress' ? 'In Progress' : filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>
        <div className="errand-list-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by title or status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="errand-list-content">
        {filteredErrands.length === 0 ? (
          <div className="errand-list-empty">
            <div className="empty-icon">📋</div>
            <p>No errands found</p>
          </div>
        ) : (
          filteredErrands.map((errand) => (
            <div
              key={errand.id}
              className={`errand-card ${selectedErrand?.id === errand.id ? 'selected' : ''}`}
              onClick={() => onErrandSelect(errand)}
            >
              <div className="errand-card-header">
                <h3 className="errand-card-title">{errand.title}</h3>
                <span className={`errand-card-status ${getStatusColor(errand.status)}`}>
                  {getStatusLabel(errand.status)}
                </span>
              </div>
              <p className="errand-card-description">{errand.description}</p>
              <div className="errand-card-footer">
                <div className="errand-card-pay">{errand.pay}</div>
                <div className="errand-card-meta">
                  <span className="errand-card-time">{errand.timePosted}</span>
                  {errand.assignedDoer && (
                    <div className="errand-card-doer">
                      <div className="doer-avatar">{errand.assignedDoer.avatar}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ErrandList

