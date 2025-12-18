import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { sanitizeInput } from '../utils/security'
import {
  subscribeToMessages,
  sendMessage,
  markMessageAsRead,
  subscribeToUserPresence,
  recordPayment,
  syncErrandChatMetadata,
} from '../services/firestoreService'
import PaymentModal from './PaymentModal'
import './ChatPanel.css'

function ChatPanel({ errand }) {
  const { user } = useAuth()
  const { addNotification } = useNotifications()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [otherUserPresence, setOtherUserPresence] = useState({ status: 'offline', lastSeen: null })
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const messagesEndRef = useRef(null)
  const unsubscribeMessagesRef = useRef(null)
  const unsubscribePresenceRef = useRef(null)
  const processedMessageIds = useRef(new Set())

  // Get the other user in the chat (tasker or doer)
  const otherUser =
    errand?.tasker?.id === user?.id ? errand?.assignedDoer || null : errand?.tasker || null
  const chatExpired = Boolean(errand?.chatExpiresAt && Date.now() > errand.chatExpiresAt)
  const isTaskOwner = user?.id === errand?.tasker?.id

  useEffect(() => {
    if (errand?.id) {
      syncErrandChatMetadata(errand).catch((error) =>
        console.error('Failed to sync chat metadata:', error),
      )
    }
  }, [errand])

  useEffect(() => {
    processedMessageIds.current = new Set()
  }, [errand?.id])

  const getAmount = () => {
    if (!errand?.pay) return 0
    const amountStr = errand.pay.replace(/[^\d]/g, '')
    return parseInt(amountStr, 10) || 0
  }

  // Subscribe to messages
  useEffect(() => {
    if (!errand?.id) return

    const unsubscribe = subscribeToMessages(errand.id, (firestoreMessages) => {
      setMessages(firestoreMessages)

      if (processedMessageIds.current.size === 0) {
        firestoreMessages.forEach((msg) => processedMessageIds.current.add(msg.id))
      } else {
        firestoreMessages.forEach((msg) => {
          if (msg.senderId !== user?.id && !processedMessageIds.current.has(msg.id)) {
            processedMessageIds.current.add(msg.id)
            addNotification('message', `New message from ${msg.name} on "${errand.title}"`)
          }
        })
      }

      firestoreMessages.forEach((msg) => {
        if (user?.id && msg.senderId !== user.id && (!msg.readBy || !msg.readBy[user.id])) {
          markMessageAsRead(errand.id, msg.id, user.id).catch((err) =>
            console.error('Error marking message as read:', err),
          )
        }
      })

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    })

    unsubscribeMessagesRef.current = unsubscribe

    return () => {
      if (unsubscribeMessagesRef.current) {
        unsubscribeMessagesRef.current()
      }
    }
  }, [errand?.id, errand?.title, user?.id, addNotification])

  // Subscribe to other user's presence
  useEffect(() => {
    if (!otherUser?.id) return

    const unsubscribe = subscribeToUserPresence(otherUser.id, (presence) => {
      setOtherUserPresence(presence)
    })

    unsubscribePresenceRef.current = unsubscribe

    return () => {
      if (unsubscribePresenceRef.current) {
        unsubscribePresenceRef.current()
      }
    }
  }, [otherUser?.id])

  const handleSend = async () => {
    if (!user || !errand?.id) return
    if (chatExpired) return
    
    const sanitizedMessage = sanitizeInput(newMessage.trim())
    if (!sanitizedMessage || sanitizedMessage.length === 0) return

    const maxLength = 500
    const finalMessage = sanitizedMessage.substring(0, maxLength)
    const participantIds = Array.from(
      new Set(
        [errand.tasker?.id, errand.assignedDoer?.id]
          .filter(Boolean)
          .map((participantId) => participantId.toString()),
      ),
    )

    try {
      await sendMessage(errand.id, {
        senderId: user.id,
        senderRole: user.role,
        name: user.name,
        avatar: user.avatar,
        message: finalMessage,
        participants: participantIds,
        errandId: errand.id.toString(),
      })
      setNewMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
      // Optionally show user-friendly error message
      alert('Failed to send message. Please try again.')
    }
  }

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp instanceof Date ? timestamp : timestamp.toDate?.() || new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // Get read receipt status
  const getReadStatus = (message) => {
    if (!message || message.senderId === user?.id) {
      // Only show read receipts for messages sent by current user
      if (message?.senderId === user?.id && message?.readBy) {
        const otherUserId = otherUser?.id?.toString()
        if (otherUserId && message.readBy[otherUserId]) {
          return 'read' // Double check (read)
        }
        return 'sent' // Single check (sent)
      }
    }
    return null
  }

  const handlePaymentSuccess = (paymentData) => {
    setShowPaymentModal(false)

    if (errand?.id) {
      recordPayment(errand.id, {
        ...paymentData,
        payerId: user?.id,
        payerRole: user?.role,
        payerName: user?.name,
        payerPhone: user?.phone,
        doerId: errand.assignedDoer?.id,
        doerName: errand.assignedDoer?.name,
        doerPhone: errand.assignedDoer?.phone,
        errandTitle: errand.title,
        paymentStatus: 'completed',
        timestamp: new Date().toISOString(),
      }).catch((err) => {
        console.error('Error recording payment from chat:', err)
      })
    }

    addNotification(
      'success',
      `Payment of KSh ${paymentData.amount.toLocaleString()} completed. KSh ${paymentData.serviceFee.toLocaleString()} service fee deducted. Doer will receive KSh ${paymentData.doerAmount.toLocaleString()}`,
    )
  }

  if (!errand) {
    return (
      <div className="chat-panel">
        <div className="chat-empty">
          <p>No errand selected</p>
        </div>
      </div>
    )
  }

  const isErrandCompleted = errand?.status === 'completed'
  const canMakePayment = isTaskOwner && errand?.assignedDoer && isErrandCompleted

  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('ChatPanel Debug:', {
      errandId: errand?.id,
      isTaskOwner,
      isErrandCompleted,
      hasAssignedDoer: !!errand?.assignedDoer,
      canMakePayment,
      errandStatus: errand?.status,
    })
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-info">
          <h3>Messages</h3>
          <div className="chat-header-right">
            {otherUser && (
              <div className="chat-presence">
                <span
                  className={`presence-indicator ${otherUserPresence.status === 'online' ? 'online' : 'offline'}`}
                  title={otherUserPresence.status === 'online' ? 'Online' : `Last seen: ${otherUserPresence.lastSeen ? formatTimestamp(otherUserPresence.lastSeen) : 'Unknown'}`}
                >
                  {otherUserPresence.status === 'online' ? '🟢' : '⚫'}
                </span>
                <span className="presence-text">
                  {otherUserPresence.status === 'online' ? 'Online' : 'Offline'}
                </span>
              </div>
            )}

            {canMakePayment && (
              <button
                className="chat-pay-btn"
                onClick={() => setShowPaymentModal(true)}
                title="Complete payment to doer"
              >
                💳 Complete Payment
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={`chat-messages ${chatExpired ? 'chat-disabled' : ''}`}>
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isOwnMessage = msg.senderId === user?.id
              const readStatus = getReadStatus(msg)

              return (
                <div
                  key={msg.id}
                  className={`chat-message ${isOwnMessage ? 'tasker' : 'doer'}`}
                >
                  <div className="chat-message-avatar">
                    {msg.avatar || msg.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="chat-message-content">
                    <div className="chat-message-header">
                      <span className="chat-message-name">
                        {isOwnMessage ? 'You' : msg.name}
                      </span>
                      <span className="chat-message-time">
                        {formatTimestamp(msg.createdAt)}
                      </span>
                    </div>
                    <div className="chat-message-bubble">
                      {msg.message}
                    </div>
                    {readStatus && (
                      <div className="chat-read-receipt">
                        {readStatus === 'read' ? '✓✓' : '✓'}
                        {readStatus === 'read' && <span className="read-label">Read</span>}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="chat-input">
        {chatExpired ? (
          <div className="chat-archived">
            Chat archived. Messages are stored for 48 hours after completion and have now been cleared.
          </div>
        ) : (
          <>
            <button className="chat-attach-btn" disabled>📎</button>
            <input
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={chatExpired}
            />
            <button className="chat-send-btn" onClick={handleSend} disabled={chatExpired}>
              Send
            </button>
          </>
        )}
      </div>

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

export default ChatPanel
