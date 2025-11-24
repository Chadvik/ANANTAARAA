import 'dart:io';
import '../config/api_constants.dart';

class DeviceUtils {
  /// Get device type (android/ios)
  static String getDeviceType() {
    if (Platform.isAndroid) {
      return ApiConstants.deviceTypeAndroid;
    } else if (Platform.isIOS) {
      return ApiConstants.deviceTypeIOS;
    }
    return ApiConstants.deviceTypeAndroid; // Default
  }

  /// Check if running on Android
  static bool get isAndroid => Platform.isAndroid;

  /// Check if running on iOS
  static bool get isIOS => Platform.isIOS;

  /// Get platform name
  static String get platform => Platform.isAndroid ? 'Android' : 'iOS';
}

