import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';

class SessionService {
  static const String _userKey = 'user_session';
  static const String _isLoggedInKey = 'is_logged_in';
  static const String _authTokenKey = 'auth_token';
  static const String _refreshTokenKey = 'refresh_token';

  /// Save user session to local storage
  static Future<void> saveSession(
    UserModel user, {
    String? authToken,
    String? refreshToken,
  }) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userJson = jsonEncode({
        'uid': user.uid,
        'name': user.name,
        'username': user.username,
        'email': user.email,
        'isAnonymous': user.isAnonymous,
        'profilePic': user.profilePic,
      });
      await prefs.setString(_userKey, userJson);
      await prefs.setBool(_isLoggedInKey, true);
      
      // Save auth tokens if provided
      if (authToken != null) {
        await prefs.setString(_authTokenKey, authToken);
      }
      if (refreshToken != null) {
        await prefs.setString(_refreshTokenKey, refreshToken);
      }
    } catch (e) {
      // Handle error silently or log it
      print('Error saving session: $e');
    }
  }

  /// Load user session from local storage
  static Future<UserModel?> loadSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final isLoggedIn = prefs.getBool(_isLoggedInKey) ?? false;
      
      if (!isLoggedIn) {
        return null;
      }

      final userJson = prefs.getString(_userKey);
      if (userJson == null) {
        return null;
      }

      final userMap = jsonDecode(userJson) as Map<String, dynamic>;
      return UserModel(
        uid: userMap['uid'] as String,
        name: userMap['name'] as String,
        username: userMap['username'] as String,
        email: userMap['email'] as String?,
        isAnonymous: userMap['isAnonymous'] as bool? ?? false,
        profilePic: userMap['profilePic'] as String?,
      );
    } catch (e) {
      // Handle error silently or log it
      print('Error loading session: $e');
      return null;
    }
  }

  /// Get stored auth token
  static Future<String?> getAuthToken() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return prefs.getString(_authTokenKey);
    } catch (e) {
      return null;
    }
  }

  /// Get stored refresh token
  static Future<String?> getRefreshToken() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return prefs.getString(_refreshTokenKey);
    } catch (e) {
      return null;
    }
  }

  /// Save auth token
  static Future<void> saveAuthToken(String token) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_authTokenKey, token);
    } catch (e) {
      print('Error saving auth token: $e');
    }
  }

  /// Clear user session from local storage
  static Future<void> clearSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_userKey);
      await prefs.remove(_authTokenKey);
      await prefs.remove(_refreshTokenKey);
      await prefs.setBool(_isLoggedInKey, false);
    } catch (e) {
      // Handle error silently or log it
      print('Error clearing session: $e');
    }
  }

  /// Check if user is logged in
  static Future<bool> isLoggedIn() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return prefs.getBool(_isLoggedInKey) ?? false;
    } catch (e) {
      return false;
    }
  }
}

