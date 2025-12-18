# MPesa Payment Server

Backend server for handling MPesa STK Push payments.

## Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Create `.env` file:**
   Copy the keys from your MPesa provider and create a `.env` file:
   ```env
   MPESA_SECRET_KEY=lip_sk_test_5816c97afafd18cb8302e63834e4c8c06f047353e3baf8509807b1179646cf10
   MPESA_PUBLIC_KEY=lip_pk_test_bdd7986e810e67c428e7ed4f7ae5478a7a024df2ddde2188f024c5e00b459a8e
   MPESA_SHORTCODE=174379
   MPESA_PASSKEY=your_passkey_here
   MPESA_CONSUMER_KEY=your_consumer_key
   MPESA_CONSUMER_SECRET=your_consumer_secret
   MPESA_API_BASE_URL=https://sandbox.safaricom.co.ke
   CALLBACK_URL=http://localhost:3001
   PORT=3001
   NODE_ENV=development
   ```

3. **Start the server:**
   ```bash
   npm run dev
   ```

The server will run on `http://localhost:3001`

## API Endpoints

- `POST /api/mpesa/stk-push` - Initiate STK Push payment
- `POST /api/mpesa/callback` - Handle MPesa callback (webhook)
- `GET /health` - Health check

## Important Notes

- The service fee (20 KES) will be sent to `+254707090201`
- The remaining amount goes to the doer
- Make sure your callback URL is publicly accessible for production (use ngrok for local testing)

