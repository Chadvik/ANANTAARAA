import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import '../data/festivals_2025.dart';
import '../models/calendar_date_model.dart';
import '../models/panchang_model.dart';
import '../services/astronomical_calculator.dart';
import '../services/panchang_service.dart';
import '../services/widget_service.dart';
import '../services/location_service.dart';

class LocationInfo {
  final double latitude;
  final double longitude;
  final double timezoneHours;
  final String label;

  const LocationInfo({
    required this.latitude,
    required this.longitude,
    required this.timezoneHours,
    required this.label,
  });

  LocationInfo copyWith({
    double? latitude,
    double? longitude,
    double? timezoneHours,
    String? label,
  }) {
    return LocationInfo(
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      timezoneHours: timezoneHours ?? this.timezoneHours,
      label: label ?? this.label,
    );
  }
}

class CitySuggestion {
  final String title;
  final String subtitle;
  final double latitude;
  final double longitude;

  CitySuggestion({
    required this.title,
    required this.subtitle,
    required this.latitude,
    required this.longitude,
  });
}

class HinduCalendarViewModel extends ChangeNotifier {
  HinduCalendarViewModel() {
    _initializeClock();
    _rebuildCalendarGrid();
    _initializeWidget();
    _fetchPanchangData(_selectedDate);
  }

  Future<void> _initializeWidget() async {
    // Initialize widget service asynchronously (non-blocking)
    // Don't await to prevent blocking app startup
    _widgetService.initialize().then((_) {
      // Save current location for widget
      _widgetService.saveLocation(
        latitude: _location.latitude,
        longitude: _location.longitude,
        label: _location.label,
        timezoneHours: _location.timezoneHours,
      ).then((_) {
        // Update widget with current data
        _widgetService.updateWidget();
      });
    }).catchError((e) {
      debugPrint('Widget initialization error (non-critical): $e');
    });
  }

  final PanchangService _panchangService = PanchangService();
  final http.Client _httpClient = http.Client();
  final WidgetService _widgetService = WidgetService();

  DateTime _selectedDate = DateTime.now();
  DateTime _viewDate = DateTime.now();
  PanchangModel? _panchang;
  bool _isLoading = false;
  String _language = 'en';
  Timer? _clockTimer;
  Timer? _searchDebounce;
  DateTime _currentTime = DateTime.now();
  LocationInfo _location = LocationInfo(
    latitude: 26.8467,
    longitude: 80.9462,
    timezoneHours: DateTime.now().timeZoneOffset.inHours.toDouble(),
    label: 'Lucknow',
  );
  bool _showSearch = false;
  bool _isLocating = false;
  String _searchQuery = '';
  List<CitySuggestion> _suggestions = [];
  List<CalendarDateModel> _calendarGrid = [];
  String? _activeFestival;

  DateTime get selectedDate => _selectedDate;
  DateTime get viewDate => _viewDate;
  PanchangModel? get panchang => _panchang;
  bool get isLoading => _isLoading;
  String get language => _language;
  DateTime get currentTime => _currentTime;
  bool get showSearch => _showSearch;
  bool get isLocating => _isLocating;
  String get searchQuery => _searchQuery;
  List<CitySuggestion> get suggestions => _suggestions;
  String? get activeFestival => _activeFestival;
  LocationInfo get location => _location;

  int get viewYear => _viewDate.year;
  int get viewMonth => _viewDate.month;

  List<CalendarDateModel> get monthGrid => _calendarGrid;

  MoonPhaseInfo get moonPhaseInfo =>
      AstronomicalCalculator.computeMoonPhaseInfo(_selectedDate);

  void _initializeClock() {
    _currentTime = DateTime.now();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      _currentTime = DateTime.now();
      notifyListeners();
    });
  }

  Future<void> _fetchPanchangData(DateTime date) async {
    _isLoading = true;
    _activeFestival = festivals2025['${date.month}-${date.day}'];
    notifyListeners();

    try {
      await Future.delayed(const Duration(milliseconds: 200));
      final panchang = await _panchangService.fetchPanchangData(
        date: date,
        latitude: _location.latitude,
        longitude: _location.longitude,
        timezone: _location.timezoneHours,
      );
      _panchang = panchang;
      // ALWAYS update widget when panchang data is fetched (for today only)
      final today = DateTime.now();
      if (date.year == today.year &&
          date.month == today.month &&
          date.day == today.day) {
        // Force widget update immediately
        _widgetService.updateWidget(date: date).then((_) {
          debugPrint('Widget data saved successfully');
        }).catchError((e) {
          debugPrint('Widget update error: $e');
        });
      }
    } catch (e) {
      debugPrint('Error fetching panchang: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void selectDate(DateTime date) {
    if (_selectedDate.year == date.year &&
        _selectedDate.month == date.month &&
        _selectedDate.day == date.day) {
      return;
    }
    _selectedDate = DateTime(date.year, date.month, date.day);
    _fetchPanchangData(_selectedDate);
  }

  void previousMonth() {
    if (_viewDate.month == 1) {
      _viewDate = DateTime(_viewDate.year - 1, 12, 1);
    } else {
      _viewDate = DateTime(_viewDate.year, _viewDate.month - 1, 1);
    }
    _rebuildCalendarGrid();
  }

  void nextMonth() {
    if (_viewDate.month == 12) {
      _viewDate = DateTime(_viewDate.year + 1, 1, 1);
    } else {
      _viewDate = DateTime(_viewDate.year, _viewDate.month + 1, 1);
    }
    _rebuildCalendarGrid();
  }

  void goToToday() {
    final today = DateTime.now();
    _viewDate = DateTime(today.year, today.month, 1);
    selectDate(today);
    _rebuildCalendarGrid();
  }

  void toggleLanguage() {
    _language = _language == 'en' ? 'hi' : 'en';
    notifyListeners();
  }

  void toggleSearch() {
    _showSearch = !_showSearch;
    if (!_showSearch) {
      _searchQuery = '';
      _suggestions = [];
    }
    notifyListeners();
  }

  void updateSearchQuery(String value) {
    _searchQuery = value;
    _searchDebounce?.cancel();
    if (value.trim().length < 3) {
      _suggestions = [];
      notifyListeners();
      return;
    }
    _searchDebounce = Timer(const Duration(milliseconds: 500), () {
      _performCitySearch(value.trim());
    });
    notifyListeners();
  }

  Future<void> _performCitySearch(String query) async {
    final uri = Uri.parse(
      'https://nominatim.openstreetmap.org/search?format=json&q=$query&addressdetails=1&limit=5',
    );
    try {
      final response = await _httpClient.get(uri, headers: {
        'User-Agent': 'AnantaraApp/1.0 (support@anantara.app)',
      });
      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        _suggestions = data.map((item) {
          final address = item['address'] ?? {};
          final title = address['city'] ??
              address['town'] ??
              address['village'] ??
              (item['display_name'] as String).split(',').first;
          final subtitle = (item['display_name'] as String).split(',').skip(1).join(', ').trim();
          return CitySuggestion(
            title: title.toString(),
            subtitle: subtitle,
            latitude: double.tryParse(item['lat'] ?? '') ?? _location.latitude,
            longitude: double.tryParse(item['lon'] ?? '') ?? _location.longitude,
          );
        }).toList();
      } else {
        _suggestions = [];
      }
    } catch (_) {
      _suggestions = [];
    }
    notifyListeners();
  }

  Future<void> selectCity(CitySuggestion suggestion) async {
    _location = _location.copyWith(
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      label: suggestion.title,
      timezoneHours: DateTime.now().timeZoneOffset.inHours.toDouble(),
    );
    // Save location for widget (non-blocking)
    _widgetService.saveLocation(
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      label: suggestion.title,
      timezoneHours: DateTime.now().timeZoneOffset.inHours.toDouble(),
    ).then((_) {
      // Update widget with new location
      _widgetService.updateWidget();
    }).catchError((e) {
      debugPrint('Widget update error: $e');
    });
    _searchQuery = '';
    _suggestions = [];
    _showSearch = false;
    _rebuildCalendarGrid();
    await _fetchPanchangData(_selectedDate);
  }

  Future<void> locateMe() async {
    try {
      _isLocating = true;
      notifyListeners();

      // Use centralized location service
      final locationService = LocationService();
      
      // Get current location from service
      final position = await locationService.getCurrentLocation();
      
      if (position == null) {
        // If location not available, try to refresh
        final refreshed = await locationService.refreshLocation();
        if (refreshed == null) {
          _isLocating = false;
          notifyListeners();
          return;
        }
      }

      final finalPosition = position ?? await locationService.getCurrentLocation();
      if (finalPosition == null) {
        _isLocating = false;
        notifyListeners();
        return;
      }

      final reverseName = await _reverseGeocode(
        finalPosition.latitude,
        finalPosition.longitude,
      );
      _location = _location.copyWith(
        latitude: finalPosition.latitude,
        longitude: finalPosition.longitude,
        label: reverseName ?? 'My Location',
        timezoneHours: DateTime.now().timeZoneOffset.inHours.toDouble(),
      );
      // Save location for widget (non-blocking)
      _widgetService.saveLocation(
        latitude: finalPosition.latitude,
        longitude: finalPosition.longitude,
        label: reverseName ?? 'My Location',
        timezoneHours: DateTime.now().timeZoneOffset.inHours.toDouble(),
      ).then((_) {
        // Update widget with new location
        _widgetService.updateWidget();
      }).catchError((e) {
        debugPrint('Widget update error: $e');
      });
      _searchQuery = '';
      _suggestions = [];
      _showSearch = false;
      _rebuildCalendarGrid();
      await _fetchPanchangData(_selectedDate);
    } catch (e) {
      debugPrint('Locate error: $e');
    } finally {
      _isLocating = false;
      notifyListeners();
    }
  }

  Future<String?> _reverseGeocode(double lat, double lon) async {
    final uri = Uri.parse(
      'https://nominatim.openstreetmap.org/reverse?format=json&lat=$lat&lon=$lon',
    );
    try {
      final response = await _httpClient.get(uri, headers: {
        'User-Agent': 'AnantaraApp/1.0 (support@anantara.app)',
      });
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final address = data['address'] ?? {};
        return address['city'] ??
            address['town'] ??
            address['village'] ??
            address['state'] ??
            '${lat.toStringAsFixed(2)}, ${lon.toStringAsFixed(2)}';
      }
    } catch (_) {}
    return null;
  }

  void _rebuildCalendarGrid() {
    _calendarGrid = AstronomicalCalculator.generateMonthGrid(
      viewYear,
      viewMonth,
      latitude: _location.latitude,
      longitude: _location.longitude,
      timezoneOffsetHours: _location.timezoneHours,
      festivalLookup: festivals2025,
    );
    notifyListeners();
  }

  @override
  void dispose() {
    _clockTimer?.cancel();
    _searchDebounce?.cancel();
    _httpClient.close();
    super.dispose();
  }
}
