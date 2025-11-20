import 'dart:async';

import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class AIObservationGuideScreen extends StatefulWidget {
  const AIObservationGuideScreen({
    super.key,
    required this.onBack,
    required this.onViewSkyMap,
  });

  final VoidCallback onBack;
  final VoidCallback onViewSkyMap;

  @override
  State<AIObservationGuideScreen> createState() =>
      _AIObservationGuideScreenState();
}

class _AIObservationGuideScreenState extends State<AIObservationGuideScreen> {
  static const List<String> _questions = [
    'Where is Mars tonight?',
    'When is the next solar eclipse?',
    'Show me Jupiter\'s position',
    'What constellation is visible now?',
    'Tell me about Venus tonight',
  ];
  static const Map<String, String> _responses = {
    'Where is Mars tonight?':
        'According to Ujjain Siddhanta, Mars currently western sky, near the Rohini Nakshatra.',
    'When is the next solar eclipse?':
        'The next solar eclipse will occur on October 25, 2024, visible from the Indian subcontinent.',
    'Show me Jupiter\'s position':
        'Jupiter is currently in the eastern sky, positioned in the Pushya Nakshatra constellation.',
    'What constellation is visible now?':
        'Orion constellation is prominently visible in the southern sky.',
    'Tell me about Venus tonight':
        'Venus is shining brightly in the western sky right after sunset.',
  };

  String _currentQuestion = _questions.first;
  String _displayedText = _responses[_questions.first]!;
  bool _listening = false;
  Timer? _typingTimer;
  int _charIndex = 0;
  bool _typing = false;

  @override
  void dispose() {
    _typingTimer?.cancel();
    super.dispose();
  }

  void _startTyping() {
    _typingTimer?.cancel();
    final answer = _responses[_currentQuestion] ?? '';
    _charIndex = 0;
    _displayedText = '';
    _typing = true;
    _typingTimer = Timer.periodic(const Duration(milliseconds: 30), (timer) {
      if (_charIndex >= answer.length) {
        timer.cancel();
        setState(() => _typing = false);
      } else {
        setState(() {
          _displayedText += answer[_charIndex];
          _charIndex++;
        });
      }
    });
  }

  void _handleMic() {
    if (_listening) return;
    setState(() => _listening = true);
    Future.delayed(const Duration(seconds: 2), () {
      setState(() {
        _listening = false;
        _currentQuestion = (_questions.toList()..shuffle()).first;
        _startTyping();
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              colors: [kGold, kCopper],
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
            ),
          ),
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, color: kDeepNavy),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'AI Observation Guide',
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
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      _currentQuestion,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.08),
                        borderRadius: BorderRadius.circular(24),
                      ),
                      child: Text(_displayedText),
                    ),
                    const SizedBox(height: 16),
                    AspectRatio(
                      aspectRatio: 1,
                      child: CustomPaint(painter: _CompassPainter()),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton.icon(
                      onPressed: _handleMic,
                      icon: Icon(_listening ? Icons.stop : Icons.mic),
                      label: Text(_listening ? 'Listening...' : 'Tap to Speak'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: kGold,
                        foregroundColor: kDeepNavy,
                        minimumSize: const Size.fromHeight(54),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(32),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      children: _questions
                          .where((q) => q != _currentQuestion)
                          .map(
                            (q) => ActionChip(
                              label: Text(q),
                              onPressed: () {
                                setState(() {
                                  _currentQuestion = q;
                                  _startTyping();
                                });
                              },
                            ),
                          )
                          .toList(),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () =>
                                _showToast(context, 'Audio log saved!'),
                            icon: const Icon(Icons.save),
                            label: const Text('Save Audio Log'),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton.icon(
                            onPressed: widget.onViewSkyMap,
                            icon: const Icon(Icons.map),
                            label: const Text('View Sky Map'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.white,
                              foregroundColor: kDeepNavy,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CompassPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    final paint = Paint()
      ..color = kGold
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    for (double radius = size.shortestSide * 0.4; radius > 30; radius -= 30) {
      canvas.drawCircle(center, radius, paint);
    }
    canvas.drawLine(
      center,
      Offset(center.dx, center.dy - 80),
      paint..strokeWidth = 3,
    );
    canvas.drawCircle(center, 8, paint..style = PaintingStyle.fill);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

void _showToast(BuildContext context, String message) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
  );
}
