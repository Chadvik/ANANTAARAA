/**
 * Firebase Notification Service Test Script
 * 
 * This script tests if Firebase is properly configured and can send notifications.
 * 
 * Usage:
 *   node test-firebase.js
 * 
 * Make sure your .env file has Firebase credentials configured.
 */

require('dotenv').config();
const admin = require('firebase-admin');
const path = require('path');

console.log('🧪 Testing Firebase Configuration...\n');

// Check environment variables
console.log('📋 Environment Check:');
console.log(`   FIREBASE_PROJECT_ID: ${process.env.FIREBASE_PROJECT_ID || '❌ NOT SET'}`);
console.log(`   FIREBASE_SERVICE_ACCOUNT_PATH: ${process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '❌ NOT SET'}`);
console.log(`   FIREBASE_PRIVATE_KEY: ${process.env.FIREBASE_PRIVATE_KEY ? '✅ SET' : '❌ NOT SET'}`);
console.log(`   FIREBASE_CLIENT_EMAIL: ${process.env.FIREBASE_CLIENT_EMAIL || '❌ NOT SET'}`);
console.log('');

// Try to initialize Firebase
try {
  let credential;
  
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const serviceAccountPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
    console.log(`📁 Loading service account from: ${serviceAccountPath}`);
    
    if (!require('fs').existsSync(serviceAccountPath)) {
      throw new Error(`Service account file not found: ${serviceAccountPath}`);
    }
    
    credential = admin.credential.cert(serviceAccountPath);
    console.log('✅ Service account file loaded');
  } else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PROJECT_ID) {
    console.log('📝 Using environment variables for credentials');
    credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL
    });
    console.log('✅ Environment variables loaded');
  } else {
    throw new Error('Firebase credentials not configured. Please set FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL, and FIREBASE_PROJECT_ID');
  }

  // Initialize Firebase Admin SDK
  const app = admin.initializeApp({
    credential: credential,
    projectId: process.env.FIREBASE_PROJECT_ID
  });

  console.log('✅ Firebase Admin SDK initialized successfully!\n');

  // Test sending a notification (requires a valid FCM token)
  const testToken = process.argv[2]; // Get token from command line argument
  
  if (testToken) {
    console.log('📤 Testing notification send...');
    console.log(`   Target FCM Token: ${testToken.substring(0, 20)}...`);
    
    const message = {
      token: testToken,
      notification: {
        title: 'Test Notification',
        body: 'This is a test notification from Anantara backend!'
      },
      data: {
        type: 'test',
        timestamp: new Date().toISOString()
      },
      android: {
        priority: 'high'
      }
    };

    admin.messaging().send(message)
      .then((response) => {
        console.log('✅ Notification sent successfully!');
        console.log(`   Message ID: ${response}`);
        console.log('\n🎉 Firebase is working correctly!');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Failed to send notification:');
        console.error(`   Error Code: ${error.code}`);
        console.error(`   Error Message: ${error.message}`);
        
        if (error.code === 'messaging/invalid-registration-token' || 
            error.code === 'messaging/registration-token-not-registered') {
          console.error('\n💡 Tip: The FCM token is invalid or expired.');
          console.error('   Get a fresh token from your mobile app.');
        } else {
          console.error('\n💡 Tip: Check your Firebase configuration and network connection.');
        }
        
        process.exit(1);
      });
  } else {
    console.log('✅ Firebase is configured correctly!');
    console.log('\n💡 To test sending a notification, provide an FCM token:');
    console.log('   node test-firebase.js <YOUR_FCM_TOKEN>');
    console.log('\n📱 To get an FCM token:');
    console.log('   1. Run your mobile app');
    console.log('   2. Register the FCM token via: POST /api/v1/notifications/register-token');
    console.log('   3. Use that token to test');
    process.exit(0);
  }

} catch (error) {
  console.error('❌ Firebase initialization failed:');
  console.error(`   ${error.message}`);
  console.error('\n💡 Troubleshooting:');
  console.error('   1. Check that FIREBASE_PROJECT_ID is set in .env');
  console.error('   2. Check that FIREBASE_SERVICE_ACCOUNT_PATH points to a valid JSON file');
  console.error('   3. Verify the JSON file has correct permissions');
  console.error('   4. Make sure the service account has proper permissions in Firebase Console');
  process.exit(1);
}

