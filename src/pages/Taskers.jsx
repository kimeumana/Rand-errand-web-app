import { useState } from 'react'
import './Taskers.css'

const mockTaskers = [
  { id: 1, name: 'John Smith', email: 'john.smith@email.com', errandsPosted: 12, rating: 4.9, avatar: 'JS' },
  { id: 2, name: 'Emily Davis', email: 'emily.davis@email.com', errandsPosted: 8, rating: 4.7, avatar: 'ED' },
  { id: 3, name: 'Robert Brown', email: 'robert.brown@email.com', errandsPosted: 15, rating: 4.8, avatar: 'RB' },
  { id: 4, name: 'Lisa Anderson', email: 'lisa.anderson@email.com', errandsPosted: 6, rating: 4.6, avatar: 'LA' },
]

function Taskers() {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredTaskers = mockTaskers.filter(tasker =>
    tasker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tasker.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="taskers-page">
      <div className="page-header">
        <h1>Taskers</h1>
        <button className="add-btn">+ Add Tasker</button>
      </div>

      <div className="page-filters">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search taskers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="taskers-grid">
        {filteredTaskers.map((tasker) => (
          <div key={tasker.id} className="tasker-card">
            <div className="tasker-avatar">{tasker.avatar}</div>
            <div className="tasker-info">
              <h3>{tasker.name}</h3>
              <p className="tasker-email">{tasker.email}</p>
              <div className="tasker-stats">
                <div className="tasker-stat">
                  <span className="stat-label">Errands Posted</span>
                  <span className="stat-value">{tasker.errandsPosted}</span>
                </div>
                <div className="tasker-stat">
                  <span className="stat-label">Rating</span>
                  <span className="stat-value">⭐ {tasker.rating}</span>
                </div>
              </div>
            </div>
            <div className="tasker-actions">
              <button className="action-btn">View</button>
              <button className="action-btn">Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Taskers

