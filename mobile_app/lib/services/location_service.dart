import 'package:geolocator/geolocator.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Location Service
/// Handles location permission and fetching user's current location
class LocationService {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  Position? _currentPosition;
  bool _hasPermission = false;
  bool _isInitializing = false;

  /// Get the current location
  Position? get currentPosition => _currentPosition;

  /// Get latitude
  double? get latitude => _currentPosition?.latitude;

  /// Get longitude
  double? get longitude => _currentPosition?.longitude;

  /// Check if location is available
  bool get hasLocation => _currentPosition != null;

  /// Check if permission is granted
  bool get hasPermission => _hasPermission;

  /// Request location permission and initialize location service
  /// Call this as soon as app opens to request permission
  /// Always checks and requests permission on every app start
  Future<void> requestPermissionAndInitialize() async {
    // Prevent concurrent initialization attempts
    if (_isInitializing) {
      debugPrint('⏳ Location Service initialization already in progress');
      return;
    }
    
    _isInitializing = true;
    
    try {
      // Check if location services are enabled
      final enabled = await Geolocator.isLocationServiceEnabled();
      if (!enabled) {
        debugPrint('⚠️ Location services are disabled');
        _hasPermission = false;
        return;
      }

      // Always check current permission status on app start
      LocationPermission permission = await Geolocator.checkPermission();
      debugPrint('📍 Current location permission status: $permission');
      
      // Request permission if denied (will show dialog if not denied forever)
      if (permission == LocationPermission.denied) {
        debugPrint('📱 Requesting location permission...');
        permission = await Geolocator.requestPermission();
        debugPrint('📍 Permission request result: $permission');
      }

      if (permission == LocationPermission.deniedForever) {
        debugPrint('❌ Location permission denied forever - user must enable in settings');
        _hasPermission = false;
        return;
      }

      if (permission == LocationPermission.denied) {
        debugPrint('❌ Location permission denied');
        _hasPermission = false;
        return;
      }

      // Permission granted (whileInUse or always)
      _hasPermission = true;
      debugPrint('✅ Location permission granted: $permission');

      // Get current location
      await _refreshLocation();

      // Listen for location updates (optional - for continuous tracking)
      // You can enable this if needed for real-time location updates
      // Geolocator.getPositionStream().listen((position) {
      //   _currentPosition = position;
      //   _saveLocationLocally(position);
      // });

      debugPrint('✅ Location Service initialized successfully');
    } catch (e) {
      debugPrint('❌ Location Service initialization failed: $e');
    } finally {
      _isInitializing = false;
    }
  }

  /// Refresh and get current location
  Future<Position?> _refreshLocation() async {
    try {
      _currentPosition = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 10),
      );
      
      if (_currentPosition != null) {
        debugPrint('📍 Location: ${_currentPosition!.latitude}, ${_currentPosition!.longitude}');
        await _saveLocationLocally(_currentPosition!);
      }
      return _currentPosition;
    } catch (e) {
      debugPrint('❌ Failed to get location: $e');
      // Try to load from local storage as fallback
      await _loadLocationFromStorage();
      return _currentPosition;
    }
  }

  /// Get current location (public method)
  Future<Position?> getCurrentLocation() async {
    if (!_hasPermission) {
      debugPrint('⚠️ Location permission not granted');
      return null;
    }

    if (_currentPosition == null) {
      await _refreshLocation();
    }
    return _currentPosition;
  }

  /// Force refresh location
  Future<Position?> refreshLocation() async {
    if (!_hasPermission) {
      debugPrint('⚠️ Location permission not granted');
      return null;
    }
    return await _refreshLocation();
  }

  /// Save location locally
  Future<void> _saveLocationLocally(Position position) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setDouble('location_latitude', position.latitude);
      await prefs.setDouble('location_longitude', position.longitude);
      await prefs.setDouble('location_accuracy', position.accuracy);
      await prefs.setInt('location_timestamp', position.timestamp.millisecondsSinceEpoch);
      debugPrint('💾 Location saved locally');
    } catch (e) {
      debugPrint('❌ Failed to save location locally: $e');
    }
  }

  /// Load location from local storage
  Future<void> _loadLocationFromStorage() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final lat = prefs.getDouble('location_latitude');
      final lon = prefs.getDouble('location_longitude');
      final accuracy = prefs.getDouble('location_accuracy') ?? 0.0;
      final timestamp = prefs.getInt('location_timestamp');

      if (lat != null && lon != null) {
        _currentPosition = Position(
          latitude: lat,
          longitude: lon,
          timestamp: timestamp != null 
              ? DateTime.fromMillisecondsSinceEpoch(timestamp)
              : DateTime.now(),
          accuracy: accuracy,
          altitude: 0.0,
          heading: 0.0,
          speed: 0.0,
          speedAccuracy: 0.0,
          altitudeAccuracy: 0.0,
          headingAccuracy: 0.0,
        );
        debugPrint('📂 Location loaded from storage: $lat, $lon');
      }
    } catch (e) {
      debugPrint('❌ Failed to load location from storage: $e');
    }
  }

  /// Get saved location from local storage
  Future<Position?> getSavedLocation() async {
    await _loadLocationFromStorage();
    return _currentPosition;
  }

  /// Check if location services are enabled
  Future<bool> isLocationServiceEnabled() async {
    return await Geolocator.isLocationServiceEnabled();
  }

  /// Open location settings
  Future<bool> openLocationSettings() async {
    return await Geolocator.openLocationSettings();
  }

  /// Open app settings
  Future<bool> openAppSettings() async {
    return await Geolocator.openAppSettings();
  }

  /// Update location and save to storage
  /// Call this periodically to keep location fresh
  Future<Position?> updateLocation() async {
    if (!_hasPermission) {
      debugPrint('⚠️ Location permission not granted for update');
      return null;
    }

    try {
      final position = await _refreshLocation();
      if (position != null) {
        debugPrint('📍 Location updated: ${position.latitude}, ${position.longitude}');
      }
      return position;
    } catch (e) {
      debugPrint('❌ Failed to update location: $e');
      return null;
    }
  }
}

