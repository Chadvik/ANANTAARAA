import 'dart:async';
import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class Heritage3DModeScreen extends StatefulWidget {
  const Heritage3DModeScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  State<Heritage3DModeScreen> createState() => _Heritage3DModeScreenState();
}

class _Heritage3DModeScreenState extends State<Heritage3DModeScreen> {
  String _viewMode = 'Full';
  String _control = 'Rotate';
  String _timeOfDay = 'Day';
  bool _showLayers = false;
  bool _showMeasurements = false;
  bool _isScanning = false;
  double _scanProgress = 0;
  Timer? _timer;
  int? _selectedLayer;
  bool _isFavorite = false;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _startScan() {
    if (_isScanning) return;
    setState(() {
      _isScanning = true;
      _scanProgress = 0;
    });
    _timer = Timer.periodic(const Duration(milliseconds: 200), (timer) {
      setState(() {
        _scanProgress += 0.05;
        if (_scanProgress >= 1) {
          _isScanning = false;
          timer.cancel();
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(const SnackBar(content: Text('AR Scan complete!')));
        }
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          color: kGold,
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, color: Colors.white),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'HERITAGE MODE',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const Spacer(),
                  IconButton(
                    onPressed: () {
                      setState(() => _isFavorite = !_isFavorite);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            _isFavorite
                                ? 'Added to favorites!'
                                : 'Removed from favorites',
                          ),
                        ),
                      );
                    },
                    icon: Icon(
                      _isFavorite ? Icons.star : Icons.star_border,
                      color: _isFavorite ? kDeepNavy : Colors.white,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              _viewModeChips(),
              const SizedBox(height: 16),
              _viewerBox(),
              if (_showLayers) ...[const SizedBox(height: 16), _layerPicker()],
              const SizedBox(height: 16),
              _arValidationCard(),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Design saved to library!')),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: kDeepNavy,
                  minimumSize: const Size.fromHeight(54),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(32),
                  ),
                ),
                child: const Text('SAVE DESIGN TO LIBRARY'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _viewModeChips() {
    const modes = ['Full', 'Wireframe', 'X-ray'];
    return Wrap(
      spacing: 12,
      children: modes.map((m) {
        final selected = m == _viewMode;
        return ChoiceChip(
          label: Text(m.toUpperCase()),
          selected: selected,
          onSelected: (_) => setState(() => _viewMode = m),
          selectedColor: kDeepNavy,
          labelStyle: TextStyle(color: selected ? Colors.white : kDeepNavy),
          backgroundColor: Colors.white54,
        );
      }).toList(),
    );
  }

  Widget _viewerBox() {
    final colors = {
      'Day': const [Color(0xFF8EC5FC), Color(0xFFE0C3FC)],
      'Sunset': const [Color(0xFFFF9A8B), Color(0xFFFF6A88)],
      'Night': const [Color(0xFF0F2027), Color(0xFF203A43)],
    }[_timeOfDay]!;

    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(28),
        gradient: LinearGradient(colors: colors),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '3D Visualization',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
              IconButton(
                onPressed: () => setState(() => _showLayers = !_showLayers),
                icon: Icon(
                  _showLayers ? Icons.layers_clear : Icons.layers,
                  color: Colors.white,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          AspectRatio(
            aspectRatio: 1,
            child: CustomPaint(
              painter: _MonumentPainter(showMeasurements: _showMeasurements),
            ),
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 12,
            children: ['Rotate', 'Pan', 'Zoom'].map((mode) {
              final selected = mode == _control;
              return ChoiceChip(
                label: Text(mode),
                selected: selected,
                onSelected: (_) => setState(() => _control = mode),
                selectedColor: kGold,
                labelStyle: TextStyle(
                  color: selected ? kDeepNavy : Colors.white,
                ),
                backgroundColor: Colors.white.withOpacity(0.2),
              );
            }).toList(),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 12,
            children: ['Day', 'Sunset', 'Night'].map((mode) {
              final selected = mode == _timeOfDay;
              return ChoiceChip(
                label: Text(mode),
                selected: selected,
                onSelected: (_) => setState(() => _timeOfDay = mode),
                selectedColor: Colors.white,
                labelStyle: TextStyle(
                  color: selected ? kDeepNavy : Colors.white,
                ),
                backgroundColor: Colors.white.withOpacity(0.2),
              );
            }).toList(),
          ),
          const SizedBox(height: 8),
          TextButton(
            onPressed: () =>
                setState(() => _showMeasurements = !_showMeasurements),
            child: Text(
              _showMeasurements ? 'Hide Measurements' : 'Show Measurements',
            ),
          ),
        ],
      ),
    );
  }

  Widget _layerPicker() {
    return Container(
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(24),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Explore Levels',
            style: Theme.of(
              context,
            ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: List.generate(7, (index) {
              final level = index + 1;
              final selected = level == _selectedLayer;
              return ChoiceChip(
                label: Text('L$level'),
                selected: selected,
                onSelected: (_) =>
                    setState(() => _selectedLayer = selected ? null : level),
                selectedColor: kGold,
                labelStyle: TextStyle(
                  color: selected ? kDeepNavy : Colors.white,
                ),
                backgroundColor: Colors.white24,
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _arValidationCard() {
    return Container(
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(24),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Real-time Build Validation',
            style: Theme.of(
              context,
            ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          ElevatedButton.icon(
            onPressed: _startScan,
            icon: const Icon(Icons.camera_alt),
            label: Text(_isScanning ? 'SCANNING...' : 'OPEN AR SCANNER'),
            style: ElevatedButton.styleFrom(
              backgroundColor: kGold,
              foregroundColor: kDeepNavy,
              minimumSize: const Size.fromHeight(52),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(28),
              ),
            ),
          ),
          if (_isScanning) ...[
            const SizedBox(height: 12),
            LinearProgressIndicator(
              value: _scanProgress,
              color: kGold,
              backgroundColor: kGold.withOpacity(0.3),
            ),
          ],
        ],
      ),
    );
  }
}

class _MonumentPainter extends CustomPainter {
  const _MonumentPainter({required this.showMeasurements});

  final bool showMeasurements;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = Colors.white;
    const levels = 7;
    for (int i = 0; i < levels; i++) {
      final shrink = i * 12.0;
      final rect = Rect.fromLTWH(
        shrink,
        size.height - (i + 1) * 20 - i * 5,
        size.width - shrink * 2,
        20,
      );
      paint.color = Colors.white.withOpacity(0.8 - i * 0.08);
      canvas.drawRRect(
        RRect.fromRectAndRadius(rect, const Radius.circular(12)),
        paint,
      );
    }
    if (showMeasurements) {
      final textPainter = TextPainter(textDirection: TextDirection.ltr);
      textPainter.text = const TextSpan(
        text: 'Height 27m',
        style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
      );
      textPainter.layout();
      textPainter.paint(canvas, const Offset(10, 10));
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) =>
      oldDelegate != this;
}
