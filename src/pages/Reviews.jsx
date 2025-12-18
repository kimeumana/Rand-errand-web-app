import { useState } from 'react'
import './Reviews.css'

const mockReviews = [
  { id: 1, errand: 'Grocery Shopping', tasker: 'John Smith', doer: 'Sarah Johnson', rating: 5, comment: 'Excellent service! Very punctual and professional.', date: '2 days ago' },
  { id: 2, errand: 'Package Pickup', tasker: 'Emily Davis', doer: 'Mike Chen', rating: 5, comment: 'Great communication throughout the process.', date: '3 days ago' },
  { id: 3, errand: 'Dog Walking', tasker: 'Robert Brown', doer: 'Emma Wilson', rating: 4, comment: 'Good service, would recommend.', date: '5 days ago' },
  { id: 4, errand: 'Furniture Assembly', tasker: 'Lisa Anderson', doer: 'David Lee', rating: 5, comment: 'Perfect work! Completed ahead of schedule.', date: '1 week ago' },
]

function Reviews() {
  const [filter, setFilter] = useState('all')

  const filteredReviews = filter === 'all' 
    ? mockReviews 
    : mockReviews.filter(r => r.rating === parseInt(filter))

  return (
    <div className="reviews-page">
      <div className="page-header">
        <h1>Reviews</h1>
        <button className="add-btn">+ Add Review</button>
      </div>

      <div className="page-filters">
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === '5' ? 'active' : ''}`}
            onClick={() => setFilter('5')}
          >
            5 Stars
          </button>
          <button 
            className={`filter-btn ${filter === '4' ? 'active' : ''}`}
            onClick={() => setFilter('4')}
          >
            4 Stars
          </button>
          <button 
            className={`filter-btn ${filter === '3' ? 'active' : ''}`}
            onClick={() => setFilter('3')}
          >
            3 Stars
          </button>
        </div>
      </div>

      <div className="reviews-list">
        {filteredReviews.map((review) => (
          <div key={review.id} className="review-card">
            <div className="review-header">
              <div className="review-rating">
                {'⭐'.repeat(review.rating)}
              </div>
              <span className="review-date">{review.date}</span>
            </div>
            <div className="review-content">
              <p>{review.comment}</p>
            </div>
            <div className="review-meta">
              <div className="review-info">
                <span className="review-label">Errand:</span>
                <span className="review-value">{review.errand}</span>
              </div>
              <div className="review-info">
                <span className="review-label">Tasker:</span>
                <span className="review-value">{review.tasker}</span>
              </div>
              <div className="review-info">
                <span className="review-label">Doer:</span>
                <span className="review-value">{review.doer}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Reviews

