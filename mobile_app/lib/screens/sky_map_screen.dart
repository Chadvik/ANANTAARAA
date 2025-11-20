import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class SkyMapScreen extends StatefulWidget {
  const SkyMapScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  State<SkyMapScreen> createState() => _SkyMapScreenState();
}

class _SkyMapScreenState extends State<SkyMapScreen> {
  double _zoom = 1;
  Offset _pan = Offset.zero;
  bool _isDragging = false;
  Offset _dragStart = Offset.zero;

  void _handleZoomIn() => setState(() => _zoom = (_zoom + 0.3).clamp(0.5, 3));

  void _handleZoomOut() => setState(() => _zoom = (_zoom - 0.3).clamp(0.5, 3));

  void _handleReset() => setState(() {
    _zoom = 1;
    _pan = Offset.zero;
  });

  void _handlePanStart(DragStartDetails details) {
    if (_zoom > 1) {
      setState(() {
        _isDragging = true;
        _dragStart = details.globalPosition - _pan;
      });
    }
  }

  void _handlePanUpdate(DragUpdateDetails details) {
    if (_isDragging && _zoom > 1) {
      setState(() {
        _pan = details.globalPosition - _dragStart;
      });
    }
  }

  void _handlePanEnd(DragEndDetails details) =>
      setState(() => _isDragging = false);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          color: const Color(0xFFE9EBF0),
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, color: kDeepNavy),
                  ),
                  Text(
                    'Sky Map Mode',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: kDeepNavy,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Container(
                decoration: BoxDecoration(
                  color: kDeepNavy,
                  borderRadius: BorderRadius.circular(32),
                ),
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    GestureDetector(
                      onPanStart: _handlePanStart,
                      onPanUpdate: _handlePanUpdate,
                      onPanEnd: _handlePanEnd,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(24),
                        child: SizedBox(
                          height: 320,
                          child: Transform(
                            alignment: Alignment.center,
                            transform: Matrix4.identity()
                              ..translate(_pan.dx / _zoom, _pan.dy / _zoom)
                              ..scale(_zoom),
                            child: CustomPaint(
                              painter: _SkyMapPainter(),
                              size: Size.infinite,
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        _CircleButton(
                          icon: Icons.zoom_in,
                          onPressed: _handleZoomIn,
                        ),
                        const SizedBox(width: 12),
                        _CircleButton(
                          icon: Icons.zoom_out,
                          onPressed: _handleZoomOut,
                        ),
                        const SizedBox(width: 12),
                        _CircleButton(
                          icon: Icons.refresh,
                          onPressed: _handleReset,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              _EventPredictionsCard(),
              const SizedBox(height: 16),
              _AiGuidanceCard(),
            ],
          ),
        ),
      ),
    );
  }
}

class _CircleButton extends StatelessWidget {
  const _CircleButton({required this.icon, required this.onPressed});

  final IconData icon;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        shape: const CircleBorder(),
        backgroundColor: kGold,
        foregroundColor: kDeepNavy,
        padding: const EdgeInsets.all(12),
      ),
      child: Icon(icon),
    );
  }
}

class _SkyMapPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    final radii = [
      size.width * 0.45,
      size.width * 0.35,
      size.width * 0.25,
      size.width * 0.15,
    ];
    final paint = Paint()
      ..color = kGold.withOpacity(0.4)
      ..style = PaintingStyle.stroke;

    for (final radius in radii) {
      canvas.drawCircle(center, radius, paint);
    }
    for (int i = 0; i < 12; i++) {
      final angle = i * 3.1415926535 / 6;
      final start = center + Offset.fromDirection(angle, radii.last);
      final end = center + Offset.fromDirection(angle, radii.first);
      canvas.drawLine(start, end, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _EventPredictionsCard extends StatelessWidget {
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
            'Event Predictions',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              color: kDeepNavy,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          const ListTile(
            leading: CircleAvatar(
              backgroundColor: kGold,
              child: Icon(Icons.sunny, color: kDeepNavy),
            ),
            title: Text('Solar Eclipse - 2025.10.29'),
            subtitle: Text('Lunar Phase - Full Moon'),
          ),
          const ListTile(
            leading: CircleAvatar(
              backgroundColor: kGold,
              child: Icon(Icons.auto_graph, color: kDeepNavy),
            ),
            title: Text('Mars-Jupiter Conjunction'),
            subtitle: Text('12:00 PM'),
          ),
        ],
      ),
    );
  }
}

class _AiGuidanceCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(24),
      ),
      padding: const EdgeInsets.all(20),
      child: Row(
        children: [
          Container(
            width: 70,
            height: 70,
            decoration: const BoxDecoration(
              color: kGold,
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.mic, color: kDeepNavy, size: 32),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Text(
              'Tap to ask about today sky or any celestial event.',
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ),
        ],
      ),
    );
  }
}
