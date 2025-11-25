import 'package:flutter/material.dart';
import 'dart:async';
import '../models/panchang_model.dart';
import '../models/calendar_date_model.dart';
import '../services/panchang_service.dart';
import '../services/astronomical_calculator.dart';

class HinduCalendarViewModel extends ChangeNotifier {
  final PanchangService _panchangService = PanchangService();

  DateTime _selectedDate = DateTime.now();
  DateTime _viewDate = DateTime.now();
  PanchangModel? _panchang;
  bool _isLoading = false;
  String _language = 'en'; // 'en' or 'hi'
  Timer? _clockTimer;
  DateTime _currentTime = DateTime.now();

  DateTime get selectedDate => _selectedDate;
  DateTime get viewDate => _viewDate;
  PanchangModel? get panchang => _panchang;
  bool get isLoading => _isLoading;
  String get language => _language;
  DateTime get currentTime => _currentTime;

  int get viewYear => _viewDate.year;
  int get viewMonth => _viewDate.month;

  List<CalendarDateModel> get monthGrid =>
      AstronomicalCalculator.generateMonthGrid(viewYear, viewMonth);

  double get phaseAngle {
    if (_panchang == null) return 0;
    return AstronomicalCalculator.calculatePhaseAngle(_panchang!.tithi.number);
  }

  String get phaseLabel => AstronomicalCalculator.getPhaseLabel(phaseAngle);

  HinduCalendarViewModel() {
    _initializeClock();
    _fetchPanchangData(_selectedDate);
  }

  void _initializeClock() {
    _currentTime = DateTime.now();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      _currentTime = DateTime.now();
      notifyListeners();
    });
  }

  Future<void> _fetchPanchangData(DateTime date) async {
    _isLoading = true;
    notifyListeners();

    try {
      // Simulate network delay for better UX
      await Future.delayed(const Duration(milliseconds: 300));
      
      final panchang = await _panchangService.fetchPanchangData(date: date);
      _panchang = panchang;
    } catch (e) {
      print('Error fetching panchang: $e');
      // Keep existing panchang or set to null
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void selectDate(DateTime date) {
    if (_selectedDate.year == date.year &&
        _selectedDate.month == date.month &&
        _selectedDate.day == date.day) {
      return; // Already selected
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
    notifyListeners();
  }

  void nextMonth() {
    if (_viewDate.month == 12) {
      _viewDate = DateTime(_viewDate.year + 1, 1, 1);
    } else {
      _viewDate = DateTime(_viewDate.year, _viewDate.month + 1, 1);
    }
    notifyListeners();
  }

  void goToToday() {
    final today = DateTime.now();
    _viewDate = DateTime(today.year, today.month, 1);
    selectDate(today);
  }

  void toggleLanguage() {
    _language = _language == 'en' ? 'hi' : 'en';
    notifyListeners();
  }

  @override
  void dispose() {
    _clockTimer?.cancel();
    super.dispose();
  }
}

