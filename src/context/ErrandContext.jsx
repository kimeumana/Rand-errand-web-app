import { createContext, useContext, useEffect, useState } from 'react'
import {
  purgeMessagesForErrand,
  createErrand as createErrandService,
  updateErrandFirestore,
  subscribeToErrands
} from '../services/firestoreService'

const ErrandContext = createContext()
const CHAT_RETENTION_MS = 48 * 60 * 60 * 1000

export function ErrandProvider({ children }) {
  const [errands, setErrands] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToErrands((updatedErrands) => {
      setErrands(updatedErrands)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const createErrand = async (newErrand) => {
    const errandData = {
      ...newErrand,
      status: newErrand.assignedDoer ? 'in_progress' : 'open',
      completedAt: null,
      chatExpiresAt: null,
      reviews: [],
    }
    try {
      const created = await createErrandService(errandData)
      return created
    } catch (error) {
      console.error('Failed to create errand:', error)
      return null
    }
  }

  const assignErrand = async (errandId, doer) => {
    try {
      await updateErrandFirestore(errandId, {
        assignedDoer: doer,
        status: 'in_progress',
      })
    } catch (error) {
      console.error('Failed to assign errand:', error)
    }
  }

  const completeErrand = async (errandId) => {
    const completedAt = Date.now()
    const chatExpiresAt = completedAt + CHAT_RETENTION_MS
    try {
      await updateErrandFirestore(errandId, {
        status: 'completed',
        completedAt,
        chatExpiresAt,
      })
    } catch (error) {
      console.error('Failed to complete errand:', error)
    }
  }

  const clearChatIfExpired = async (errand) => {
    if (errand.chatExpiresAt && errand.chatExpiresAt < Date.now()) {
      await purgeMessagesForErrand(errand.id)
      await updateErrandFirestore(errand.id, {
        chatExpiresAt: null,
      })
    }
  }

  useEffect(() => {
    errands.forEach((errand) => {
      if (errand.chatExpiresAt) {
        clearChatIfExpired(errand)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errands])

  const addErrandReview = async (errandId, review) => {
    const currentErrand = errands.find(e => e.id === errandId)
    if (!currentErrand) return

    const newReview = {
      id: `rv-${Date.now()}`,
      ...review,
    }
    const updatedReviews = [newReview, ...(currentErrand.reviews || [])]

    await updateErrandFirestore(errandId, { reviews: updatedReviews })
  }

  const getErrandById = (id) => errands.find((errand) => errand.id.toString() === id.toString())

  const getErrandsByTasker = (userId) =>
    errands.filter((errand) => errand.tasker?.id.toString() === userId?.toString())

  const getErrandsByDoer = (userId) =>
    errands.filter((errand) => errand.assignedDoer?.id.toString() === userId?.toString())

  const getAvailableErrands = (user) => {
    if (!user) return []
    return errands.filter(
      (errand) =>
        errand.status === 'open' &&
        errand.tasker?.id.toString() !== user.id.toString() &&
        errand.location?.country?.toLowerCase() === user.location?.country?.toLowerCase(),
    )
  }

  const getRecentErrands = (limit = 6) =>
    [...errands].sort((a, b) => b.createdAt - a.createdAt).slice(0, limit)

  return (
    <ErrandContext.Provider
      value={{
        errands,
        loading,
        createErrand,
        assignErrand,
        completeErrand,
        addErrandReview,
        getErrandsByTasker,
        getErrandsByDoer,
        getErrandById,
        getAvailableErrands,
        getRecentErrands,
      }}
    >
      {children}
    </ErrandContext.Provider>
  )
}

export function useErrands() {
  return useContext(ErrandContext)
}
