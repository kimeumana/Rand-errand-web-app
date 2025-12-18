import axios from 'axios'

const MPESA_SECRET_KEY = process.env.MPESA_SECRET_KEY || 'lip_sk_test_5816c97afafd18cb8302e63834e4c8c06f047353e3baf8509807b1179646cf10'
const MPESA_PUBLIC_KEY = process.env.MPESA_PUBLIC_KEY || 'lip_pk_test_bdd7986e810e67c428e7ed4f7ae5478a7a024df2ddde2188f024c5e00b459a8e'
const SERVICE_FEE_ACCOUNT = '+254707090201'
const MPESA_API_BASE_URL = process.env.MPESA_API_BASE_URL || 'https://sandbox.safaricom.co.ke'

// Note: This is a template. You'll need to adjust based on your actual MPesa API provider
// The keys suggest this might be Pesapal or a similar gateway, not standard Daraja API

/**
 * Initiate STK Push payment
 * This initiates payment from tasker's phone, then splits:
 * - Service fee (20 KES) to platform account (+254707090201)
 * - Remaining amount to doer's account
 */
export async function initiateSTKPush({ phoneNumber, amount, errandId, doerPhone, doerAmount, serviceFee }) {
  try {
    // Format phone number (tasker's phone - payer)
    const formattedPhone = phoneNumber.replace(/\D/g, '')
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1)
    } else if (!formattedPhone.startsWith('254')) {
      formattedPhone = '254' + formattedPhone
    }
    
    // Format doer's phone for receiving payment
    let formattedDoerPhone = doerPhone ? doerPhone.replace(/\D/g, '') : null
    if (formattedDoerPhone) {
      if (formattedDoerPhone.startsWith('0')) {
        formattedDoerPhone = '254' + formattedDoerPhone.substring(1)
      } else if (!formattedDoerPhone.startsWith('254')) {
        formattedDoerPhone = '254' + formattedDoerPhone
      }
    }
    
    // For Lipa Na M-Pesa Online (STK Push)
    // This is a generic implementation - adjust based on your actual API provider
    
    const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0]
    const password = Buffer.from(`${process.env.MPESA_SHORTCODE || '174379'}${process.env.MPESA_PASSKEY || 'your_passkey'}${timestamp}`).toString('base64')
    
    const stkPushPayload = {
      BusinessShortCode: process.env.MPESA_SHORTCODE || '174379',
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: process.env.MPESA_SHORTCODE || '174379',
      PhoneNumber: formattedPhone,
      CallBackURL: `${process.env.CALLBACK_URL || 'http://localhost:3001'}/api/mpesa/callback`,
      AccountReference: `ERAND-${errandId}`,
      TransactionDesc: `Payment: ${serviceFee}KES fee to platform, ${doerAmount}KES to doer (${formattedDoerPhone || 'TBD'})`,
      // Store metadata for callback processing
      Metadata: {
        errandId,
        doerPhone: formattedDoerPhone,
        doerAmount,
        serviceFee,
        platformAccount: SERVICE_FEE_ACCOUNT,
      },
    }

    // Get access token first (if using Daraja API)
    // For other providers, adjust authentication method
    const authResponse = await axios.post(
      `${MPESA_API_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      {},
      {
        auth: {
          username: process.env.MPESA_CONSUMER_KEY || '',
          password: process.env.MPESA_CONSUMER_SECRET || '',
        },
        headers: {
          'Authorization': `Bearer ${MPESA_SECRET_KEY}`,
        },
      }
    )

    const accessToken = authResponse.data?.access_token

    // Initiate STK Push
    const stkResponse = await axios.post(
      `${MPESA_API_BASE_URL}/mpesa/stkpush/v1/processrequest`,
      stkPushPayload,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return {
      success: true,
      checkoutRequestID: stkResponse.data.CheckoutRequestID,
      customerMessage: stkResponse.data.CustomerMessage || 'Please check your phone to complete the payment',
      errandId,
      amount,
      serviceFee,
      doerAmount,
      doerPhone: formattedDoerPhone,
      platformAccount: SERVICE_FEE_ACCOUNT,
      platformAmount: serviceFee,
      recipientAmount: doerAmount,
    }
  } catch (error) {
    console.error('STK Push initiation error:', error.response?.data || error.message)
    
    // For testing/development, return a mock response
    if (process.env.NODE_ENV === 'development') {
      return {
        success: true,
        checkoutRequestID: `TEST-${Date.now()}`,
        customerMessage: 'Please check your phone to complete the payment (TEST MODE)',
        errandId,
        amount,
        serviceFee,
        doerAmount,
        doerPhone: formattedDoerPhone,
        platformAccount: SERVICE_FEE_ACCOUNT,
        platformAmount: serviceFee,
        recipientAmount: doerAmount,
        isTestMode: true,
      }
    }
    
    throw new Error(error.response?.data?.errorMessage || 'Failed to initiate payment')
  }
}

/**
 * Handle MPesa callback
 */
export async function handleCallback(callbackData) {
  try {
    const { Body } = callbackData
    
    if (Body?.stkCallback) {
      const { ResultCode, ResultDesc, CallbackMetadata, CheckoutRequestID } = Body.stkCallback
      
      if (ResultCode === 0) {
        // Payment successful
        const metadata = CallbackMetadata?.Item || []
        const amount = metadata.find(item => item.Name === 'Amount')?.Value
        const receiptNumber = metadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value
        const transactionDate = metadata.find(item => item.Name === 'TransactionDate')?.Value
        const phoneNumber = metadata.find(item => item.Name === 'PhoneNumber')?.Value

        console.log('✅ Payment successful:', {
          receiptNumber,
          amount,
          phoneNumber,
          transactionDate,
          checkoutRequestID,
        })

        // Process payment split:
        // 1. Service fee (20 KES) goes to platform account (+254707090201)
        // 2. Remaining amount goes to doer
        
        // TODO: Implement actual B2C transfer to doer and service fee account
        // This would use MPesa B2C API or your payment gateway's transfer API
        // For now, we log the split:
        
        const metadata = callbackData.Metadata || {}
        const doerPhone = metadata.doerPhone
        const doerAmount = metadata.doerAmount || amount - 20
        const serviceFee = metadata.serviceFee || 20
        
        console.log('💰 Payment Split:')
        console.log(`  - Total received: ${amount} KES`)
        console.log(`  - Service fee (${serviceFee} KES) → ${SERVICE_FEE_ACCOUNT}`)
        console.log(`  - Doer payment (${doerAmount} KES) → ${doerPhone || 'TBD'}`)
        
        // Here you would:
        // 1. Update Firestore with payment record
        // 2. Send service fee (20 KES) to +254707090201 via B2C API
        // 3. Send remaining amount to doer via B2C API
        // 4. Update errand status

        return {
          success: true,
          receiptNumber,
          amount,
          phoneNumber,
          doerPhone,
          doerAmount,
          serviceFee,
          platformAccount: SERVICE_FEE_ACCOUNT,
        }
      } else {
        // Payment failed
        console.error('❌ Payment failed:', ResultDesc)
        return {
          success: false,
          error: ResultDesc,
        }
      }
    }
  } catch (error) {
    console.error('Callback processing error:', error)
    throw error
  }
}

