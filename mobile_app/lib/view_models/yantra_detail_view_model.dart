import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/yantra_model.dart';
import '../utils/samrat_calculator.dart';

class YantraDetailViewModel extends ChangeNotifier {
  final YantraModel yantra;
  String _activeTab = 'sim';
  double _solarTime = 9.0; // 4-20 hours
  double _declination = 0.0; // Solar declination in radians (equinox = 0)
  bool _isPlaying = false;
  double _shadowLen;
  double _azimuth;
  
  // Shanku-specific controls
  double _latitude = 23.25;
  double _longitude = 77.42;
  int _dayOfYear = 1;
  double _timeOfDay = 12.0;
  
  // Samrat-specific controls (default to Jaipur)
  double _samratLatitude = 26.9239;
  double _samratLongitude = 75.8247;
  
  // Rama-specific controls
  double _sunPath = 90.0; // 0-180 degrees (0=East, 90=South, 180=West)

  YantraDetailViewModel(this.yantra)
      : _shadowLen = yantra.baseShadow,
        _azimuth = yantra.baseAzimuth {
    // Initialize day of year to today
    final now = DateTime.now();
    final startOfYear = DateTime(now.year, 1, 1);
    _dayOfYear = now.difference(startOfYear).inDays + 1;
    
    // Initialize Samrat latitude/longitude based on yantra
    if (yantra.id == 'samrat') {
      _samratLatitude = 26.9239; // Jaipur
      _samratLongitude = 75.8247; // Jaipur
    }
  }

  String get activeTab => _activeTab;
  double get solarTime => _solarTime;
  double get declination => _declination;
  bool get isPlaying => _isPlaying;
  double get shadowLen => _shadowLen;
  double get azimuth => _azimuth;

  // For backward compatibility with slider (0-100)
  double get timeVal => ((_solarTime - 4) / 16 * 100).clamp(0.0, 100.0);
  double get monthVal => ((_declination + math.pi / 2) / math.pi * 100).clamp(0.0, 100.0);

  void setActiveTab(String tab) {
    _activeTab = tab;
    notifyListeners();
  }

  void setSolarTime(double time) {
    _solarTime = time.clamp(4.0, 20.0);
    _updateCalculations();
    notifyListeners();
  }

  void setDeclination(double decl) {
    _declination = decl.clamp(-math.pi / 2, math.pi / 2);
    _updateCalculations();
    notifyListeners();
  }

  // For backward compatibility
  void setTimeVal(double value) {
    setSolarTime(4 + (value / 100) * 16);
  }

  void setMonthVal(double value) {
    setDeclination(-math.pi / 2 + (value / 100) * math.pi);
  }

  void togglePlaying() {
    _isPlaying = !_isPlaying;
    notifyListeners();
  }

  void _updateCalculations() {
    // Calculate shadow length and azimuth based on solar time and declination
    // Use Samrat latitude if this is Samrat, otherwise use default
    final latitude = (isSamrat ? _samratLatitude : 26.9239) * math.pi / 180;
    final hourAngle = -((_solarTime - 12) * 15) * math.pi / 180;
    
    final sinAlt = math.sin(latitude) * math.sin(_declination) +
        math.cos(latitude) * math.cos(_declination) * math.cos(hourAngle);
    final altitude = math.asin(sinAlt.clamp(-1.0, 1.0));
    
    final cosAlt = math.cos(altitude);
    final sinAz = (math.cos(_declination) * math.sin(hourAngle)) / math.max(0.0001, cosAlt);
    final cosAz = (math.sin(_declination) - math.sin(altitude) * math.sin(latitude)) /
        (math.max(0.0001, cosAlt) * math.cos(latitude));
    
    _azimuth = (math.atan2(sinAz, cosAz) * 180 / math.pi + 360) % 360;
    
    // Simplified shadow length calculation
    final gnomonHeight = 74 * 0.3048; // meters
    _shadowLen = gnomonHeight / math.tan(altitude).abs().clamp(0.01, 100);
  }

  String getTimeDisplay() {
    final hrs = _solarTime.floor();
    final mins = ((_solarTime - hrs) * 60).round();
    return '${hrs.toString().padLeft(2, '0')}:${mins.toString().padLeft(2, '0')}';
  }

  String getDeclinationDisplay() {
    final deg = (_declination * 180 / math.pi).toStringAsFixed(1);
    return '$deg°';
  }

  // Shanku-specific getters
  double get latitude => _latitude;
  double get longitude => _longitude;
  int get dayOfYear => _dayOfYear;
  double get timeOfDay => _timeOfDay;
  bool get isShanku => yantra.id == 'shanku';
  
  // Samrat-specific getters
  double get samratLatitude => _samratLatitude;
  double get samratLongitude => _samratLongitude;
  bool get isSamrat => yantra.id == 'samrat';
  
  // Calculate local time for Samrat Yantra
  double get localTime {
    if (!isSamrat) return _solarTime;
    return SamratYantraCalculator.calculateLocalTime(
      solarTime: _solarTime,
      longitudeDeg: _samratLongitude,
      dayOfYear: _dayOfYear,
    );
  }
  
  String getLocalTimeDisplay() {
    final local = localTime;
    final hrs = local.floor();
    final mins = ((local - hrs) * 60).round();
    return '${hrs.toString().padLeft(2, '0')}:${mins.toString().padLeft(2, '0')}';
  }
  
  // Rama-specific getters
  double get sunPath => _sunPath;
  bool get isRama => yantra.id == 'rama';

  void setLatitude(double value) {
    _latitude = value.clamp(-90.0, 90.0);
    notifyListeners();
  }

  void setLongitude(double value) {
    _longitude = value.clamp(-180.0, 180.0);
    notifyListeners();
  }
  
  // Samrat-specific setters
  void setSamratLatitude(double value) {
    _samratLatitude = value.clamp(-90.0, 90.0);
    _updateCalculations();
    notifyListeners();
  }
  
  void setSamratLongitude(double value) {
    _samratLongitude = value.clamp(-180.0, 180.0);
    notifyListeners();
  }

  void setDayOfYear(int value) {
    _dayOfYear = value.clamp(1, 365);
    notifyListeners();
  }

  void setTimeOfDay(double value) {
    _timeOfDay = value.clamp(0.0, 24.0);
    notifyListeners();
  }
  
  // Rama-specific setters
  void setSunPath(double value) {
    _sunPath = value.clamp(0.0, 180.0);
    notifyListeners();
  }
  
  String getSunPathDisplay() {
    if (_sunPath < 45) {
      return '${_sunPath.toStringAsFixed(0)}° (East)';
    } else if (_sunPath < 135) {
      return '${_sunPath.toStringAsFixed(0)}° (South)';
    } else {
      return '${_sunPath.toStringAsFixed(0)}° (West)';
    }
  }
  
  // Calculate azimuth and altitude from sunPath (for display purposes)
  double get calculatedAzimuth {
    // CONFIG.sunAzimuth = 90 + path; // East(90) -> South(180) -> West(270)
    return (90 + _sunPath) % 360;
  }
  
  double get calculatedAltitude {
    // calculatedAlt = 90 - Math.abs(90 - path); // 0 -> 90 -> 0
    return 90 - (90 - _sunPath).abs();
  }
}

