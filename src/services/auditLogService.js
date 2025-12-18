import { collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore'
import { db } from '../config/firebase'

/**
 * Record a login attempt in the audit log
 */
export async function logLoginAttempt(loginData) {
  try {
    const auditRef = collection(db, 'audit_logs')
    
    await addDoc(auditRef, {
      ...loginData,
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to log login attempt:', error)
    // Fallback to localStorage if Firestore fails
    const logs = JSON.parse(localStorage.getItem('audit_logs') || '[]')
    logs.push({
      ...loginData,
      timestamp: new Date().toISOString(),
    })
    localStorage.setItem('audit_logs', JSON.stringify(logs.slice(-100))) // Keep last 100
  }
}

/**
 * Get audit logs
 */
export async function getAuditLogs(limitCount = 50) {
  try {
    const auditRef = collection(db, 'audit_logs')
    const q = query(auditRef, orderBy('timestamp', 'desc'), limit(limitCount))
    const snapshot = await getDocs(q)
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate?.() || new Date(doc.data().timestamp || doc.data().createdAt),
    }))
  } catch (error) {
    console.error('Failed to fetch audit logs:', error)
    // Fallback to localStorage
    const logs = JSON.parse(localStorage.getItem('audit_logs') || '[]')
    return logs
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limitCount)
      .map((log) => ({
        ...log,
        timestamp: new Date(log.timestamp),
      }))
  }
}

/**
 * Calculate risk score based on login attempt
 */
export function calculateRiskScore(loginData) {
  let score = 0
  
  // Failed attempts increase risk
  if (!loginData.success) score += 30
  
  // Unusual location (if detected)
  if (loginData.unusualLocation) score += 20
  
  // Unusual device
  if (loginData.unusualDevice) score += 15
  
  // Multiple failed attempts
  if (loginData.failedAttempts > 3) score += 25
  
  // Unusual time (outside normal hours)
  if (loginData.unusualTime) score += 10
  
  // Rate limiting triggered
  if (loginData.rateLimited) score += 20
  
  return Math.min(score, 100) // Cap at 100
}

/**
 * Get device info
 */
export function getDeviceInfo() {
  const ua = navigator.userAgent
  const platform = navigator.platform
  
  let deviceType = 'Unknown'
  if (/mobile|android|iphone|ipad/i.test(ua)) {
    deviceType = 'Mobile'
  } else if (/tablet/i.test(ua)) {
    deviceType = 'Tablet'
  } else {
    deviceType = 'Desktop'
  }
  
  return {
    userAgent: ua,
    platform,
    deviceType,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }
}

