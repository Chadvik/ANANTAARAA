# Firebase Notification Testing Guide

## Quick Test Methods

### Method 1: Test Script (Recommended for Initial Setup)

1. **Test Firebase Configuration:**
   ```bash
   node test-firebase.js
   ```

2. **Test Sending Notification (with FCM token):**
   ```bash
   node test-firebase.js <YOUR_FCM_TOKEN>
   ```

   This will:
   - ✅ Check if Firebase is configured correctly
   - ✅ Verify service account file exists
   - ✅ Test sending a notification to the provided token

### Method 2: Check Server Startup Logs

1. Start your backend server:
   ```bash
   npm run dev
   ```

2. Look for this message in the console:
   ```
   ✅ Firebase Admin SDK initialized successfully
   ```

   If you see this, Firebase is configured correctly!

### Method 3: Test via API Endpoints (Swagger UI)

1. **Start the server:**
   ```bash
   npm run dev
   ```

2. **Open Swagger UI:**
   - Go to: `http://localhost:7000/api-docs`
   - Find the **"Notifications"** section

3. **Get an Authentication Token:**
   - First, authenticate via `/api/v1/auth/request-otp` and `/api/v1/auth/verify-otp`
   - Copy the `auth_token` from the response

4. **Authorize in Swagger:**
   - Click the **"Authorize"** button at the top
   - Enter your token (with or without "Bearer" prefix)
   - Click **"Authorize"** then **"Close"**

5. **Test Endpoints:**

   **a) Register FCM Token:**
   - Endpoint: `POST /api/v1/notifications/register-token`
   - Body:
     ```json
     {
       "fcm_token": "YOUR_FCM_TOKEN_FROM_MOBILE_APP"
     }
     ```
   - Click **"Try it out"** → Fill in → **"Execute"**

   **b) Send Test Notification to Your Device:**
   - Endpoint: `POST /api/v1/notifications/send-to-device`
   - Body:
     ```json
     {
       "fcm_token": "YOUR_FCM_TOKEN",
       "title": "Test Notification",
       "body": "This is a test from Anantara!",
       "priority": "high"
     }
     ```
   - Click **"Try it out"** → Fill in → **"Execute"**

### Method 4: Test via cURL

1. **Register FCM Token:**
   ```bash
   curl -X POST http://localhost:7000/api/v1/notifications/register-token \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
     -d '{
       "fcm_token": "YOUR_FCM_TOKEN"
     }'
   ```

2. **Send Notification to Device:**
   ```bash
   curl -X POST http://localhost:7000/api/v1/notifications/send-to-device \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
     -d '{
       "fcm_token": "YOUR_FCM_TOKEN",
       "title": "Test Notification",
       "body": "Hello from Anantara!",
       "priority": "high"
     }'
   ```

3. **Send Notification to User:**
   ```bash
   curl -X POST http://localhost:7000/api/v1/notifications/send-to-user \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
     -d '{
       "user_id": "USER_ID",
       "title": "Test Notification",
       "body": "Hello from Anantara!",
       "priority": "high"
     }'
   ```

## Getting an FCM Token from Mobile App

### For Flutter Apps:

1. Install Firebase packages:
   ```yaml
   dependencies:
     firebase_core: ^latest
     firebase_messaging: ^latest
   ```

2. Get FCM token:
   ```dart
   import 'package:firebase_messaging/firebase_messaging.dart';
   
   FirebaseMessaging messaging = FirebaseMessaging.instance;
   String? token = await messaging.getToken();
   print('FCM Token: $token');
   ```

3. Register token with backend:
   ```dart
   // After user logs in
   await http.post(
     Uri.parse('http://your-backend/api/v1/notifications/register-token'),
     headers: {
       'Authorization': 'Bearer $authToken',
       'Content-Type': 'application/json',
     },
     body: jsonEncode({
       'fcm_token': token,
     }),
   );
   ```

### For React Native Apps:

1. Install Firebase packages:
   ```bash
   npm install @react-native-firebase/app @react-native-firebase/messaging
   ```

2. Get FCM token:
   ```javascript
   import messaging from '@react-native-firebase/messaging';
   
   const token = await messaging().getToken();
   console.log('FCM Token:', token);
   ```

## Testing Checklist

- [ ] Firebase service account JSON file exists
- [ ] `.env` file has `FIREBASE_PROJECT_ID` set
- [ ] `.env` file has `FIREBASE_SERVICE_ACCOUNT_PATH` pointing to JSON file
- [ ] Server starts without Firebase errors
- [ ] Can register FCM token via API
- [ ] Can send notification to device
- [ ] Notification appears on mobile device

## Common Issues

### Issue: "Firebase Admin SDK initialization failed"

**Solution:**
- Check that the service account file path is correct
- Verify the JSON file is valid (not corrupted)
- Make sure the file has read permissions

### Issue: "Invalid or unregistered FCM token"

**Solution:**
- Get a fresh FCM token from your mobile app
- Make sure the app is properly configured with Firebase
- Check that the token hasn't expired

### Issue: "Permission denied"

**Solution:**
- Verify the service account has proper permissions in Firebase Console
- Check that Cloud Messaging API is enabled for your project

### Issue: Notification not received on device

**Possible causes:**
- App is in background and notification channel not configured (Android)
- App notifications are disabled in device settings
- Token is invalid or expired
- Network connectivity issues

## Next Steps

Once testing is successful:
1. Integrate FCM token registration in your mobile app
2. Set up notification handlers in your mobile app
3. Test end-to-end notification flow
4. Configure notification channels for Android
5. Set up notification icons and sounds

## Additional Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Admin SDK Documentation](https://firebase.google.com/docs/admin/setup)
- API Documentation: `http://localhost:7000/api-docs`

