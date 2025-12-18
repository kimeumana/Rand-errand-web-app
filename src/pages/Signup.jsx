import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PasswordStrength from '../components/PasswordStrength'
import { sanitizeInput, validateEmail, validatePhone, checkPasswordStrength } from '../utils/security'
import { getSafeErrorMessage } from '../utils/errorHandler'
import './Signup.css'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('Kenya')
  const [city, setCity] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Sanitize all inputs
    const sanitizedName = sanitizeInput(name.trim())
    const sanitizedEmail = sanitizeInput(email.trim().toLowerCase())
    const sanitizedPhone = phone.trim()
    const sanitizedCity = sanitizeInput(city.trim())
    const sanitizedCountry = sanitizeInput(country.trim())
    
    // Validate inputs
    if (!sanitizedName || sanitizedName.length < 2) {
      setError('Please enter a valid name (at least 2 characters)')
      return
    }

    if (!validateEmail(sanitizedEmail)) {
      setError('Please enter a valid email address')
      return
    }

    if (!validatePhone(sanitizedPhone)) {
      setError('Please enter a valid Kenyan phone number (e.g., 0712345678 or +254712345678)')
      return
    }

    if (!sanitizedCity || sanitizedCity.length < 2) {
      setError('Please enter your city or town')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const passwordCheck = checkPasswordStrength(password)
    if (!passwordCheck.isStrong) {
      setError(`Password is too weak. ${passwordCheck.feedback.join(', ')}`)
      return
    }

    setLoading(true)

    const result = await signup(
      sanitizedName,
      sanitizedEmail,
      password,
      sanitizedPhone,
      { city: sanitizedCity, country: sanitizedCountry }
    )
    
    if (result.success) {
      navigate('/')
    } else {
      setError(getSafeErrorMessage(result.error || 'Failed to create account. Please try again.'))
    }
    
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-logo">RAND</h1>
          <h2>Create Account</h2>
          <p>Join RAND and start managing errands</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your Gmail address"
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+254 700 000 000"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Country</label>
              <select value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="Kenya">Kenya</option>
                <option value="United States">United States</option>
                <option value="Australia">Australia</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
            </div>
            <div className="form-group">
              <label>City / Town</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Nairobi"
                required
              />
            </div>
          </div>

          <div className="form-note">
            <p>On RAND everyone can post errands and sign up to complete them. No role switch needed.</p>
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              required
              minLength={8}
            />
            <PasswordStrength password={password} />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup

