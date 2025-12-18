import { checkPasswordStrength } from '../utils/security'
import './PasswordStrength.css'

function PasswordStrength({ password }) {
  if (!password) return null

  const { strength, feedback } = checkPasswordStrength(password)

  const getStrengthLabel = () => {
    if (strength <= 2) return 'Weak'
    if (strength <= 3) return 'Fair'
    if (strength <= 4) return 'Good'
    return 'Strong'
  }

  const getStrengthColor = () => {
    if (strength <= 2) return 'weak'
    if (strength <= 3) return 'fair'
    if (strength <= 4) return 'good'
    return 'strong'
  }

  return (
    <div className="password-strength">
      <div className="strength-bar">
        <div 
          className={`strength-fill ${getStrengthColor()}`}
          style={{ width: `${(strength / 5) * 100}%` }}
        />
      </div>
      <div className="strength-info">
        <span className={`strength-label ${getStrengthColor()}`}>
          {getStrengthLabel()}
        </span>
        {feedback.length > 0 && (
          <div className="strength-feedback">
            {feedback.map((item, index) => (
              <span key={index} className="feedback-item">• {item}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PasswordStrength

