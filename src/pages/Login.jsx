import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { RateLimiter, sanitizeInput, checkPasswordStrength } from '../utils/security'
import { getSafeErrorMessage } from '../utils/errorHandler'
import { logLoginAttempt, calculateRiskScore, getDeviceInfo } from '../services/auditLogService'
import PasswordStrength from '../components/PasswordStrength'
import SecurityTip from '../components/SecurityTip'
import './Login.css'

// Rate limiter instance
const rateLimiter = new RateLimiter(5, 15 * 60 * 1000) // 5 attempts per 15 minutes

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [timeUntilReset, setTimeUntilReset] = useState(null)
  const [showPasswordStrength, setShowPasswordStrength] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showSecurityTip, setShowSecurityTip] = useState(false)
  const [suspiciousWarning, setSuspiciousWarning] = useState(null)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    // Check rate limit on mount
    const checkRateLimit = () => {
      const result = rateLimiter.isAllowed(email || 'default')
      if (!result.allowed) {
        setTimeUntilReset(result.timeUntilReset)
      } else {
        setTimeUntilReset(null)
      }
    }
    
    if (email) {
      checkRateLimit()
    }
  }, [email])

  useEffect(() => {
    // Show security tip randomly
    const tipTimer = setTimeout(() => {
      if (Math.random() > 0.7) {
        setShowSecurityTip(true)
      }
    }, 5000)

    return () => clearTimeout(tipTimer)
  }, [])

  const detectSuspiciousActivity = (email, password) => {
    const warnings = []
    
    // Check for common patterns
    if (password.length < 6) {
      warnings.push('Very short password detected')
    }
    
    // Check for repeated characters
    if (/(.)\1{3,}/.test(password)) {
      warnings.push('Password contains repeated characters')
    }
    
    // Check for sequential patterns
    if (/12345|abcde|qwerty/i.test(password)) {
      warnings.push('Password contains sequential patterns')
    }
    
    // Check email for suspicious domains
    if (email.includes('temp') || email.includes('test') || email.includes('fake')) {
      warnings.push('Suspicious email domain detected')
    }
    
    // Check failed attempts
    if (failedAttempts >= 3) {
      warnings.push('Multiple failed login attempts detected')
    }
    
    return warnings
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuspiciousWarning(null)
    
    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(email.trim().toLowerCase())
    const sanitizedPassword = password.trim()
    
    // Check password strength
    const passwordCheck = checkPasswordStrength(sanitizedPassword)
    if (passwordCheck.strength < 3) {
      setShowPasswordStrength(true)
    }
    
    // Detect suspicious activity
    const suspiciousWarnings = detectSuspiciousActivity(sanitizedEmail, sanitizedPassword)
    if (suspiciousWarnings.length > 0) {
      setSuspiciousWarning({
        type: 'warning',
        message: `⚠️ Security Alert: ${suspiciousWarnings[0]}`,
        details: suspiciousWarnings,
      })
    }
    
    // Check rate limiting
    const rateLimitCheck = rateLimiter.isAllowed(sanitizedEmail)
    if (!rateLimitCheck.allowed) {
      const warning = `🚨 Too many login attempts detected. Account temporarily locked. Try again in ${rateLimitCheck.timeUntilReset} minutes.`
      setError(warning)
      setTimeUntilReset(rateLimitCheck.timeUntilReset)
      
      // Log suspicious activity
      const deviceInfo = getDeviceInfo()
      const riskScore = calculateRiskScore({
        success: false,
        rateLimited: true,
        failedAttempts: failedAttempts + 1,
      })
      
      await logLoginAttempt({
        email: sanitizedEmail,
        success: false,
        reason: 'Rate limit exceeded',
        deviceType: deviceInfo.deviceType,
        platform: deviceInfo.platform,
        riskScore,
        warning: 'Rate limit exceeded',
        rateLimited: true,
      })
      
      return
    }
    
    setLoading(true)

    const result = await login(sanitizedEmail, sanitizedPassword)
    
    // Get device info for audit log
    const deviceInfo = getDeviceInfo()
    const isUnusualTime = new Date().getHours() < 6 || new Date().getHours() > 23
    
    if (result.success) {
      rateLimiter.reset(sanitizedEmail)
      setFailedAttempts(0)
      
      // Log successful login
      const riskScore = calculateRiskScore({
        success: true,
        unusualTime: isUnusualTime,
      })
      
      await logLoginAttempt({
        email: sanitizedEmail,
        success: true,
        deviceType: deviceInfo.deviceType,
        platform: deviceInfo.platform,
        userAgent: deviceInfo.userAgent,
        timezone: deviceInfo.timezone,
        riskScore,
      })
      
      navigate('/')
    } else {
      const newFailedAttempts = failedAttempts + 1
      setFailedAttempts(newFailedAttempts)
      
      // Calculate risk score
      const riskScore = calculateRiskScore({
        success: false,
        failedAttempts: newFailedAttempts,
        unusualTime: isUnusualTime,
      })
      
      // Log failed attempt
      await logLoginAttempt({
        email: sanitizedEmail,
        success: false,
        reason: result.error || 'Invalid credentials',
        deviceType: deviceInfo.deviceType,
        platform: deviceInfo.platform,
        riskScore,
        failedAttempts: newFailedAttempts,
        warning: newFailedAttempts >= 3 ? 'Multiple failed attempts' : null,
      })
      
      // Show clear incorrect password message
      setError('Incorrect email or password. Please check and try again.')
      
      // Show suspicious warning if multiple failures
      if (newFailedAttempts >= 3) {
        setSuspiciousWarning({
          type: 'danger',
          message: '🚨 Multiple failed login attempts detected. Your account may be at risk.',
          details: ['Consider changing your password', 'Enable two-factor authentication', 'Contact support if this was not you'],
        })
      }
      
      setTimeUntilReset(rateLimitCheck.timeUntilReset)
    }
    
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-logo">RAND</h1>
          <h2>Welcome Back</h2>
          <p>Sign in to your account</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        
        {suspiciousWarning && (
          <div className={`suspicious-warning ${suspiciousWarning.type}`}>
            <div className="warning-header">
              <span className="warning-icon">⚠️</span>
              <strong>{suspiciousWarning.message}</strong>
            </div>
            {suspiciousWarning.details && suspiciousWarning.details.length > 0 && (
              <ul className="warning-details">
                {suspiciousWarning.details.map((detail, idx) => (
                  <li key={idx}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setShowPasswordStrength(e.target.value.length > 0)
              }}
              placeholder="Enter your password"
              required
              className={error ? 'input-error' : ''}
            />
            {showPasswordStrength && <PasswordStrength password={password} />}
            <button
              type="button"
              className="show-password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide password' : 'Show password'}
            </button>
          </div>

          {timeUntilReset && (
            <div className="rate-limit-warning">
              ⏱️ Account locked. Try again in {timeUntilReset} minute{timeUntilReset !== 1 ? 's' : ''}.
            </div>
          )}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>

        <div className="auth-demo">
          <p>Demo Accounts:</p>
          <div className="demo-accounts">
            <button onClick={() => { setEmail('admin.rand@gmail.com'); setPassword('password') }} className="demo-btn">
              Admin
            </button>
            <button onClick={() => { setEmail('faith.wanjiru@gmail.com'); setPassword('password') }} className="demo-btn">
              Faith
            </button>
            <button onClick={() => { setEmail('brian.omondi@gmail.com'); setPassword('password') }} className="demo-btn">
              Brian
            </button>
          </div>
        </div>
      </div>

      {showSecurityTip && <SecurityTip onClose={() => setShowSecurityTip(false)} />}
    </div>
  )
}

export default Login
