import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const NotificationContext = createContext()

export function useNotifications() {
  return useContext(NotificationContext)
}

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (user) {
      // Load notifications from localStorage
      const saved = localStorage.getItem(`rand_notifications_${user.id}`)
      if (saved) {
        setNotifications(JSON.parse(saved))
      } else {
        // Initialize with some mock notifications
        const initialNotifications = [
          { id: 1, type: 'info', message: 'Welcome to RAND!', read: false, timestamp: new Date() },
          { id: 2, type: 'success', message: 'Your errand has been assigned', read: false, timestamp: new Date() },
        ]
        setNotifications(initialNotifications)
        localStorage.setItem(`rand_notifications_${user.id}`, JSON.stringify(initialNotifications))
      }
    }
  }, [user])

  const addNotification = (type, message) => {
    const newNotification = {
      id: Date.now(),
      type, // 'info', 'success', 'warning', 'error'
      message,
      read: false,
      timestamp: new Date()
    }
    
    setNotifications(prev => {
      const updated = [newNotification, ...prev]
      if (user) {
        localStorage.setItem(`rand_notifications_${user.id}`, JSON.stringify(updated))
      }
      return updated
    })
  }

  const markAsRead = (id) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n)
      if (user) {
        localStorage.setItem(`rand_notifications_${user.id}`, JSON.stringify(updated))
      }
      return updated
    })
  }

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }))
      if (user) {
        localStorage.setItem(`rand_notifications_${user.id}`, JSON.stringify(updated))
      }
      return updated
    })
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAsRead,
      markAllAsRead,
      unreadCount
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

