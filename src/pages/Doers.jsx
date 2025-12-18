import { useState } from 'react'
import './Doers.css'

const mockDoers = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah.johnson@email.com', errandsCompleted: 127, rating: 4.8, avatar: 'SJ' },
  { id: 2, name: 'Mike Chen', email: 'mike.chen@email.com', errandsCompleted: 98, rating: 4.9, avatar: 'MC' },
  { id: 3, name: 'Emma Wilson', email: 'emma.wilson@email.com', errandsCompleted: 156, rating: 4.7, avatar: 'EW' },
  { id: 4, name: 'David Lee', email: 'david.lee@email.com', errandsCompleted: 89, rating: 4.9, avatar: 'DL' },
]

function Doers() {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredDoers = mockDoers.filter(doer =>
    doer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doer.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="doers-page">
      <div className="page-header">
        <h1>Doers</h1>
        <button className="add-btn">+ Add Doer</button>
      </div>

      <div className="page-filters">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search doers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="doers-grid">
        {filteredDoers.map((doer) => (
          <div key={doer.id} className="doer-card">
            <div className="doer-avatar">{doer.avatar}</div>
            <div className="doer-info">
              <h3>{doer.name}</h3>
              <p className="doer-email">{doer.email}</p>
              <div className="doer-stats">
                <div className="doer-stat">
                  <span className="stat-label">Errands Completed</span>
                  <span className="stat-value">{doer.errandsCompleted}</span>
                </div>
                <div className="doer-stat">
                  <span className="stat-label">Rating</span>
                  <span className="stat-value">⭐ {doer.rating}</span>
                </div>
              </div>
            </div>
            <div className="doer-actions">
              <button className="action-btn">View</button>
              <button className="action-btn">Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Doers

