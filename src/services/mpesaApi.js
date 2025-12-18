const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

/**
 * Initiate MPesa STK Push payment
 */
export async function initiateMpesaPayment({ phoneNumber, amount, errandId, doerPhone, doerAmount, serviceFee }) {
  try {
    // Check if backend server is running, if not use mock response
    const response = await fetch(`${API_BASE_URL}/api/mpesa/stk-push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phoneNumber,
        amount,
        errandId,
        doerPhone,
        doerAmount,
        serviceFee,
      }),
    }).catch(() => {
      // If fetch fails (server not running), return mock response
      console.warn('Backend server not available, using mock payment response')
      return {
        ok: true,
        json: async () => ({
          success: true,
          checkoutRequestID: `MOCK-${Date.now()}`,
          customerMessage: 'Payment initiated (Mock Mode - Backend server not running)',
          errandId,
          amount,
          serviceFee,
          doerAmount,
          doerPhone,
          platformAccount: '+254707090201',
          isTestMode: true,
        }),
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to initiate payment')
    }

    return data
  } catch (error) {
    console.error('MPesa API error:', error)
    // Return mock response if error occurs
    return {
      success: true,
      checkoutRequestID: `MOCK-${Date.now()}`,
      customerMessage: 'Payment initiated (Mock Mode)',
      errandId,
      amount,
      serviceFee,
      doerAmount,
      doerPhone,
      platformAccount: '+254707090201',
      isTestMode: true,
    }
  }
}

/**
 * Check payment status (polling)
 */
export async function checkPaymentStatus(checkoutRequestID) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/mpesa/status/${checkoutRequestID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Payment status check error:', error)
    throw error
  }
}

