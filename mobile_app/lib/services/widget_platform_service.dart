import 'package:flutter/services.dart';

/// Platform service to save widget data directly to Android SharedPreferences
/// This bypasses Flutter's SharedPreferences and saves to the "home_widget" file
/// that the widget provider reads from
class WidgetPlatformService {
  static const MethodChannel _channel = MethodChannel('com.example.anantara/widget_data');

  /// Save widget data directly to Android SharedPreferences
  static Future<bool> saveWidgetData(String key, String value) async {
    try {
      final result = await _channel.invokeMethod<bool>('saveWidgetData', {
        'key': key,
        'value': value,
      });
      return result ?? false;
    } catch (e) {
      print('Error saving widget data via platform channel: $e');
      return false;
    }
  }
}

