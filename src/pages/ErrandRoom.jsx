import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useErrands } from '../context/ErrandContext'
import ErrandDetails from '../components/ErrandDetails'
import ChatPanel from '../components/ChatPanel'
import './ErrandRoom.css'

function ErrandRoom() {
  const { errandId } = useParams()
  const navigate = useNavigate()
  const { getErrandById } = useErrands()

  const errand = useMemo(() => getErrandById(errandId), [errandId, getErrandById])

  if (!errand) {
    return (
      <div className="errand-room-empty">
        <div className="empty-state">
          <div className="empty-icon">❓</div>
          <p>We couldn&apos;t find that errand.</p>
          <button className="primary-btn" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    )
  }

  const shortDescription =
    errand.description && errand.description.length > 120
      ? `${errand.description.slice(0, 120)}...`
      : errand.description

  return (
    <div className="errand-room">
      <div className="errand-room-header">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back to Workspace</button>
        <div>
          <h1>{errand.title}</h1>
          <p>
            Located in {errand.location?.city}, {errand.location?.country}
            {shortDescription && (
              <span className="errand-room-summary">
                {' '}
                • {shortDescription}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="errand-room-content">
        <div className="errand-room-details">
          <ErrandDetails errand={errand} onUserSelect={() => {}} showChat={false} />
        </div>

        <div className="errand-room-chat">
          <ChatPanel errand={errand} />
        </div>
      </div>
    </div>
  )
}

export default ErrandRoom

