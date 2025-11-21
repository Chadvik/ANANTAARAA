import 'package:flutter/material.dart';
import '../models/yantra_model.dart';

class YantraDetailViewModel extends ChangeNotifier {
  final YantraModel yantra;
  String _activeTab = 'sim';
  double _timeVal = 50.0; // 0-100
  double _monthVal = 20.0; // 0-100
  double _shadowLen;
  double _azimuth;

  YantraDetailViewModel(this.yantra)
      : _shadowLen = yantra.baseShadow,
        _azimuth = yantra.baseAzimuth;

  String get activeTab => _activeTab;
  double get timeVal => _timeVal;
  double get monthVal => _monthVal;
  double get shadowLen => _shadowLen;
  double get azimuth => _azimuth;

  void setActiveTab(String tab) {
    _activeTab = tab;
    notifyListeners();
  }

  void setTimeVal(double value) {
    _timeVal = value;
    _updateCalculations();
    notifyListeners();
  }

  void setMonthVal(double value) {
    _monthVal = value;
    _updateCalculations();
    notifyListeners();
  }

  void _updateCalculations() {
    _shadowLen = (yantra.baseShadow + (_timeVal - 50) * 0.02 + (_monthVal * 0.005)).abs();
    _azimuth = (yantra.baseAzimuth + (_timeVal * 0.5)) % 360;
  }

  String getTimeDisplay() {
    final hour = (6 + (_timeVal / 100) * 12).floor();
    final minute = ((_timeVal % 1) * 60).floor();
    return '$hour:${minute.toString().padLeft(2, '0')}';
  }

  String getDeclinationDisplay() {
    return '${(_monthVal / 8.3).floor()}° N';
  }
}

