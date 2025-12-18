// Error handling utility

/**
 * Get user-friendly error message without exposing sensitive information
 */
export function getSafeErrorMessage(error) {
  // Don't expose internal errors to users
  if (error instanceof Error) {
    // Log full error for debugging (in production, send to error tracking service)
    console.error('Error:', error)
    
    // Return generic user-friendly message
    return 'An error occurred. Please try again or contact support if the problem persists.'
  }
  
  // Handle string errors
  if (typeof error === 'string') {
    // Only return safe error messages
    const safeMessages = [
      'Invalid email or password',
      'Please enter a valid email address',
      'Password must be at least 8 characters',
      'Passwords do not match',
      'An account with this email already exists',
    ]
    
    if (safeMessages.some(msg => error.includes(msg))) {
      return error
    }
    
    return 'An error occurred. Please try again.'
  }
  
  return 'An unexpected error occurred. Please try again.'
}

/**
 * Log error securely (in production, send to error tracking service)
 */
export function logError(error, context = {}) {
  const errorData = {
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
  }
  
  // In production, send to error tracking service (Sentry, LogRocket, etc.)
  console.error('Error logged:', errorData)
  
  // Store in localStorage for debugging (remove in production)
  const errors = JSON.parse(localStorage.getItem('rand_errors') || '[]')
  errors.push(errorData)
  // Keep only last 10 errors
  if (errors.length > 10) {
    errors.shift()
  }
  localStorage.setItem('rand_errors', JSON.stringify(errors))
}

