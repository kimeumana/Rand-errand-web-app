import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { sanitizeInput, validateEmail, checkPasswordStrength } from '../utils/security'
import { setUserOnline, setUserOffline, createUser, getUser, updateUser, getUserByEmail } from '../services/firestoreService'

const AuthContext = createContext()

const SESSION_TIMEOUT = 30 * 60 * 1000

const toAvatar = (name = '') =>
  name
    .split(' ')
    .map((segment) => segment[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'RD'

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const sessionTimerRef = useRef(null)

  const refreshSessionTime = () => {
    localStorage.setItem('rand_session_time', Date.now().toString())
  }

  const restoreUserFromStorage = async () => {
    const savedUid = localStorage.getItem('rand_uid')
    const sessionTime = localStorage.getItem('rand_session_time')

    if (!savedUid || !sessionTime) {
      setLoading(false)
      return
    }

    const elapsed = Date.now() - parseInt(sessionTime, 10)
    if (elapsed > SESSION_TIMEOUT) {
      localStorage.removeItem('rand_uid')
      localStorage.removeItem('rand_session_time')
      setLoading(false)
      return
    }

    try {
      const userData = await getUser(savedUid)
      if (userData) {
        setUser(userData)
        refreshSessionTime()
        setUserOnline(userData.id).catch((error) => console.error('Failed to set presence:', error))
      } else {
        // User not found in DB
        localStorage.removeItem('rand_uid')
      }
    } catch (error) {
      console.error('Failed to restore user', error)
      setLoading(false)
    }
    setLoading(false)
  }

  useEffect(() => {
    restoreUserFromStorage()
  }, [])

  useEffect(() => {
    if (!user?.id) return

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (user?.id) setUserOffline(user.id).catch((error) => console.error('Presence error:', error))
      } else {
        if (user?.id) setUserOnline(user.id).catch((error) => console.error('Presence error:', error))
      }
    }

    const handleBeforeUnload = () => {
      if (user?.id) setUserOffline(user.id).catch(() => { })
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      if (user?.id) setUserOffline(user.id).catch(() => { })
    }
  }, [user])

  const scheduleSessionExpiry = () => {
    if (sessionTimerRef.current) {
      clearTimeout(sessionTimerRef.current)
    }
    sessionTimerRef.current = setTimeout(() => {
      logout()
    }, SESSION_TIMEOUT)
  }

  const login = async (email, password) => {
    if (!validateEmail(email)) {
      return { success: false, error: 'Please enter a valid email address' }
    }

    try {
      // Find user by email
      const userData = await getUserByEmail(email.toLowerCase())

      if (!userData) {
        return { success: false, error: 'No account found with this email.' }
      }

      // Check password (simple verification for prototype)
      if (userData.password !== password) {
        return { success: false, error: 'Invalid password.' }
      }

      setUser(userData)
      localStorage.setItem('rand_uid', userData.id)
      refreshSessionTime()
      scheduleSessionExpiry()
      await setUserOnline(userData.id)
      return { success: true, user: userData }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Failed to login. Please try again.' }
    }
  }

  const signup = async (name, email, password, phone, location = {}) => {
    if (!validateEmail(email)) {
      return { success: false, error: 'Please enter a valid email address' }
    }

    const sanitizedEmail = sanitizeInput(email.toLowerCase())
    const sanitizedName = sanitizeInput(name.trim())
    const sanitizedPhone = sanitizeInput(phone.trim())
    const userLocation = location.city
      ? {
        city: sanitizeInput(location.city.trim()),
        country: sanitizeInput(location.country?.trim() || 'Kenya'),
      }
      : { city: 'Nairobi', country: 'Kenya' }

    const passwordCheck = checkPasswordStrength(password)
    if (!passwordCheck.isStrong) {
      return { success: false, error: `Password is too weak. ${passwordCheck.feedback.join(', ')}` }
    }

    // Generate a new ID 
    const newId = Date.now().toString()

    const newUser = {
      id: newId,
      name: sanitizedName,
      email: sanitizedEmail,
      password: password, // Storing password for simple auth (Note: In production, use Firebase Auth!)
      role: 'member',
      phone: sanitizedPhone,
      avatar: toAvatar(sanitizedName),
      location: userLocation,
      createdAt: new Date().toISOString(),
      rating: 0,
      reviews: [],
      bio: 'New to RAND – bio coming soon.',
      skills: [],
      completedErrands: 0,
    }

    try {
      await createUser(newId, newUser)
      setUser(newUser)
      localStorage.setItem('rand_uid', newId)
      refreshSessionTime()
      scheduleSessionExpiry()
      await setUserOnline(newId)
      return { success: true, user: newUser }
    } catch (error) {
      console.error('Signup error:', error)
      return { success: false, error: 'Failed to create account. Please try again.' }
    }
  }

  const logout = () => {
    const currentUser = user
    if (sessionTimerRef.current) {
      clearTimeout(sessionTimerRef.current)
    }

    if (currentUser?.id) {
      setUserOffline(currentUser.id).catch((error) => console.error('Presence error:', error))
    }

    setUser(null)
    localStorage.removeItem('rand_uid')
    localStorage.removeItem('rand_session_time')
  }

  const updateUserProfile = async (userId, updates) => {
    const sanitizedUpdates = {}
    if (updates.name) sanitizedUpdates.name = sanitizeInput(updates.name.trim())
    if (updates.phone) sanitizedUpdates.phone = sanitizeInput(updates.phone.trim())
    if (updates.bio !== undefined) sanitizedUpdates.bio = sanitizeInput(updates.bio.trim())
    if (updates.skills) sanitizedUpdates.skills = updates.skills
    if (updates.location) {
      sanitizedUpdates.location = {
        city: sanitizeInput(updates.location.city.trim()),
        country: sanitizeInput(updates.location.country.trim()),
      }
    }

    try {
      await updateUser(userId, sanitizedUpdates)
      // Optimistic update
      setUser(prev => ({ ...prev, ...sanitizedUpdates }))
    } catch (error) {
      console.error('Update profile error:', error)
    }
  }

  // Helper to get user profile (read-only)
  const getUserProfile = async (userId) => {
    return getUser(userId)
  }

  const recordUserReview = async (doerId, review) => {
    console.log('Recording review for', doerId, review)
    // Implement review update logic in firestore if needed in future
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateUserProfile,
    recordUserReview,
    getUserProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
