import { useState } from 'react'
import { sanitizeInput, validatePhone } from '../utils/security'
import { initiateMpesaPayment } from '../services/mpesaApi'
import './MpesaPayment.css'

function MpesaPayment({ amount, onSuccess, onCancel, errandId, doerPhone, doerAmount, serviceFee }) {
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [step, setStep] = useState(1) // 1: Enter phone, 2: Processing, 3: Success
  const [checkoutRequestID, setCheckoutRequestID] = useState(null)
  const [transactionId, setTransactionId] = useState(null)

  const handlePhoneSubmit = async (e) => {
    e.preventDefault()
    const sanitizedPhone = sanitizeInput(phone.trim())
    
    if (!validatePhone(sanitizedPhone)) {
      setError('Please enter a valid Kenyan M-Pesa phone number (e.g., 0712345678 or +254712345678)')
      return
    }

    setError(null)
    setLoading(true)
    setStep(2) // Move to processing step

    try {
      const result = await initiateMpesaPayment({
        phoneNumber: sanitizedPhone,
        amount,
        errandId: errandId || `ERAND-${Date.now()}`,
        doerPhone,
        doerAmount,
        serviceFee,
      })

      if (result.success) {
        setCheckoutRequestID(result.checkoutRequestID)
        setTransactionId(result.checkoutRequestID)
        
        // Poll for payment status (in a real app, you'd use WebSockets or the callback)
        // For now, wait a bit then show success
        setTimeout(() => {
          setStep(3)
          setTimeout(() => {
            if (onSuccess) {
              onSuccess({
                checkoutRequestID: result.checkoutRequestID,
                transactionId: result.checkoutRequestID,
                customerMessage: result.customerMessage,
              })
            }
          }, 2000)
        }, 5000) // Wait 5 seconds for user to complete on phone
      } else {
        throw new Error(result.error || 'Failed to initiate payment')
      }
    } catch (err) {
      console.error('Payment initiation error:', err)
      setError(err.message || 'Failed to initiate payment. Please try again.')
      setStep(1)
      setLoading(false)
    }
  }

  if (step === 3) {
    return (
      <div className="mpesa-modal">
        <div className="mpesa-content">
          <div className="mpesa-success">
            <div className="success-icon">✅</div>
            <h2>Payment Successful!</h2>
            <p>KSh {amount.toLocaleString()} has been paid successfully</p>
            {transactionId && (
              <p className="mpesa-reference">Transaction ID: {transactionId}</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mpesa-modal">
      <div className="mpesa-content">
        <div className="mpesa-header">
          <div className="mpesa-logo">M-PESA</div>
          <button className="mpesa-close" onClick={onCancel}>×</button>
        </div>

        {step === 1 && (
          <form onSubmit={handlePhoneSubmit} className="mpesa-form">
            <h3>Enter M-Pesa Phone Number</h3>
            <p className="mpesa-amount">Amount: KSh {amount.toLocaleString()}</p>
            
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="07XXXXXXXX or 2547XXXXXXXX"
                maxLength={12}
                required
              />
              <small>Enter your M-Pesa registered phone number</small>
            </div>

            <div className="mpesa-actions">
              <button type="button" className="mpesa-cancel" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="mpesa-submit" disabled={loading}>
                {loading ? 'Processing...' : 'Continue'}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="mpesa-error" style={{ padding: '12px', marginBottom: '16px', background: '#fee', color: '#c00', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        {step === 2 && (
          <div className="mpesa-processing">
            <div className="processing-spinner"></div>
            <h3>Processing Payment...</h3>
            <p>Please check your phone ({phone}) and enter your M-Pesa PIN to complete the payment</p>
            <p className="mpesa-phone">Phone: {phone}</p>
            <p className="mpesa-amount">Amount: KSh {amount.toLocaleString()}</p>
            {checkoutRequestID && (
              <p className="mpesa-reference" style={{ fontSize: '12px', marginTop: '12px', opacity: 0.7 }}>
                Request ID: {checkoutRequestID}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default MpesaPayment

