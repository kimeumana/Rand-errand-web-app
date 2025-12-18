import { useState, useEffect } from 'react'
import './SecurityTip.css'

const SECURITY_TIPS = [
  {
    id: 1,
    type: 'phishing',
    title: '⚠️ Phishing Warning',
    message: 'Never share your password or enter credentials on suspicious websites. Always verify the URL before logging in.',
    icon: '🎣',
  },
  {
    id: 2,
    type: 'password',
    title: '🔒 Strong Password Reminder',
    message: 'Use a unique password with at least 8 characters, including uppercase, lowercase, numbers, and special characters.',
    icon: '🔐',
  },
  {
    id: 3,
    type: 'mfa',
    title: '🛡️ Enable Two-Factor Authentication',
    message: 'Add an extra layer of security by enabling MFA. This helps protect your account even if your password is compromised.',
    icon: '🔑',
  },
  {
    id: 4,
    type: 'suspicious',
    title: '👁️ Watch for Suspicious Activity',
    message: 'If you notice unusual login attempts or activity, report it immediately and change your password.',
    icon: '🚨',
  },
]

function SecurityTip({ onClose }) {
  const [currentTip, setCurrentTip] = useState(null)

  useEffect(() => {
    // Show a random tip after 3 seconds
    const timer = setTimeout(() => {
      const randomTip = SECURITY_TIPS[Math.floor(Math.random() * SECURITY_TIPS.length)]
      setCurrentTip(randomTip)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  if (!currentTip) return null

  return (
    <div className="security-tip-overlay" onClick={onClose}>
      <div className="security-tip" onClick={(e) => e.stopPropagation()}>
        <button className="tip-close" onClick={onClose}>×</button>
        <div className="tip-icon">{currentTip.icon}</div>
        <h3 className="tip-title">{currentTip.title}</h3>
        <p className="tip-message">{currentTip.message}</p>
        <button className="tip-dismiss" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  )
}

export default SecurityTip

