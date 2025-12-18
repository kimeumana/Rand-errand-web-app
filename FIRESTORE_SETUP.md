# Firestore Setup Guide for RAND Application

## Overview
This application uses Firebase Firestore for real-time chat, online/offline status tracking, and read receipts.

## Firestore Database Structure

### Collections

#### 1. `errands/{errandId}/messages`
Stores chat messages for each errand.

**Document Structure:**
```javascript
{
  senderId: number,           // User ID of sender
  senderRole: string,         // 'tasker' or 'doer'
  name: string,               // Sender's name
  avatar: string,             // Sender's avatar initials
  message: string,            // Message content
  createdAt: Timestamp,       // Server timestamp
  readBy: {                   // Map of userId -> timestamp
    "userId": Timestamp
  },
  readAt: Timestamp | null    // First read timestamp
}
```

#### 2. `presence/{userId}`
Tracks user online/offline status.

**Document Structure:**
```javascript
{
  status: string,             // 'online' or 'offline'
  lastSeen: Timestamp,        // Last seen timestamp
  updatedAt: Timestamp        // Last update timestamp
}
```

## Firestore Security Rules

Add these rules to your Firestore database in the Firebase Console:

1. Go to Firebase Console → Firestore Database → Rules
2. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to get user ID from auth token
    function getUserId() {
      return request.auth.uid;
    }
    
    // Messages subcollection under errands
    match /errands/{errandId}/messages/{messageId} {
      // Allow read if user is authenticated
      allow read: if isAuthenticated();
      
      // Allow create if user is authenticated
      allow create: if isAuthenticated() 
        && request.resource.data.senderId == getUserId();
      
      // Allow update only to mark messages as read
      allow update: if isAuthenticated()
        && request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['readBy', 'readAt']);
    }
    
    // User presence documents
    match /presence/{userId} {
      // Allow read if user is authenticated
      allow read: if isAuthenticated();
      
      // Allow write only to own presence document
      allow write: if isAuthenticated() 
        && userId == getUserId();
    }
    
    // Default deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Important Notes

### For Development/Testing
If you're still in development mode, you can use these more permissive rules temporarily:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

⚠️ **WARNING:** These rules allow anyone to read/write. Only use for development!

### Production Rules
For production, implement proper authentication:
1. Integrate Firebase Authentication
2. Store user IDs in the auth token
3. Use the security rules above with proper user ID validation

## Setting Up Firestore

1. **Enable Firestore Database:**
   - Go to Firebase Console → Firestore Database
   - Click "Create database"
   - Choose "Start in test mode" (for development) or "Production mode" (with rules above)

2. **Create Indexes (if needed):**
   - Firestore may prompt you to create indexes for queries
   - Click the link in the error message to create them automatically

3. **Test the Connection:**
   - Run the application: `npm run dev`
   - Log in and open an errand chat
   - Messages should sync in real-time

## Troubleshooting

### Messages not appearing
- Check browser console for errors
- Verify Firestore rules allow read/write
- Check that `errandId` is being passed correctly

### Online status not updating
- Verify presence collection exists
- Check that user IDs match between AuthContext and Firestore
- Ensure security rules allow write to `/presence/{userId}`

### Read receipts not working
- Verify `readBy` field is being updated
- Check that other user's ID matches the key in `readBy` object
- Ensure security rules allow updates to `readBy` field

## Next Steps

1. **Implement Firebase Authentication:**
   - Replace localStorage auth with Firebase Auth
   - Use Firebase Auth tokens for security rules

2. **Add Message Notifications:**
   - Use Firebase Cloud Messaging (FCM) for push notifications
   - Notify users when they receive new messages

3. **Optimize Queries:**
   - Add pagination for message history
   - Implement message deletion/editing

4. **Add Typing Indicators:**
   - Create a `typing` subcollection under errands
   - Show when other user is typing

