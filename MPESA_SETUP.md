# MPesa Integration Setup

## Quick Start

### 1. Start the Backend Server

Open a terminal and run:
```bash
cd server
npm install
npm run dev
```

The backend will run on `http://localhost:3001`

### 2. Start the Frontend

In another terminal, run:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Configuration

### Backend Configuration (`server/.env`)

Create a `.env` file in the `server` folder with your MPesa credentials:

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

### Service Fee Configuration

- **Service Fee:** 20 KES (fixed)
- **Service Fee Recipient:** +254707090201
- **Doer Receives:** Total amount minus 20 KES service fee

## How It Works

1. User clicks "Make Payment" in chat or errand details
2. User enters their M-Pesa phone number
3. Backend initiates STK Push via MPesa API
4. User receives prompt on their phone
5. User enters PIN to authorize
6. MPesa sends callback to backend
7. Backend processes payment:
   - Sends 20 KES service fee to +254707090201
   - Sends remaining amount to doer
   - Records transaction in Firestore

## Testing

For testing/development, the server will return mock responses if the MPesa API is not fully configured. Check the browser console and server logs for details.

## Production Deployment

1. Update `CALLBACK_URL` to your production server URL
2. Use production MPesa credentials (not test keys)
3. Ensure your server is publicly accessible for webhooks
4. Set `NODE_ENV=production`

