import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  where,
} from "firebase/firestore"
import { db } from "../config/firebase"

/**
 * User Service
 */

export const createUser = async (userId, userData) => {
  if (!userId) throw new Error("User ID required")

  await setDoc(doc(db, "users", userId.toString()), {
    ...userData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true })
}

export const updateUser = async (userId, updates) => {
  if (!userId) return

  const userRef = doc(db, "users", userId.toString())
  await updateDoc(userRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

// Get user by email (for simple processing without Auth)
export const getUserByEmail = async (email) => {
  if (!email) return null
  const usersRef = collection(db, "users")
  const q = query(usersRef, where("email", "==", email))
  const querySnapshot = await getDocs(q)

  if (querySnapshot.empty) return null

  // Return the first match
  const userDoc = querySnapshot.docs[0]
  return { id: userDoc.id, ...userDoc.data() }
}

export const getUser = async (userId) => {
  if (!userId) return null
  const snap = await getDoc(doc(db, "users", userId.toString()))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

/**
 * Chat Messages Service
 */

// Subscribe to messages for an errand
export const subscribeToMessages = (errandId, callback) => {
  if (!errandId) return () => { }

  const messagesRef = collection(db, "errands", errandId.toString(), "messages")
  const q = query(messagesRef, orderBy("createdAt", "asc"))

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(doc.data().createdAt),
    }))
    callback(messages)
  })
}

// Send a message
export const sendMessage = async (errandId, messageData) => {
  if (!errandId) throw new Error("Errand ID is required")

  const messagesRef = collection(db, "errands", errandId.toString(), "messages")

  const message = {
    ...messageData,
    createdAt: serverTimestamp(),
    readBy: {}, // Track who has read this message
    readAt: null, // Timestamp when first read
  }

  const docRef = await addDoc(messagesRef, message)
  return docRef.id
}

// Ensure parent errand document has chat metadata for security rules
export const syncErrandChatMetadata = async (errand) => {
  if (!errand?.id) return

  const errandDocRef = doc(db, "errands", errand.id.toString())

  const participantMap = {}
  if (errand.tasker?.id) {
    participantMap[errand.tasker.id.toString()] = {
      role: "tasker",
      name: errand.tasker.name,
      avatar: errand.tasker.avatar,
    }
  }
  if (errand.assignedDoer?.id) {
    participantMap[errand.assignedDoer.id.toString()] = {
      role: "doer",
      name: errand.assignedDoer.name,
      avatar: errand.assignedDoer.avatar,
    }
  }

  await setDoc(
    errandDocRef,
    {
      errandId: errand.id.toString(),
      title: errand.title,
      participants: participantMap,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

// Mark message as read
export const markMessageAsRead = async (errandId, messageId, userId) => {
  if (!errandId || !messageId || !userId) return

  const messageRef = doc(db, "errands", errandId.toString(), "messages", messageId)
  const messageDoc = await getDoc(messageRef)

  if (!messageDoc.exists()) return

  const messageData = messageDoc.data()
  const readBy = messageData.readBy || {}

  // If not already read by this user
  if (!readBy[userId]) {
    readBy[userId] = serverTimestamp()

    await updateDoc(messageRef, {
      readBy,
      readAt: messageData.readAt || serverTimestamp(),
    })
  }
}

// Mark all messages in an errand as read for a user
// Note: This function is not currently used, but kept for future batch operations
// Individual messages are marked as read in the ChatPanel component
export const markAllMessagesAsRead = async (errandId, userId) => {
  if (!errandId || !userId) return
  // Implementation would use getDocs and batch updates
  // For now, individual message marking is handled in ChatPanel
}

export const purgeMessagesForErrand = async (errandId) => {
  if (!errandId) return
  const messagesRef = collection(db, "errands", errandId.toString(), "messages")
  const snapshot = await getDocs(messagesRef)
  const deletions = snapshot.docs.map((messageDoc) => deleteDoc(messageDoc.ref))
  await Promise.all(deletions)
}

/**
 * User Presence Service (Online/Offline Status)
 */

// Set user as online
export const setUserOnline = async (userId) => {
  if (!userId) return

  const userPresenceRef = doc(db, "presence", userId.toString())

  await setDoc(
    userPresenceRef,
    {
      status: "online",
      lastSeen: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Set user as offline
export const setUserOffline = async (userId) => {
  if (!userId) return

  const userPresenceRef = doc(db, "presence", userId.toString())

  await setDoc(
    userPresenceRef,
    {
      status: "offline",
      lastSeen: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Subscribe to user presence
export const subscribeToUserPresence = (userId, callback) => {
  if (!userId) return () => { }

  const userPresenceRef = doc(db, "presence", userId.toString())

  return onSnapshot(userPresenceRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data()
      callback({
        status: data.status || "offline",
        lastSeen: data.lastSeen?.toDate?.() || new Date(data.lastSeen),
        updatedAt: data.updatedAt?.toDate?.() || new Date(data.updatedAt),
      })
    } else {
      callback({ status: "offline", lastSeen: null, updatedAt: null })
    }
  })
}

// Subscribe to multiple users' presence (for chat participants)
export const subscribeToMultiplePresence = (userIds, callback) => {
  if (!userIds || userIds.length === 0) return () => { }

  const unsubscribes = userIds.map((userId) => {
    return subscribeToUserPresence(userId, (presence) => {
      callback(userId, presence)
    })
  })

  return () => {
    unsubscribes.forEach((unsub) => unsub())
  }
}

/**
 * Errand Service
 */

export const createErrand = async (errandData) => {
  const errandsRef = collection(db, "errands")
  const docRef = await addDoc(errandsRef, {
    ...errandData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  // Also set the ID field in the document for easier access
  await updateDoc(docRef, { id: docRef.id })

  return { id: docRef.id, ...errandData }
}

export const updateErrandFirestore = async (errandId, updates) => {
  if (!errandId) return
  const errandRef = doc(db, "errands", errandId.toString())
  await updateDoc(errandRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export const subscribeToErrands = (callback) => {
  const q = query(collection(db, "errands"), orderBy("createdAt", "desc"))
  return onSnapshot(q, (snapshot) => {
    const errands = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      // Handle timestamp conversion
      createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().getTime() : Date.now(),
    }))
    callback(errands)
  })
}

/**
 * Payments Service
 */

// Record a payment event (for reconciliation / history)
export const recordPayment = async (errandId, paymentData) => {
  if (!errandId || !paymentData) return

  const paymentsRef = collection(db, "payments")

  await addDoc(paymentsRef, {
    errandId: errandId.toString(),
    createdAt: serverTimestamp(),
    ...paymentData,
  })
}

