import { useState, useEffect, useMemo } from 'react'
import ChatPanel from './ChatPanel'
import PaymentModal from './PaymentModal'
import { useAuth } from '../context/AuthContext'
import { useErrands } from '../context/ErrandContext'
import { useNotifications } from '../context/NotificationContext'
import { sanitizeInput } from '../utils/security'
import { recordPayment } from '../services/firestoreService'
import './ErrandDetails.css'

function ErrandDetails({ errand, onUserSelect, showChat = true }) {
  const { user, recordUserReview, getUserProfile } = useAuth()
  const { addErrandReview, completeErrand } = useErrands()
  const { addNotification } = useNotifications()
  const [status, setStatus] = useState(errand?.status || 'open')
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')

  useEffect(() => {
    if (errand?.status) {
      setStatus(errand.status)
    }
  }, [errand?.status])

  const isTaskOwner = user?.id === errand?.tasker?.id
  const doerProfile = useMemo(
    () => (errand?.assignedDoer ? getUserProfile(errand.assignedDoer.id) : null),
    [errand?.assignedDoer, getUserProfile],
  )

  if (!errand) {
    return (
      <div className="errand-details empty">
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>Select an errand to view details</p>
        </div>
      </div>
    )
  }

  const handleMarkComplete = () => {
    if (!isTaskOwner) {
      addNotification('warning', 'Only the task owner can mark this errand complete.')
      return
    }
    if (!errand.assignedDoer) {
      addNotification('info', 'Assign this errand to someone before completing it.')
      return
    }

    completeErrand(errand.id)
    setStatus('completed')
    addNotification('success', 'Errand marked complete. You can now leave a review for your doer.')
  }

  const handleSubmitReview = () => {
    if (!errand.assignedDoer) {
      addNotification('error', 'No doer assigned to review.')
      return
    }

    const sanitizedText = sanitizeInput(reviewText.trim())
    if (!sanitizedText || sanitizedText.length < 3) {
      addNotification('error', 'Review text must be at least 3 characters.')
      return
    }

    addErrandReview(errand.id, {
      reviewerId: user.id,
      reviewerName: user.name,
      rating: reviewRating,
      comment: sanitizedText,
    })
    recordUserReview(errand.assignedDoer.id, {
      reviewerId: user.id,
      reviewerName: user.name,
      rating: reviewRating,
      comment: sanitizedText,
      errandId: errand.id,
    })

    addNotification('success', 'Errand marked complete and review saved.')
    setShowReviewModal(false)
    setReviewText('')
    setReviewRating(5)
  }

  const handlePaymentSuccess = (paymentData) => {
    setShowPaymentModal(false)
    if (errand?.id) {
      recordPayment(errand.id, {
        ...paymentData,
        payerId: user?.id,
        payerRole: user?.role,
        doerId: errand.assignedDoer?.id,
        errandTitle: errand.title,
      }).catch((err) => {
        console.error('Error recording payment:', err)
      })
    }
    addNotification(
      'success',
      `Payment of KSh ${paymentData.amount.toLocaleString()} completed. Service fee: KSh ${paymentData.serviceFee.toLocaleString()}`,
    )
  }

  const getAmount = () => {
    if (!errand?.pay) return 0
    const amountStr = errand.pay.replace(/[^\d]/g, '')
    return parseInt(amountStr, 10) || 0
  }

  const handleDoerClick = () => {
    if (errand.assignedDoer) {
      onUserSelect(errand.assignedDoer)
    }
  }

  return (
    <div className="errand-details">
      <div className="errand-details-header">
        <div>
          <p className="errand-location">
            📍 {errand.location?.city}, {errand.location?.country}
          </p>
          <h2>{errand.title}</h2>
        </div>
        <div className="header-actions">
          <div className="status-chip">{status.replace('_', ' ')}</div>
          {isTaskOwner && errand.assignedDoer && status !== 'completed' && (
            <button className="mark-complete-btn" onClick={handleMarkComplete}>
              Mark Task Completed
            </button>
          )}
        </div>
      </div>

      <div className="errand-details-summary">
        <div className="summary-section">
          <h3>About this errand</h3>
          <p>{errand.description}</p>
        </div>

        <div className="summary-section grid">
          <div className="summary-item">
            <label>Posted By</label>
            <div className="tasker-pill">
              <div className="avatar">{errand.tasker?.avatar}</div>
              <div>
                <p>{errand.tasker?.name}</p>
                <small>{errand.tasker?.email}</small>
              </div>
            </div>
          </div>
          <div className="summary-item">
            <label>Budget</label>
            <div className="summary-value pay">{errand.pay}</div>
            {status === 'completed' && isTaskOwner && errand.assignedDoer && (
              <button className="pay-btn" onClick={() => setShowPaymentModal(true)}>
                💳 Pay Doer
              </button>
            )}
          </div>
          <div className="summary-item">
            <label>Timeline</label>
            <p>
              Posted {new Date(errand.createdAt).toLocaleDateString()} <br />
              {errand.completedAt
                ? `Closed ${new Date(errand.completedAt).toLocaleDateString()}`
                : 'Still active'}
            </p>
          </div>
        </div>

        {errand.assignedDoer && (
          <div className="summary-section">
            <h3>Assigned Runner</h3>
            <div className="assigned-doer-card" onClick={handleDoerClick}>
              <div className="doer-avatar-large">{errand.assignedDoer.avatar}</div>
              <div className="doer-info">
                <div className="doer-name">{errand.assignedDoer.name}</div>
                <div className="doer-rating">
                  ⭐ {doerProfile?.rating ?? '0.0'} • {doerProfile?.completedErrands ?? 0} errands
                </div>
                <p className="doer-bio">{doerProfile?.bio}</p>
              </div>
            </div>
            {isTaskOwner && status !== 'completed' && (
              <button className="leave-review-btn" onClick={handleMarkComplete}>
                Mark Task Completed
              </button>
            )}
            {isTaskOwner && status === 'completed' && (
              <button className="leave-review-btn" onClick={() => setShowReviewModal(true)}>
                Leave Review for Doer
              </button>
            )}
          </div>
        )}

        {!errand.assignedDoer && (
          <div className="summary-section empty-assign">
            <p>No runner assigned yet.</p>
            <small>Invite someone from the workspace to take this errand.</small>
          </div>
        )}
      </div>

      {showChat && <ChatPanel errand={errand} />}

      {showReviewModal && (
        <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content review-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Rate {errand.assignedDoer?.name}</h3>
            <p>Leave honest feedback. Reviews help build trust.</p>
            <div className="review-rating-selector">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  className={`star-btn ${reviewRating >= rating ? 'active' : ''}`}
                  onClick={() => setReviewRating(rating)}
                >
                  ⭐
                </button>
              ))}
            </div>
            <div className="review-form-group">
              <label>Your Review</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Highlight communication, timeliness or quality..."
                rows={4}
                className="review-textarea"
              />
            </div>
            <div className="modal-actions">
              <button
                className="modal-close"
                onClick={() => {
                  setShowReviewModal(false)
                  setReviewText('')
                  setReviewRating(5)
                }}
              >
                Cancel
              </button>
              <button
                className="modal-submit"
                onClick={handleSubmitReview}
                disabled={!reviewText.trim()}
              >
                Publish Review
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && (
        <PaymentModal
          amount={getAmount()}
          onSuccess={handlePaymentSuccess}
          onCancel={() => setShowPaymentModal(false)}
          payerType={user?.role}
          errandId={errand?.id}
          doerPhone={errand?.assignedDoer?.phone}
        />
      )}
    </div>
  )
}

export default ErrandDetails

