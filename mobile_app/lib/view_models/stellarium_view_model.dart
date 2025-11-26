import 'dart:async';

import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:intl/intl.dart';

import '../models/celestial_object.dart';
import '../models/stellarium_chat_message.dart';
import '../services/stellarium_service.dart';

class StellariumViewModel extends ChangeNotifier {
  StellariumViewModel({StellariumService? service})
      : _service = service ?? StellariumService();

  final StellariumService _service;

  final DateFormat _clockFormatter = DateFormat('EEE, MMM d • hh:mm a');

  final List<String> projectionModes = const [
    'stereo',
    'ortho',
    'equirectangular',
    'gnomic',
    'lambert',
    'mollweide',
  ];

  VoidCallback? _skySyncCallback;
  Timer? _liveTimer;

  double _latitude = 23.1793;
  double _longitude = 75.7848;
  bool _isLocating = false;
  bool _skyReady = false;

  String _projection = 'stereo';
  DateTime _observationTime = DateTime.now();
  bool _liveMode = false;
  bool _freeView = false;

  bool _showConstellations = true;
  bool _showConstellationLabels = true;
  bool _showStarLabels = true;
  bool _showGalaxy = true;
  bool _showOrbits = false;
  bool _showMeteorShowers = false;
  bool _showEquatorialGrid = false;
  bool _showAzimuthalGrid = false;
  bool _showCardinalPoints = true;

  CelestialObject? _selectedObject;
  String _analysis = 'Select an object to initiate scan.';
  bool _isAnalyzing = false;
  bool _isChatOpen = false;
  bool _controlsOpen = true;
  bool _isSendingMessage = false;

  String? _statusBanner;

  final List<StellariumChatMessage> _chatMessages = [
    const StellariumChatMessage(
      sender: StellariumChatSender.ai,
      text: 'Systems online. Select any star or planet to begin analysis.',
    ),
  ];

  List<StellariumChatMessage> get chatMessages => List.unmodifiable(_chatMessages);

  double get latitude => _latitude;
  double get longitude => _longitude;
  bool get isLocating => _isLocating;
  bool get skyReady => _skyReady;

  String get projection => _projection;
  DateTime get observationTime =>
      _liveMode ? DateTime.now() : _observationTime;
  bool get liveMode => _liveMode;
  bool get freeView => _freeView;

  bool get showConstellations => _showConstellations;
  bool get showConstellationLabels => _showConstellationLabels;
  bool get showStarLabels => _showStarLabels;
  bool get showGalaxy => _showGalaxy;
  bool get showOrbits => _showOrbits;
  bool get showMeteorShowers => _showMeteorShowers;
  bool get showEquatorialGrid => _showEquatorialGrid;
  bool get showAzimuthalGrid => _showAzimuthalGrid;
  bool get showCardinalPoints => _showCardinalPoints;

  CelestialObject? get selectedObject => _selectedObject;
  String get analysis => _analysis;
  bool get isAnalyzing => _isAnalyzing;
  bool get isSendingMessage => _isSendingMessage;
  bool get isChatOpen => _isChatOpen;
  bool get controlsOpen => _controlsOpen;
  String get clockLabel => _clockFormatter.format(observationTime.toLocal());
  String? get statusBanner => _statusBanner;

  String get latitudeLabel => latitude.toStringAsFixed(4);
  String get longitudeLabel => longitude.toStringAsFixed(4);

  Map<String, dynamic> get skyConfig => {
        'latitude': _latitude,
        'longitude': _longitude,
        'projection': _projection,
        'clock': observationTime.toIso8601String(),
        'liveMode': _liveMode,
        'freeView': _freeView,
        'showConstellations': _showConstellations,
        'showConstellationLabels': _showConstellationLabels,
        'showStarLabels': _showStarLabels,
        'showGalaxy': _showGalaxy,
        'showOrbits': _showOrbits,
        'showMeteorShowers': _showMeteorShowers,
        'showEquatorialGrid': _showEquatorialGrid,
        'showAzimuthalGrid': _showAzimuthalGrid,
        'showCardinalPoints': _showCardinalPoints,
      };

  void registerSkySync(VoidCallback callback) {
    _skySyncCallback = callback;
  }

  void setSkyReady() {
    _skyReady = true;
    notifyListeners();
    _triggerSkySync();
  }

  void setProjection(String value) {
    if (value == _projection) return;
    _projection = value;
    notifyListeners();
    _triggerSkySync();
  }

  void setFreeView(bool value) {
    if (_freeView == value) return;
    _freeView = value;
    notifyListeners();
    _triggerSkySync();
  }

  void setObservationTime(DateTime value) {
    _liveMode = false;
    _observationTime = value;
    notifyListeners();
    _triggerSkySync();
  }

  void toggleLiveMode(bool value) {
    _liveMode = value;
    _liveTimer?.cancel();
    if (value) {
      _liveTimer = Timer.periodic(const Duration(seconds: 1), (_) {
        notifyListeners();
      });
    }
    notifyListeners();
    _triggerSkySync();
  }

  void toggleControls() {
    _controlsOpen = !_controlsOpen;
    notifyListeners();
  }

  void toggleChatPanel() {
    _isChatOpen = !_isChatOpen;
    notifyListeners();
  }

  void showStatus(String message) {
    _setStatus(message);
  }

  void _setStatus(String? message) {
    _statusBanner = message;
    notifyListeners();
  }

  Future<void> useCurrentLocation() async {
    if (_isLocating) return;
    _isLocating = true;
    _setStatus('Syncing GPS...');

    try {
      final enabled = await Geolocator.isLocationServiceEnabled();
      if (!enabled) {
        throw Exception('Location services disabled.');
      }

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      if (permission == LocationPermission.denied ||
          permission == LocationPermission.deniedForever) {
        throw Exception('Location permission denied.');
      }

      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      _latitude = position.latitude;
      _longitude = position.longitude;
      _setStatus('Pinned to GPS coordinates.');
      _triggerSkySync();
    } catch (error) {
      _setStatus(error.toString());
    } finally {
      _isLocating = false;
      notifyListeners();
    }
  }

  void setLatitude(double value) {
    _latitude = value;
    notifyListeners();
    _triggerSkySync();
  }

  void setLongitude(double value) {
    _longitude = value;
    notifyListeners();
    _triggerSkySync();
  }

  void setOverlay({
    bool? constellations,
    bool? labels,
    bool? starLabels,
    bool? galaxy,
    bool? orbits,
    bool? meteor,
    bool? equatorial,
    bool? azimuthal,
    bool? cardinal,
  }) {
    if (constellations != null) _showConstellations = constellations;
    if (labels != null) _showConstellationLabels = labels;
    if (starLabels != null) _showStarLabels = starLabels;
    if (galaxy != null) _showGalaxy = galaxy;
    if (orbits != null) _showOrbits = orbits;
    if (meteor != null) _showMeteorShowers = meteor;
    if (equatorial != null) _showEquatorialGrid = equatorial;
    if (azimuthal != null) _showAzimuthalGrid = azimuthal;
    if (cardinal != null) _showCardinalPoints = cardinal;
    notifyListeners();
    _triggerSkySync();
  }

  void handleObjectSelection(Map<String, dynamic> payload) {
    _selectedObject = CelestialObject.fromMap(payload);
    _analysis = 'Press “Run Stellar Scan” to analyze.';
    notifyListeners();
  }

  void clearSelection() {
    _selectedObject = null;
    _analysis = 'Select an object to initiate scan.';
    notifyListeners();
  }

  Future<void> analyzeSelection() async {
    if (_selectedObject == null || _isAnalyzing) return;

    _isAnalyzing = true;
    _analysis = 'Aligning optics...';
    notifyListeners();

    final response = await _service.analyzeObject(_selectedObject!);
    _analysis = response;
    _isAnalyzing = false;
    notifyListeners();
  }

  Future<void> sendChatMessage(String message) async {
    if (message.trim().isEmpty || _isSendingMessage) return;
    _isSendingMessage = true;
    _chatMessages.add(
      StellariumChatMessage(sender: StellariumChatSender.user, text: message.trim()),
    );
    _chatMessages.add(
      const StellariumChatMessage(
        sender: StellariumChatSender.ai,
        text: '...',
        isLoading: true,
      ),
    );
    notifyListeners();

    final reply = await _service.askAstronomer(message.trim());
    final loadingIndex = _chatMessages.lastIndexWhere((msg) => msg.isLoading);
    if (loadingIndex != -1) {
      _chatMessages[loadingIndex] = StellariumChatMessage(
        sender: StellariumChatSender.ai,
        text: reply,
        isLoading: false,
      );
    }
    _isSendingMessage = false;
    notifyListeners();
  }

  void dismissStatus() {
    if (_statusBanner == null) return;
    _statusBanner = null;
    notifyListeners();
  }

  void _triggerSkySync() {
    if (_skyReady) {
      _skySyncCallback?.call();
    }
  }

  @override
  void dispose() {
    _liveTimer?.cancel();
    super.dispose();
  }
}

