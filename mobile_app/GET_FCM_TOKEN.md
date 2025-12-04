# How to Get Your FCM Token - Quick Guide

## 🎯 Quick Methods to Get FCM Token

### Method 1: Using Debug Screen (Easiest!)

1. **Add Firebase packages to `pubspec.yaml`:**
   ```yaml
   dependencies:
     firebase_core: ^3.6.0
     firebase_messaging: ^15.1.3
   ```

2. **Run:**
   ```bash
   flutter pub get
   ```

3. **Initialize Firebase in `main.dart`:**
   ```dart
   import 'package:firebase_core/firebase_core.dart';
   
   void main() async {
     WidgetsFlutterBinding.ensureInitialized();
     await Firebase.initializeApp();
     runApp(const AnantaraApp());
   }
   ```

4. **Add debug screen to your app navigation:**
   ```dart
   // In your navigation or menu
   Navigator.push(
     context,
     MaterialPageRoute(builder: (context) => FcmTokenDebugScreen()),
   );
   ```

5. **Run your app and navigate to the debug screen**
6. **Copy the token** shown on screen!

### Method 2: Print to Console (Quick Test)

Add this code anywhere in your app (e.g., in a button press or `initState`):

```dart
import 'package:firebase_messaging/firebase_messaging.dart';

// Get and print token
FirebaseMessaging messaging = FirebaseMessaging.instance;
String? token = await messaging.getToken();
print('FCM Token: $token');
```

Then:
1. Run your app: `flutter run`
2. Look at the console output
3. Find the line: `FCM Token: dK3x9mP2QrS:APA91bH...`
4. Copy that token!

### Method 3: Use FCM Service (Recommended for Production)

The `FcmService` I created will automatically:
- Get the token
- Save it locally
- Register it with your backend when user logs in

**Usage:**
```dart
import 'package:anantara/services/fcm_service.dart';

// Initialize when app starts or user logs in
final fcmService = FcmService();
await fcmService.initialize(authToken: userAuthToken);

// Get token anytime
String? token = await fcmService.getToken();
print('My FCM Token: $token');
```

## 📱 Setup Steps (First Time Only)

### 1. Configure Firebase for Android

1. Download `google-services.json` from Firebase Console
2. Place in: `android/app/google-services.json`
3. Add to `android/build.gradle`:
   ```gradle
   dependencies {
       classpath 'com.google.gms:google-services:4.4.2'
   }
   ```
4. Add to `android/app/build.gradle`:
   ```gradle
   apply plugin: 'com.google.gms.google-services'
   ```

### 2. Configure Firebase for iOS

1. Download `GoogleService-Info.plist` from Firebase Console
2. Place in: `ios/Runner/GoogleService-Info.plist`
3. Run: `cd ios && pod install`

## 🧪 Testing Your Token

Once you have the token:

1. **Test with backend script:**
   ```bash
   cd Backend
   node test-firebase.js YOUR_FCM_TOKEN_HERE
   ```

2. **Or use Swagger UI:**
   - Go to: `http://localhost:7000/api-docs`
   - Use: `POST /api/v1/notifications/send-to-device`
   - Enter your token and send a test notification!

## 📝 Example Token Format

FCM tokens look like this:
```
dK3x9mP2QrS:APA91bH7x8yZ9aBcDeFgHiJkLmNoPqRsTuVwXyZaBcDeFgHiJkLmNoPqRsTuVwXyZaBcDeFgHiJkLmNoPqRsTuVwXyZaBcDeFg
```

They're long strings (usually 150+ characters).

## ⚠️ Important Notes

- **Token changes:** FCM tokens can change when:
  - App is reinstalled
  - App data is cleared
  - App is restored on a new device
  - Token is refreshed by Firebase

- **Always register fresh tokens:** Use the `FcmService` to automatically register tokens when they refresh.

- **Permissions:** Make sure notification permissions are granted on the device.

## 🚀 Next Steps

After getting your token:
1. Test it with the backend script
2. Integrate `FcmService` into your app
3. Set up automatic token registration on login
4. Test sending notifications!

