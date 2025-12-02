import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../api/api_manager.dart';
import '../api/config/kundali_config.dart';
import '../models/kundali_models.dart';

class KundaliViewModel extends ChangeNotifier {
  final _repository = ApiManager().kundaliRepository;

  DateTime _selectedDate = DateTime.now();
  TimeOfDay _selectedTime = const TimeOfDay(hour: 12, minute: 0);
  String _latitude = KundaliConfig.defaultLatitude;
  String _longitude = KundaliConfig.defaultLongitude;

  bool _isGenerating = false;
  String? _error;
  String _loadingStep = '';
  KundaliResult? _result;

  DateTime get selectedDate => _selectedDate;
  TimeOfDay get selectedTime => _selectedTime;
  String get latitude => _latitude;
  String get longitude => _longitude;
  bool get isGenerating => _isGenerating;
  String? get error => _error;
  String get loadingStep => _loadingStep;
  KundaliResult? get result => _result;

  String get formattedDate => DateFormat('MMM d, yyyy').format(_selectedDate);
  String get formattedTime =>
      '${_selectedTime.hour.toString().padLeft(2, '0')}:${_selectedTime.minute.toString().padLeft(2, '0')}';

  bool get hasResults => _result != null;

  void updateDate(DateTime date) {
    _selectedDate = date;
    notifyListeners();
  }

  void updateTime(TimeOfDay time) {
    _selectedTime = time;
    notifyListeners();
  }

  void updateLatitude(String value) {
    _latitude = value;
    notifyListeners();
  }

  void updateLongitude(String value) {
    _longitude = value;
    notifyListeners();
  }

  Future<void> generateKundali() async {
    if (_latitude.trim().isEmpty || _longitude.trim().isEmpty) {
      _error = 'Please provide valid latitude and longitude.';
      notifyListeners();
      return;
    }

    _isGenerating = true;
    _error = null;
    _loadingStep = 'Authenticating...';
    notifyListeners();

    try {
      final isoDateTime = _buildIsoDateTime();
      _loadingStep = 'Calculating celestial data...';
      notifyListeners();

      final result = await _repository.generateKundali(
        isoDateTime: isoDateTime,
        latitude: _latitude.trim(),
        longitude: _longitude.trim(),
      );

      _result = result;
      _loadingStep = 'Complete';
    } catch (e) {
      _error = 'Generation failed. ${e.toString()}';
    } finally {
      _isGenerating = false;
      Future.delayed(const Duration(milliseconds: 300), () {
        _loadingStep = '';
        notifyListeners();
      });
      notifyListeners();
    }
  }

  void clearResults() {
    _result = null;
    notifyListeners();
  }

  String _buildIsoDateTime() {
    final date = DateTime(
      _selectedDate.year,
      _selectedDate.month,
      _selectedDate.day,
      _selectedTime.hour,
      _selectedTime.minute,
    );
    final isoWithoutZone = DateFormat("yyyy-MM-dd'T'HH:mm").format(date);
    return '$isoWithoutZone:00+05:30';
  }
}


