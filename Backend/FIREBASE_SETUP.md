# Firebase Cloud Messaging (FCM) Setup Guide

## How to Get Firebase Service Account Credentials

### Step 1: Go to Firebase Console

1. Open your browser and go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **Anantara** (anantara-d8059)

### Step 2: Navigate to Service Accounts

1. Click on the **⚙️ Gear icon** (Project Settings) in the top left
2. Click on **"Project settings"** from the dropdown
3. Go to the **"Service accounts"** tab at the top

### Step 3: Generate Private Key

1. You'll see a section titled **"Firebase Admin SDK"**
2. Make sure **"Node.js"** is selected in the language dropdown
3. Click the **"Generate new private key"** button
4. A warning dialog will appear - click **"Generate key"**
5. A JSON file will be downloaded (e.g., `anantara-d8059-firebase-adminsdk-xxxxx.json`)

### Step 4: Configure Your Backend

You have **two options** to configure Firebase:

#### Option 1: Use JSON File (Recommended - Easier)

1. Save the downloaded JSON file in your `Backend` folder
   - Example: `Backend/firebase-service-account.json`
   - **⚠️ IMPORTANT:** Add this file to `.gitignore` to keep it secure!

2. Update your `.env` file:
   ```env
   FIREBASE_PROJECT_ID=anantara-d8059
   FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
   ```

#### Option 2: Use Environment Variables (Alternative)

1. Open the downloaded JSON file in a text editor
2. You'll see something like this:
   ```json
   {
     "type": "service_account",
     "project_id": "anantara-d8059",
     "private_key_id": "...",
     "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n",
     "client_email": "firebase-adminsdk-xxxxx@anantara-d8059.iam.gserviceaccount.com",
     "client_id": "...",
     "auth_uri": "https://accounts.google.com/o/oauth2/auth",
     "token_uri": "https://oauth2.googleapis.com/token",
     ...
   }
   ```

3. Copy the values and update your `.env` file:
   ```env
   FIREBASE_PROJECT_ID=anantara-d8059
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@anantara-d8059.iam.gserviceaccount.com
   ```

   **⚠️ Important Notes:**
   - Keep the quotes around `FIREBASE_PRIVATE_KEY`
   - Keep the `\n` characters in the private key (they represent newlines)
   - The private key should be on a single line with `\n` for line breaks

### Step 5: Verify Setup

1. Restart your backend server
2. Check the console logs - you should see:
   ```
   ✅ Firebase Admin SDK initialized successfully
   ```

If you see an error, double-check:
- The file path is correct (if using Option 1)
- The private key includes the `\n` characters (if using Option 2)
- The project ID matches your Firebase project

## Security Best Practices

1. **Never commit the service account JSON file to Git**
   - Add it to `.gitignore`:
     ```
     firebase-service-account.json
     *-firebase-adminsdk-*.json
     ```

2. **Keep your `.env` file secure**
   - Don't commit it to version control
   - Use environment variables in production (e.g., Heroku Config Vars, AWS Secrets Manager)

3. **Rotate keys if compromised**
   - If you suspect your key is compromised, generate a new one from Firebase Console

## Troubleshooting

### Error: "Firebase Admin SDK initialization failed"
- Check that the file path is correct (relative to your Backend folder)
- Verify the JSON file is valid
- Make sure the project ID matches

### Error: "Invalid private key"
- If using environment variables, ensure the private key includes `\n` characters
- The private key should start with `-----BEGIN PRIVATE KEY-----` and end with `-----END PRIVATE KEY-----`

### Error: "Permission denied"
- Make sure the service account has the necessary permissions in Firebase Console
- The default service account should have admin permissions automatically

## Next Steps

Once Firebase is configured, you can:
1. Register FCM tokens from your mobile app
2. Send push notifications to users
3. Use topics for broadcast notifications

See the API documentation at `/api-docs` for all available notification endpoints.

