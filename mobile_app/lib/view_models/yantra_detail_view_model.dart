import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/yantra_model.dart';

class YantraDetailViewModel extends ChangeNotifier {
  final YantraModel yantra;
  String _activeTab = 'sim';
  double _solarTime = 9.0; // 4-20 hours
  double _declination = 0.0; // Solar declination in radians (equinox = 0)
  bool _isPlaying = false;
  double _shadowLen;
  double _azimuth;

  YantraDetailViewModel(this.yantra)
      : _shadowLen = yantra.baseShadow,
        _azimuth = yantra.baseAzimuth;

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
    final latitude = 26.9239 * math.pi / 180; // Jaipur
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
}

