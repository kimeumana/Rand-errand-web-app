// Security utility functions

/**
 * Sanitize user input to prevent XSS attacks
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  }
  
  return input.replace(/[&<>"'/]/g, (char) => map[char])
}

/**
 * Validate email format
 */
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate phone number (Kenyan format)
 */
export function validatePhone(phone) {
  const phoneRegex = /^(\+254|0)[17]\d{8}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

/**
 * Check password strength
 */
export function checkPasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  }
  
  const strength = Object.values(checks).filter(Boolean).length
  
  return {
    strength, // 0-5
    checks,
    isStrong: strength >= 4,
    feedback: getPasswordFeedback(checks)
  }
}

function getPasswordFeedback(checks) {
  const feedback = []
  if (!checks.length) feedback.push('At least 8 characters')
  if (!checks.uppercase) feedback.push('One uppercase letter')
  if (!checks.lowercase) feedback.push('One lowercase letter')
  if (!checks.number) feedback.push('One number')
  if (!checks.special) feedback.push('One special character')
  return feedback
}

/**
 * Sanitize HTML content
 */
export function sanitizeHTML(html) {
  const div = document.createElement('div')
  div.textContent = html
  return div.innerHTML
}

/**
 * Validate card number (Luhn algorithm)
 */
export function validateCardNumber(cardNumber) {
  const cleaned = cardNumber.replace(/\s/g, '')
  if (!/^\d+$/.test(cleaned)) return false
  
  let sum = 0
  let isEven = false
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i])
    
    if (isEven) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

/**
 * Format card number with spaces
 */
export function formatCardNumber(value) {
  const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
  const matches = v.match(/\d{4,16}/g)
  const match = matches && matches[0] || ''
  const parts = []
  
  for (let i = 0, len = match.length; i < len; i += 4) {
    parts.push(match.substring(i, i + 4))
  }
  
  if (parts.length) {
    return parts.join(' ')
  } else {
    return v
  }
}

/**
 * Validate CVV
 */
export function validateCVV(cvv) {
  return /^\d{3,4}$/.test(cvv)
}

/**
 * Validate expiry date
 */
export function validateExpiryDate(expiry) {
  const regex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/
  if (!regex.test(expiry)) return false
  
  const [month, year] = expiry.split('/')
  const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1)
  const now = new Date()
  
  return expiryDate > now
}

/**
 * Rate limiting helper
 */
export class RateLimiter {
  constructor(maxAttempts = 5, windowMs = 15 * 60 * 1000) { // 5 attempts per 15 minutes
    this.maxAttempts = maxAttempts
    this.windowMs = windowMs
    this.attempts = new Map()
  }
  
  isAllowed(key) {
    const now = Date.now()
    const userAttempts = this.attempts.get(key) || []
    
    // Remove old attempts outside the window
    const recentAttempts = userAttempts.filter(time => now - time < this.windowMs)
    
    if (recentAttempts.length >= this.maxAttempts) {
      const oldestAttempt = recentAttempts[0]
      const timeUntilReset = this.windowMs - (now - oldestAttempt)
      return {
        allowed: false,
        timeUntilReset: Math.ceil(timeUntilReset / 1000 / 60) // minutes
      }
    }
    
    recentAttempts.push(now)
    this.attempts.set(key, recentAttempts)
    
    return { allowed: true }
  }
  
  reset(key) {
    this.attempts.delete(key)
  }
}

/**
 * Generate secure token (for CSRF protection)
 */
export function generateToken() {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Validate amount (prevent negative or invalid amounts)
 */
export function validateAmount(amount) {
  const num = parseFloat(amount)
  return !isNaN(num) && num > 0 && num <= 10000000 // Max 10M KSh
}

