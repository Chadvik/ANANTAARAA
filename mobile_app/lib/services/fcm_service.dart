import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../api/services/api_client.dart';

/// Firebase Cloud Messaging Service
/// Handles FCM token management and registration with backend
class FcmService {
  static final FcmService _instance = FcmService._internal();
  factory FcmService() => _instance;
  FcmService._internal();

  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  String? _currentToken;
  bool _isInitialized = false;

  /// Get the current FCM token
  String? get currentToken => _currentToken;

  /// Initialize FCM service
  /// Call this when app starts or user logs in
  Future<void> initialize({String? authToken}) async {
    if (_isInitialized) {
      debugPrint('FCM Service already initialized');
      return;
    }

    try {
      // Request notification permissions
      NotificationSettings settings = await _messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
        provisional: false,
      );

      if (settings.authorizationStatus == AuthorizationStatus.authorized) {
        debugPrint('✅ User granted notification permission');
      } else if (settings.authorizationStatus == AuthorizationStatus.provisional) {
        debugPrint('⚠️ User granted provisional notification permission');
      } else {
        debugPrint('❌ User declined notification permission');
        return;
      }

      // Get FCM token
      await _refreshToken();

      // Listen for token refresh
      _messaging.onTokenRefresh.listen((newToken) {
        debugPrint('🔄 FCM Token refreshed: ${newToken.substring(0, 20)}...');
        _currentToken = newToken;
        _saveTokenLocally(newToken);
        if (authToken != null) {
          _registerTokenWithBackend(newToken, authToken);
        }
      });

      // Register token with backend if user is authenticated
      if (authToken != null && _currentToken != null) {
        await _registerTokenWithBackend(_currentToken!, authToken);
      }

      _isInitialized = true;
      debugPrint('✅ FCM Service initialized successfully');
    } catch (e) {
      debugPrint('❌ FCM Service initialization failed: $e');
    }
  }

  /// Refresh and get FCM token
  Future<String?> _refreshToken() async {
    try {
      _currentToken = await _messaging.getToken();
      if (_currentToken != null) {
        debugPrint('📱 FCM Token: $_currentToken');
        await _saveTokenLocally(_currentToken!);
      }
      return _currentToken;
    } catch (e) {
      debugPrint('❌ Failed to get FCM token: $e');
      return null;
    }
  }

  /// Get FCM token (public method)
  Future<String?> getToken() async {
    if (_currentToken == null) {
      await _refreshToken();
    }
    return _currentToken;
  }

  /// Save token locally for debugging
  Future<void> _saveTokenLocally(String token) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('fcm_token', token);
      debugPrint('💾 FCM Token saved locally');
    } catch (e) {
      debugPrint('❌ Failed to save FCM token locally: $e');
    }
  }

  /// Get saved token from local storage
  Future<String?> getSavedToken() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return prefs.getString('fcm_token');
    } catch (e) {
      return null;
    }
  }

  /// Register FCM token with backend
  Future<bool> registerTokenWithBackend(String authToken) async {
    if (_currentToken == null) {
      await _refreshToken();
    }

    if (_currentToken == null) {
      debugPrint('❌ No FCM token available to register');
      return false;
    }

    return await _registerTokenWithBackend(_currentToken!, authToken);
  }

  /// Internal method to register token with backend
  Future<bool> _registerTokenWithBackend(String token, String authToken) async {
    try {
      final apiClient = ApiClient();
      apiClient.setAuthToken(authToken);
      final response = await apiClient.post(
        '/notifications/register-token',
        data: {'fcm_token': token},
      );

      if (response.statusCode == 200) {
        debugPrint('✅ FCM Token registered with backend');
        return true;
      } else {
        debugPrint('❌ Failed to register FCM token: ${response.statusCode}');
        return false;
      }
    } catch (e) {
      debugPrint('❌ Error registering FCM token: $e');
      return false;
    }
  }

  /// Remove FCM token from backend
  Future<bool> removeTokenFromBackend(String authToken) async {
    if (_currentToken == null) {
      debugPrint('⚠️ No FCM token to remove');
      return false;
    }

    try {
      final apiClient = ApiClient();
      apiClient.setAuthToken(authToken);
      final response = await apiClient.post(
        '/notifications/remove-token',
        data: {'fcm_token': _currentToken},
      );

      if (response.statusCode == 200) {
        debugPrint('✅ FCM Token removed from backend');
        return true;
      } else {
        debugPrint('❌ Failed to remove FCM token: ${response.statusCode}');
        return false;
      }
    } catch (e) {
      debugPrint('❌ Error removing FCM token: $e');
      return false;
    }
  }

  /// Setup foreground message handler
  void setupForegroundHandler() {
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      debugPrint('📬 Foreground message received: ${message.notification?.title}');
      // Handle foreground notification here
      // You can show a local notification or update UI
    });
  }

  /// Setup background message handler
  /// This must be a top-level function
  static Future<void> backgroundMessageHandler(RemoteMessage message) async {
    debugPrint('📬 Background message received: ${message.notification?.title}');
    // Handle background notification here
  }

  /// Setup notification handlers
  void setupNotificationHandlers() {
    // Foreground messages
    setupForegroundHandler();

    // Background messages (when app is terminated)
    FirebaseMessaging.onBackgroundMessage(backgroundMessageHandler);

    // When user taps notification (app opens from terminated state)
    FirebaseMessaging.instance.getInitialMessage().then((message) {
      if (message != null) {
        debugPrint('📬 App opened from notification: ${message.notification?.title}');
        // Handle notification tap
      }
    });

    // When user taps notification (app is in background)
    FirebaseMessaging.onMessageOpenedApp.listen((message) {
      debugPrint('📬 Notification tapped (app in background): ${message.notification?.title}');
      // Handle notification tap
    });
  }
}

