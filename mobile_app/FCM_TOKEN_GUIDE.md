# How to Get FCM Token in Flutter App

## Step 1: Add Firebase Messaging Package

1. **Add to `pubspec.yaml`:**
   ```yaml
   dependencies:
     firebase_core: ^3.6.0
     firebase_messaging: ^15.1.3
   ```

2. **Run:**
   ```bash
   flutter pub get
   ```

## Step 2: Configure Firebase for Your Flutter App

### For Android:

1. **Download `google-services.json`:**
   - Go to Firebase Console → Project Settings
   - Scroll to "Your apps" section
   - If Android app not added, click "Add app" → Android
   - Download `google-services.json`
   - Place it in: `mobile_app/android/app/google-services.json`

2. **Update `android/build.gradle`:**
   ```gradle
   buildscript {
       dependencies {
           classpath 'com.google.gms:google-services:4.4.2'
       }
   }
   ```

3. **Update `android/app/build.gradle`:**
   ```gradle
   apply plugin: 'com.google.gms.google-services'
   ```

### For iOS:

1. **Download `GoogleService-Info.plist`:**
   - Go to Firebase Console → Project Settings
   - If iOS app not added, click "Add app" → iOS
   - Download `GoogleService-Info.plist`
   - Place it in: `mobile_app/ios/Runner/GoogleService-Info.plist`

2. **Update `ios/Podfile`:**
   ```ruby
   platform :ios, '12.0'
   ```

3. **Run:**
   ```bash
   cd ios
   pod install
   ```

## Step 3: Initialize Firebase in Your App

Update `main.dart`:

```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Firebase
  await Firebase.initializeApp();
  
  runApp(const AnantaraApp());
}
```

## Step 4: Get FCM Token

I'll create a service for you that handles getting and registering the FCM token.

## Quick Test: Get Token in Console

Add this temporary code to see your token:

```dart
import 'package:firebase_messaging/firebase_messaging.dart';

// In your app initialization or a button press
FirebaseMessaging messaging = FirebaseMessaging.instance;
String? token = await messaging.getToken();
print('FCM Token: $token');
```

This will print the token in your console/logs.

## Method 1: Check Flutter Console/Logs

When you run your app, the token will be printed. Look for:
```
FCM Token: dK3x9mP2QrS:APA91bH...
```

## Method 2: Use Debug Screen (Recommended)

I'll create a debug screen that shows your FCM token on screen.

## Method 3: Register Token Automatically

The service I'll create will automatically register the token with your backend when the user logs in.

