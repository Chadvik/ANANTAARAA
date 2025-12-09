import 'package:home_widget/home_widget.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/panchang_model.dart';
import 'panchang_service.dart';
import 'package:intl/intl.dart';
import 'widget_platform_service.dart';

/// Service to manage home screen widget updates with Panchang data
class WidgetService {
  static const String _widgetName = 'PanchangWidget';
  static const String _androidWidgetName = 'PanchangWidgetProvider';
  static const String _locationLatKey = 'widget_location_lat';
  static const String _locationLonKey = 'widget_location_lon';
  static const String _locationLabelKey = 'widget_location_label';
  static const String _locationTzKey = 'widget_location_tz';

  final PanchangService _panchangService = PanchangService();

  /// Initialize the widget service
  Future<void> initialize() async {
    try {
      // App group ID is only needed for iOS, optional for Android
      // await HomeWidget.setAppGroupId('group.com.anantara.widget');
      // Note: Widget callback is registered in main.dart or via build configuration
    } catch (e) {
      // Widget might not be available on all platforms or during development
      print('Widget initialization error (non-critical): $e');
    }
  }

  /// Save location preferences for widget use
  Future<void> saveLocation({
    required double latitude,
    required double longitude,
    required String label,
    required double timezoneHours,
  }) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setDouble(_locationLatKey, latitude);
      await prefs.setDouble(_locationLonKey, longitude);
      await prefs.setString(_locationLabelKey, label);
      await prefs.setDouble(_locationTzKey, timezoneHours);
    } catch (e) {
      print('Error saving location for widget: $e');
    }
  }

  /// Get saved location preferences
  Future<Map<String, dynamic>?> getSavedLocation() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final lat = prefs.getDouble(_locationLatKey);
      final lon = prefs.getDouble(_locationLonKey);
      final label = prefs.getString(_locationLabelKey);
      final tz = prefs.getDouble(_locationTzKey);

      if (lat != null && lon != null && label != null && tz != null) {
        return {
          'latitude': lat,
          'longitude': lon,
          'label': label,
          'timezoneHours': tz,
        };
      }
    } catch (e) {
      print('Error getting saved location: $e');
    }
    return null;
  }

  /// Update widget with today's Panchang data
  Future<void> updateWidget({DateTime? date}) async {
    try {
      final today = date ?? DateTime.now();
      final location = await getSavedLocation();

      if (location == null) {
        // Use default location (Lucknow) if no location saved
        await updateWidgetWithDefaults(today);
        return;
      }

      final panchang = await _panchangService.fetchPanchangData(
        date: today,
        latitude: location['latitude'] as double,
        longitude: location['longitude'] as double,
        timezone: location['timezoneHours'] as double,
      );

      await _updateWidgetData(panchang, location['label'] as String, today);
    } catch (e) {
      print('Error updating widget: $e');
      // Update with error state
      try {
        await HomeWidget.saveWidgetData<String>('date', 'Error');
        await HomeWidget.saveWidgetData<String>('tithi', 'Unable to load');
        await HomeWidget.saveWidgetData<String>('nakshatra', '');
        await HomeWidget.saveWidgetData<String>('sunrise', '');
        await HomeWidget.saveWidgetData<String>('location', '');
        // Widget will update automatically via our custom provider
      } catch (_) {}
    }
  }

  /// Update widget with default location data
  Future<void> updateWidgetWithDefaults(DateTime date) async {
    try {
      const defaultLat = 26.8467; // Lucknow
      const defaultLon = 80.9462;
      const defaultTz = 5.5;

      final panchang = await _panchangService.fetchPanchangData(
        date: date,
        latitude: defaultLat,
        longitude: defaultLon,
        timezone: defaultTz,
      );

      await _updateWidgetData(panchang, 'Lucknow', date);
    } catch (e) {
      print('Error updating widget with defaults: $e');
    }
  }

  /// Internal method to update widget with Panchang data
  Future<void> _updateWidgetData(
    PanchangModel panchang,
    String locationLabel,
    DateTime date,
  ) async {
    try {
      // Format date
      final dateFormat = DateFormat('EEEE, MMM d, yyyy');
      final dateStr = dateFormat.format(date);

      // Format sunrise time (remove seconds if present)
      String sunriseDisplay = panchang.sunrise;
      if (sunriseDisplay.contains(':')) {
        final parts = sunriseDisplay.split(':');
        if (parts.length >= 2) {
          sunriseDisplay = '${parts[0]}:${parts[1]}';
        }
      }

      // Save widget data directly to SharedPreferences in the format the widget expects
      // The widget reads from "home_widget" SharedPreferences file
      final prefs = await SharedPreferences.getInstance();
      
      // Save to home_widget SharedPreferences (separate file)
      // This is what the widget provider reads from
      final homeWidgetPrefs = await SharedPreferences.getInstance();
      
      // Save via home_widget package (may not work, but try anyway)
      try {
        await HomeWidget.saveWidgetData<String>('date', dateStr);
        await HomeWidget.saveWidgetData<String>('tithi', '${panchang.tithi.number}. ${panchang.tithi.name}');
        await HomeWidget.saveWidgetData<String>('paksha', panchang.tithi.paksha);
        await HomeWidget.saveWidgetData<String>('nakshatra', panchang.nakshatra.name);
        await HomeWidget.saveWidgetData<String>('sunrise', sunriseDisplay);
        await HomeWidget.saveWidgetData<String>('location', locationLabel);
      } catch (e) {
        print('HomeWidget.saveWidgetData error (non-critical): $e');
      }
      
      // CRITICAL: Save directly to the "home_widget" SharedPreferences file
      // The widget provider reads from context.getSharedPreferences("home_widget", ...)
      // We need to use a method channel or save to FlutterSharedPreferences with the right key
      
      // CRITICAL: Save directly to the "home_widget" SharedPreferences file via platform channel
      // This is the file the widget provider reads from (context.getSharedPreferences("home_widget", ...))
      await WidgetPlatformService.saveWidgetData('date', dateStr);
      await WidgetPlatformService.saveWidgetData('tithi', '${panchang.tithi.number}. ${panchang.tithi.name}');
      await WidgetPlatformService.saveWidgetData('paksha', panchang.tithi.paksha);
      await WidgetPlatformService.saveWidgetData('nakshatra', panchang.nakshatra.name);
      await WidgetPlatformService.saveWidgetData('sunrise', sunriseDisplay);
      await WidgetPlatformService.saveWidgetData('location', locationLabel);
      
      // Also save to Flutter SharedPreferences as backup
      await prefs.setString('home_widget_date', dateStr);
      await prefs.setString('home_widget_tithi', '${panchang.tithi.number}. ${panchang.tithi.name}');
      await prefs.setString('home_widget_paksha', panchang.tithi.paksha);
      await prefs.setString('home_widget_nakshatra', panchang.nakshatra.name);
      await prefs.setString('home_widget_sunrise', sunriseDisplay);
      await prefs.setString('home_widget_location', locationLabel);
      
      print('✅ Widget data saved via platform channel: date=$dateStr, tithi=${panchang.tithi.number}. ${panchang.tithi.name}, location=$locationLabel');

      // Note: We're using a custom widget provider, so we don't need to call
      // HomeWidget.updateWidget(). Our custom PanchangWidgetProvider reads
      // directly from SharedPreferences which home_widget saves to.
      // The widget will update automatically when the system triggers it,
      // or when the user adds/refreshes the widget.
    } catch (e) {
      print('Error saving widget data: $e');
    }
  }

}

