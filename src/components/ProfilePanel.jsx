import './ProfilePanel.css'

function ProfilePanel({ user }) {
  if (!user) {
    return (
      <div className="profile-panel empty">
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <p>Select a user to view profile</p>
        </div>
      </div>
    )
  }

  const mockReviews = [
    { id: 1, text: 'Very reliable and punctual. Completed the task perfectly!', rating: 5 },
    { id: 2, text: 'Great communication and attention to detail.', rating: 5 },
    { id: 3, text: 'Would definitely hire again. Highly recommended!', rating: 5 },
  ]

  return (
    <div className="profile-panel">
      <div className="profile-header">
        <div className="profile-avatar-large">
          {user.avatar}
        </div>
        <h2>{user.name}</h2>
        <div className="profile-rating">
          <span className="stars">⭐⭐⭐⭐⭐</span>
          <span className="rating-value">4.8</span>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <h3>Contact Information</h3>
          <div className="contact-item">
            <span className="contact-label">Email:</span>
            <span className="contact-value">sarah.johnson@email.com</span>
          </div>
          <div className="contact-item">
            <span className="contact-label">Phone:</span>
            <span className="contact-value">+1 (555) 123-4567</span>
          </div>
        </div>

        <div className="profile-section">
          <h3>Statistics</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">127</div>
              <div className="stat-label">Errands Completed</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">98%</div>
              <div className="stat-label">Success Rate</div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Reviews</h3>
          <div className="reviews-list">
            {mockReviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-rating">
                  {'⭐'.repeat(review.rating)}
                </div>
                <p className="review-text">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="profile-actions">
          <button className="profile-action-btn primary">View Full Profile</button>
          <button className="profile-action-btn">Message User</button>
          <button className="profile-action-btn">Assign Errand</button>
        </div>
      </div>
    </div>
  )
}

export default ProfilePanel

