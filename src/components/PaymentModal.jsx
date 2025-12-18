import { useState } from 'react'
import MpesaPayment from './MpesaPayment'
import { validateCardNumber, validateCVV, validateExpiryDate, formatCardNumber, sanitizeInput } from '../utils/security'
import './PaymentModal.css'

const SERVICE_FEE_FLAT = 20 // KSh 20 service fee
const MPESA_PLATFORM_ACCOUNT = '+254707090201'

function PaymentModal({ amount, onSuccess, onCancel, payerType = 'tasker', errandId, doerPhone }) {
  const [paymentMethod, setPaymentMethod] = useState(null)
  const [showMpesa, setShowMpesa] = useState(false)
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  })
  const [cardErrors, setCardErrors] = useState({})

  const serviceFee = SERVICE_FEE_FLAT
  const totalAmount = amount + serviceFee
  const doerAmount = amount // Amount doer receives (service fee goes to platform account)

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method)
    if (method === 'mpesa') {
      setShowMpesa(true)
    }
  }

  const handleMpesaSuccess = () => {
    setShowMpesa(false)
    if (onSuccess) {
      onSuccess({
        method: 'mpesa',
        amount: totalAmount,
        serviceFee,
        doerAmount,
        platformAccount: MPESA_PLATFORM_ACCOUNT,
        platformAmount: serviceFee,
        recipientAmount: doerAmount,
        transactionId: `MPESA${Date.now().toString().slice(-8)}`
      })
    }
  }

  const handleCardPayment = (cardType) => {
    // Validate card data
    const errors = {}
    
    if (!validateCardNumber(cardData.number)) {
      errors.number = 'Invalid card number'
    }
    
    if (!validateExpiryDate(cardData.expiry)) {
      errors.expiry = 'Invalid or expired date'
    }
    
    if (!validateCVV(cardData.cvv)) {
      errors.cvv = 'Invalid CVV'
    }
    
    if (!cardData.name || cardData.name.trim().length < 2) {
      errors.name = 'Please enter cardholder name'
    }
    
    if (Object.keys(errors).length > 0) {
      setCardErrors(errors)
      return
    }
    
    setCardErrors({})
    
    // Simulate card payment
    setTimeout(() => {
      if (onSuccess) {
        onSuccess({
          method: cardType,
          amount: totalAmount,
          serviceFee,
          doerAmount,
          platformAccount: MPESA_PLATFORM_ACCOUNT,
          platformAmount: serviceFee,
          recipientAmount: doerAmount,
          transactionId: `${cardType.toUpperCase()}${Date.now().toString().slice(-8)}`
        })
      }
    }, 2000)
  }

  const handleCardInputChange = (field, value) => {
    let sanitizedValue = sanitizeInput(value)
    
    if (field === 'number') {
      sanitizedValue = formatCardNumber(value)
    } else if (field === 'expiry') {
      // Format as MM/YY
      sanitizedValue = value.replace(/\D/g, '')
      if (sanitizedValue.length >= 2) {
        sanitizedValue = sanitizedValue.substring(0, 2) + '/' + sanitizedValue.substring(2, 4)
      }
    } else if (field === 'cvv') {
      sanitizedValue = value.replace(/\D/g, '').substring(0, 3)
    } else if (field === 'name') {
      sanitizedValue = value.replace(/[^a-zA-Z\s]/g, '')
    }
    
    setCardData(prev => ({ ...prev, [field]: sanitizedValue }))
    // Clear error when user starts typing
    if (cardErrors[field]) {
      setCardErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  if (showMpesa) {
    return (
      <MpesaPayment
        amount={totalAmount}
        onSuccess={(paymentResult) => {
          handleMpesaSuccess({
            ...paymentResult,
            transactionId: paymentResult.transactionId || `MPESA${Date.now().toString().slice(-8)}`,
            doerAmount,
            serviceFee,
            platformAccount: MPESA_PLATFORM_ACCOUNT,
            platformAmount: serviceFee,
            recipientAmount: doerAmount,
            doerPhone,
          })
        }}
        onCancel={() => setShowMpesa(false)}
        errandId={errandId}
        doerPhone={doerPhone}
        doerAmount={doerAmount}
        serviceFee={serviceFee}
      />
    )
  }

  return (
    <div className="payment-modal-overlay" onClick={onCancel}>
      <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="payment-header">
          <h2>Complete Payment</h2>
          <button className="payment-close" onClick={onCancel}>×</button>
        </div>

        <div className="payment-summary">
          <div className="payment-row">
            <span>Errand Payment:</span>
            <span>KSh {amount.toLocaleString()}</span>
          </div>
          <div className="payment-row service-fee">
            <span>Service Fee (KSh {SERVICE_FEE_FLAT}):</span>
            <span>KSh {serviceFee.toLocaleString()}</span>
          </div>
          <div className="payment-row total">
            <span>Total Amount:</span>
            <span>KSh {totalAmount.toLocaleString()}</span>
          </div>
          <div className="payment-note">
            <small>💡 The doer will receive KSh {doerAmount.toLocaleString()}; KSh {serviceFee.toLocaleString()} is charged as a service fee to {MPESA_PLATFORM_ACCOUNT}.</small>
          </div>
        </div>

        {!paymentMethod ? (
          <div className="payment-methods">
            <h3>Select Payment Method</h3>
            <div className="payment-method-grid">
              <button
                className="payment-method-btn mpesa"
                onClick={() => handlePaymentMethodSelect('mpesa')}
              >
                <div className="method-icon">📱</div>
                <div className="method-name">M-Pesa</div>
                <div className="method-desc">Mobile Money</div>
              </button>
              <button
                className="payment-method-btn visa"
                onClick={() => handlePaymentMethodSelect('visa')}
              >
                <div className="method-icon">💳</div>
                <div className="method-name">Visa</div>
                <div className="method-desc">Credit/Debit Card</div>
              </button>
              <button
                className="payment-method-btn mastercard"
                onClick={() => handlePaymentMethodSelect('mastercard')}
              >
                <div className="method-icon">💳</div>
                <div className="method-name">Mastercard</div>
                <div className="method-desc">Credit/Debit Card</div>
              </button>
            </div>
          </div>
        ) : paymentMethod === 'visa' || paymentMethod === 'mastercard' ? (
          <div className="card-payment-form">
            <h3>Card Details</h3>
            <div className="form-group">
              <label>Card Number</label>
              <input
                type="text"
                value={cardData.number}
                onChange={(e) => handleCardInputChange('number', e.target.value)}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                required
              />
              {cardErrors.number && <span className="field-error">{cardErrors.number}</span>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Expiry Date</label>
                <input
                  type="text"
                  value={cardData.expiry}
                  onChange={(e) => handleCardInputChange('expiry', e.target.value)}
                  placeholder="MM/YY"
                  maxLength={5}
                  required
                />
                {cardErrors.expiry && <span className="field-error">{cardErrors.expiry}</span>}
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="password"
                  value={cardData.cvv}
                  onChange={(e) => handleCardInputChange('cvv', e.target.value)}
                  placeholder="123"
                  maxLength={3}
                  required
                />
                {cardErrors.cvv && <span className="field-error">{cardErrors.cvv}</span>}
              </div>
            </div>
            <div className="form-group">
              <label>Cardholder Name</label>
              <input
                type="text"
                value={cardData.name}
                onChange={(e) => handleCardInputChange('name', e.target.value)}
                placeholder="John Doe"
                required
              />
              {cardErrors.name && <span className="field-error">{cardErrors.name}</span>}
            </div>
            <div className="card-actions">
              <button className="card-cancel" onClick={() => setPaymentMethod(null)}>
                Back
              </button>
              <button
                className="card-submit"
                onClick={() => handleCardPayment(paymentMethod)}
              >
                Pay KSh {totalAmount.toLocaleString()}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default PaymentModal

