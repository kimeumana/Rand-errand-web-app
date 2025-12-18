import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initiateSTKPush, handleCallback } from './mpesaService.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'MPesa API server is running' })
})

// Initiate STK Push
app.post('/api/mpesa/stk-push', async (req, res) => {
  try {
    const { phoneNumber, amount, errandId, doerPhone, doerAmount, serviceFee } = req.body

    if (!phoneNumber || !amount || !errandId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: phoneNumber, amount, errandId' 
      })
    }

    // Format phone number (ensure it starts with 254)
    let formattedPhone = phoneNumber.replace(/\D/g, '')
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1)
    } else if (!formattedPhone.startsWith('254')) {
      formattedPhone = '254' + formattedPhone
    }

    const result = await initiateSTKPush({
      phoneNumber: formattedPhone,
      amount: parseFloat(amount),
      errandId,
      doerPhone,
      doerAmount: parseFloat(doerAmount || amount - serviceFee),
      serviceFee: parseFloat(serviceFee || 20),
    })

    res.json(result)
  } catch (error) {
    console.error('STK Push error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to initiate payment' 
    })
  }
})

// Handle MPesa callback
app.post('/api/mpesa/callback', async (req, res) => {
  try {
    const callbackData = req.body
    await handleCallback(callbackData)
    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Callback error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 MPesa API server running on http://localhost:${PORT}`)
})

