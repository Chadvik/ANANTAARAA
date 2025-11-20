import 'dart:async';

import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class ScientistModeScreen extends StatefulWidget {
  const ScientistModeScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  State<ScientistModeScreen> createState() => _ScientistModeScreenState();
}

class _ScientistModeScreenState extends State<ScientistModeScreen> {
  final TextEditingController _latController = TextEditingController(
    text: '23.178',
  );
  final TextEditingController _lngController = TextEditingController(
    text: '75.78',
  );
  final List<String> _yantras = [
    'Rama Yantra',
    'Rama Yantra II',
    'Digamsa Yantra',
  ];
  String _selectedYantra = 'Rama Yantra';
  bool _coordinatesValid = true;
  bool _isCalculating = false;
  double _progress = 0;
  bool _showDimensions = false;
  Timer? _timer;

  @override
  void dispose() {
    _latController.dispose();
    _lngController.dispose();
    _timer?.cancel();
    super.dispose();
  }

  void _startCalculation() {
    final lat = double.tryParse(_latController.text);
    final lng = double.tryParse(_lngController.text);
    if (lat == null || lng == null || lat.abs() > 90 || lng.abs() > 180) {
      setState(() => _coordinatesValid = false);
      _showSnack('Enter valid coordinates');
      return;
    }
    setState(() {
      _coordinatesValid = true;
      _isCalculating = true;
      _progress = 0;
    });
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 250), (timer) {
      setState(() {
        _progress += 0.08;
        if (_progress >= 1) {
          _isCalculating = false;
          _showDimensions = true;
          timer.cancel();
          _showSnack('Dimensions calculated successfully!');
        }
      });
    });
  }

  void _showSnack(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          color: const Color(0xFFE9EBF0),
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, color: kGold),
                  ),
                  const SizedBox(width: 8),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'SCIENTIST MODE',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: kDeepNavy,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 2,
                        ),
                      ),
                      Text(
                        'Generate Yantra Designs',
                        style: Theme.of(
                          context,
                        ).textTheme.bodyMedium?.copyWith(color: Colors.black54),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(24),
                ),
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Location Input',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        color: kDeepNavy,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _InputField(
                      controller: _latController,
                      label: 'Latitude (e.g. 23.178° N)',
                      isValid: _coordinatesValid,
                    ),
                    const SizedBox(height: 12),
                    _InputField(
                      controller: _lngController,
                      label: 'Longitude (e.g. 75.78° E)',
                      isValid: _coordinatesValid,
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        _PresetChip(
                          label: 'Delhi',
                          onTap: () {
                            _latController.text = '28.6139';
                            _lngController.text = '77.2090';
                          },
                        ),
                        _PresetChip(
                          label: 'Jaipur',
                          onTap: () {
                            _latController.text = '26.9124';
                            _lngController.text = '75.7873';
                          },
                        ),
                        _PresetChip(
                          label: 'Ujjain',
                          onTap: () {
                            _latController.text = '23.1765';
                            _lngController.text = '75.7885';
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    Text(
                      'Yantra Selection',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        color: kDeepNavy,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: _yantras.map((y) {
                        final bool selected = y == _selectedYantra;
                        return ChoiceChip(
                          label: Text(y),
                          selected: selected,
                          onSelected: (_) =>
                              setState(() => _selectedYantra = y),
                          selectedColor: kGold,
                          labelStyle: TextStyle(
                            color: selected ? kDeepNavy : kDeepNavy,
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 20),
                    ElevatedButton(
                      onPressed: _isCalculating ? null : _startCalculation,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: kGold,
                        foregroundColor: kDeepNavy,
                        minimumSize: const Size.fromHeight(54),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(40),
                        ),
                      ),
                      child: Text(
                        _isCalculating
                            ? 'CALCULATING...'
                            : 'CALCULATE DIMENSIONS',
                      ),
                    ),
                    if (_isCalculating) ...[
                      const SizedBox(height: 12),
                      LinearProgressIndicator(
                        value: _progress,
                        color: kGold,
                        backgroundColor: kGold.withOpacity(0.3),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 20),
              if (_showDimensions) ...[
                const _DimensionCard(
                  title: 'Calculated Dimensions',
                  data: [
                    ('Location', 'Ujjain, India'),
                    ('Latitude', '23.1758° N'),
                    ('Longitude', '75.7885° E'),
                    ('Base Radius', '3.5 m'),
                    ('Gnomon Height', '1.8 m'),
                    ('Inclination Angle', '23.18°'),
                    ('Total Steps', '18'),
                  ],
                ),
                const SizedBox(height: 16),
                const _VisualizationCard(),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _InputField extends StatelessWidget {
  const _InputField({
    required this.controller,
    required this.label,
    required this.isValid,
  });

  final TextEditingController controller;
  final String label;
  final bool isValid;

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(18)),
        errorText: isValid ? null : 'Invalid value',
      ),
    );
  }
}

class _PresetChip extends StatelessWidget {
  const _PresetChip({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      label: Text('📍 $label'),
      onPressed: onTap,
      backgroundColor: Colors.grey.shade200,
    );
  }
}

class _DimensionCard extends StatelessWidget {
  const _DimensionCard({required this.title, required this.data});

  final String title;
  final List<(String, String)> data;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: Theme.of(
              context,
            ).textTheme.titleMedium?.copyWith(color: kDeepNavy),
          ),
          const SizedBox(height: 12),
          ...data.map(
            (entry) => Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      entry.$1,
                      style: const TextStyle(color: Colors.black54),
                    ),
                    Text(
                      entry.$2,
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                const Divider(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _VisualizationCard extends StatelessWidget {
  const _VisualizationCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [kDeepNavy, Color(0xFF1A1F2E)]),
        borderRadius: BorderRadius.circular(24),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '3D Model Visualization',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 12),
          AspectRatio(
            aspectRatio: 1.4,
            child: CustomPaint(painter: _YantraPainter()),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {},
                  icon: const Icon(Icons.download),
                  label: const Text('Save'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(
                    backgroundColor: kGold,
                    foregroundColor: kDeepNavy,
                  ),
                  child: const Text('Share'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _YantraPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = kGold
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    final center = size.center(Offset.zero);
    canvas.drawCircle(center, size.shortestSide * 0.3, paint);
    canvas.drawLine(
      Offset(center.dx, 0),
      Offset(center.dx, size.height),
      paint,
    );
    canvas.drawLine(Offset(0, center.dy), Offset(size.width, center.dy), paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
