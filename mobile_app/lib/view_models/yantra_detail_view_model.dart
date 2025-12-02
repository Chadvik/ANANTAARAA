import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/yantra_model.dart';
import '../utils/samrat_calculator.dart';

enum NadiFaceState { north, south, equinox }

class YantraDetailViewModel extends ChangeNotifier {
  final YantraModel yantra;
  String _activeTab = 'sim';
  double _solarTime = 9.0; // 4-20 hours
  double _declination = 0.0; // Solar declination in radians (equinox = 0)
  bool _isPlaying = false;
  double _shadowLen;
  double _azimuth;
  
  // Nadi-specific controls (defaults aligned with HTML sim)
  double _nadiLatitude = 23.2;
  double _nadiLongitude = 75.8;
  double _nadiIstTime = 17.38; // 5.23 PM IST in decimal hours
  int _nadiDayIndex = 325; // ~Nov 21
  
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
  bool get isNadi => yantra.id == 'nadi';
  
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

  // Nadi getters
  double get nadiLatitude => _nadiLatitude;
  double get nadiLongitude => _nadiLongitude;
  double get nadiIstTime => _nadiIstTime;
  int get nadiDayIndex => _nadiDayIndex;

  double get nadiDeclinationDeg {
    final radians = ((360 / 365) * (_nadiDayIndex + 10)) * math.pi / 180;
    return -23.44 * math.cos(radians);
  }

  double get nadiEquationOfTimeMinutes {
    final b = (2 * math.pi / 365) * (_nadiDayIndex - 81);
    return 9.87 * math.sin(2 * b) - 7.53 * math.cos(b) - 1.5 * math.sin(b);
  }

  double get nadiLongitudeCorrectionMinutes => (_nadiLongitude - 82.5) * 4;

  double get nadiSolarTimeHours =>
      _normalizeHours(_nadiIstTime + ((nadiLongitudeCorrectionMinutes + nadiEquationOfTimeMinutes) / 60));

  double get nadiTotalCorrectionMinutes => nadiLongitudeCorrectionMinutes + nadiEquationOfTimeMinutes;

  double get nadiSolarAltitudeDeg {
    final latRad = _nadiLatitude * math.pi / 180;
    final decRad = nadiDeclinationDeg * math.pi / 180;
    final hourAngleRad = (nadiSolarTimeHours - 12) * 15 * math.pi / 180;
    final sinAlt = math.sin(latRad) * math.sin(decRad) +
        math.cos(latRad) * math.cos(decRad) * math.cos(hourAngleRad);
    final altitude = math.asin(sinAlt.clamp(-1.0, 1.0));
    return altitude * 180 / math.pi;
  }

  double get nadiSolarAzimuthDeg {
    final latRad = _nadiLatitude * math.pi / 180;
    final decRad = nadiDeclinationDeg * math.pi / 180;
    final hourAngleRad = (nadiSolarTimeHours - 12) * 15 * math.pi / 180;
    final sinAlt = math.sin(latRad) * math.sin(decRad) +
        math.cos(latRad) * math.cos(decRad) * math.cos(hourAngleRad);
    final alt = math.asin(sinAlt.clamp(-1.0, 1.0));
    final cosAlt = math.cos(alt);
    final sinAz = (math.cos(decRad) * math.sin(hourAngleRad)) / math.max(0.0001, cosAlt);
    final cosAz = (math.sin(decRad) - math.sin(alt) * math.sin(latRad)) /
        (math.max(0.0001, cosAlt) * math.cos(latRad));
    final azDeg = (math.atan2(sinAz, cosAz) * 180 / math.pi + 360) % 360;
    return azDeg;
  }

  NadiFaceState get nadiFaceState {
    final decl = nadiDeclinationDeg;
    if (decl > 0.5) return NadiFaceState.north;
    if (decl < -0.5) return NadiFaceState.south;
    return NadiFaceState.equinox;
  }

  String get nadiActiveFaceLabel {
    switch (nadiFaceState) {
      case NadiFaceState.north:
        return 'North Face';
      case NadiFaceState.south:
        return 'South Face';
      case NadiFaceState.equinox:
        return 'Equinox Window';
    }
  }

  String get nadiStandardTimeDisplay => _formatTimeLabel(_nadiIstTime);
  String get nadiSolarTimeDisplay => _formatTimeLabel(nadiSolarTimeHours);
  String get nadiDeclinationDisplay => '${nadiDeclinationDeg.toStringAsFixed(1)}°';
  String get nadiAltitudeDisplay => '${nadiSolarAltitudeDeg.toStringAsFixed(1)}°';
  String get nadiSolarAzimuthDisplay => '${nadiSolarAzimuthDeg.toStringAsFixed(1)}°';
  String get nadiDateDisplay => _formatDateFromDay(_nadiDayIndex);

  void setNadiLatitude(double value) {
    _nadiLatitude = value.clamp(0.0, 90.0);
    notifyListeners();
  }

  void setNadiLongitude(double value) {
    _nadiLongitude = value.clamp(68.0, 98.0);
    notifyListeners();
  }

  void setNadiIstTime(double value) {
    _nadiIstTime = value.clamp(5.0, 19.5);
    notifyListeners();
  }

  void setNadiDayIndex(int value) {
    _nadiDayIndex = value.clamp(0, 364);
    notifyListeners();
  }

  double _normalizeHours(double value) {
    var result = value;
    while (result < 0) result += 24;
    while (result >= 24) result -= 24;
    return result;
  }

  String _formatTimeLabel(double hours) {
    final h = hours.floor();
    final minutes = ((hours - h) * 60).round();
    final ap = h >= 12 ? 'PM' : 'AM';
    var displayHour = h % 12;
    if (displayHour == 0) displayHour = 12;
    final mm = minutes.toString().padLeft(2, '0');
    return '$displayHour:$mm $ap';
  }

  String _formatDateFromDay(int day) {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec'
    ];
    final date = DateTime(2023, 1, 1).add(Duration(days: day));
    final monthLabel = months[date.month - 1];
    return '$monthLabel ${date.day}';
  }
}

