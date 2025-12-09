import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:geolocator/geolocator.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import '../api/services/api_client.dart';
import 'location_service.dart';

/// Firebase Cloud Messaging Service
/// Handles FCM token management and registration with backend
@pragma('vm:entry-point')
class FcmService {
  static final FcmService _instance = FcmService._internal();
  factory FcmService() => _instance;
  FcmService._internal();

  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();
  String? _currentToken;
  bool _isInitialized = false;
  String? _storedAuthToken; // Store auth token for token refresh callbacks
  Function(RemoteMessage)? _onNotificationTap; // Callback for notification tap

  /// Get the current FCM token
  String? get currentToken => _currentToken;

  /// Request notification permission and initialize FCM
  /// Call this as soon as app opens to request permission
  Future<void> requestPermissionAndInitialize() async {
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
        // Still try to get token even if permission denied (might work on some platforms)
      }

      // Initialize local notifications
      await _initializeLocalNotifications();

      // Get FCM token (try even if permission denied)
      await _refreshToken();

      // Listen for token refresh
      _messaging.onTokenRefresh.listen((newToken) {
        debugPrint('🔄 FCM Token refreshed: ${newToken.substring(0, 20)}...');
        _currentToken = newToken;
        _saveTokenLocally(newToken);
        // Auto-register with backend if auth token is available
        if (_storedAuthToken != null) {
          _registerTokenWithBackend(newToken, _storedAuthToken!);
        }
      });

      // Setup notification handlers
      setupNotificationHandlers();

      _isInitialized = true;
      debugPrint('✅ FCM Service initialized successfully');
    } catch (e) {
      debugPrint('❌ FCM Service initialization failed: $e');
    }
  }

  /// Initialize FCM service with auth token
  /// Call this when user logs in to register token with backend
  Future<void> initialize({String? authToken}) async {
    // Store auth token for future token refresh callbacks
    if (authToken != null) {
      _storedAuthToken = authToken;
    }

    // If not already initialized, request permission first
    if (!_isInitialized) {
      await requestPermissionAndInitialize();
    }

    // Register token with backend if user is authenticated
    if (authToken != null && _currentToken != null) {
      await _registerTokenWithBackend(_currentToken!, authToken);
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
      
      // Get location from location service - always refresh before registration
      final locationService = LocationService();
      Position? location = await locationService.refreshLocation();
      
      // If refresh failed, try to get current location
      if (location == null) {
        location = locationService.currentPosition;
      }
      
      // If still not available, try to get it
      if (location == null) {
        location = await locationService.getCurrentLocation();
      }
      
      // Prepare request data with FCM token and location
      final Map<String, dynamic> requestData = {
        'fcm_token': token,
      };
      
      // Add location if available
      if (location != null) {
        requestData['latitude'] = location.latitude;
        requestData['longitude'] = location.longitude;
        debugPrint('📍 Including location in token registration: ${location.latitude}, ${location.longitude}');
      } else {
        debugPrint('⚠️ Location not available for token registration');
      }
      
      final response = await apiClient.post(
        '/notifications/register-token',
        data: requestData,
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

  /// Update location for existing token registration
  Future<bool> updateLocation(String authToken) async {
    if (_currentToken == null) {
      debugPrint('⚠️ No FCM token available to update location');
      return false;
    }
    return await _registerTokenWithBackend(_currentToken!, authToken);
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

  /// Initialize local notifications
  Future<void> _initializeLocalNotifications() async {
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );
    
    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _localNotifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: (NotificationResponse response) {
        debugPrint('📬 Local notification tapped: ${response.payload}');
        // Handle local notification tap if needed
      },
    );
  }

  /// Show local notification
  Future<void> _showLocalNotification(RemoteMessage message) async {
    final notification = message.notification;
    if (notification == null) return;

    const androidDetails = AndroidNotificationDetails(
      'astronomy_channel',
      'Astronomy Notifications',
      channelDescription: 'Notifications about visible celestial bodies',
      importance: Importance.high,
      priority: Priority.high,
      icon: '@mipmap/ic_launcher',
      styleInformation: BigTextStyleInformation(''),
    );

    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _localNotifications.show(
      message.hashCode,
      notification.title,
      notification.body,
      details,
      payload: message.data.toString(),
    );
  }

  /// Setup foreground message handler
  void setupForegroundHandler() {
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      debugPrint('📬 Foreground message received: ${message.notification?.title}');
      debugPrint('📬 Message data: ${message.data}');
      
      // Show local notification when app is in foreground
      _showLocalNotification(message);
      
      // Handle astronomy notification specifically
      if (message.data['type'] == 'astronomy_visibility') {
        debugPrint('🌟 Astronomy visibility notification: ${message.notification?.title}');
      }
    });
  }

  /// Setup background message handler
  /// This must be a top-level function
  @pragma('vm:entry-point')
  static Future<void> backgroundMessageHandler(RemoteMessage message) async {
    debugPrint('📬 Background message received: ${message.notification?.title}');
    // Handle background notification here
  }

  /// Set callback for notification tap handling
  void setNotificationTapCallback(Function(RemoteMessage) callback) {
    _onNotificationTap = callback;
  }

  /// Handle notification tap
  void _handleNotificationTap(RemoteMessage message) {
    debugPrint('📬 Notification tapped: ${message.notification?.title}');
    debugPrint('📬 Notification data: ${message.data}');
    
    // Call the callback if set
    if (_onNotificationTap != null) {
      _onNotificationTap!(message);
    }
    
    // Handle astronomy notification navigation
    if (message.data['type'] == 'astronomy_visibility') {
      debugPrint('🌟 Astronomy notification tapped - navigate to sky map');
      // Navigation will be handled by the callback
    }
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
        _handleNotificationTap(message);
      }
    });

    // When user taps notification (app is in background)
    FirebaseMessaging.onMessageOpenedApp.listen((message) {
      debugPrint('📬 Notification tapped (app in background): ${message.notification?.title}');
      _handleNotificationTap(message);
    });
  }
}

