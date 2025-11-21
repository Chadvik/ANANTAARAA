import 'dart:math';
import 'package:flutter/material.dart';

class StarField extends StatefulWidget {
  const StarField({super.key});

  @override
  State<StarField> createState() => _StarFieldState();
}

class _StarFieldState extends State<StarField> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  final List<StarData> _stars = [];

  @override
  void initState() {
    super.initState();
    final random = Random();
    for (int i = 0; i < 40; i++) {
      _stars.add(StarData(
        x: random.nextDouble(),
        y: random.nextDouble(),
        size: random.nextDouble() * 2 + 1,
        opacity: random.nextDouble() * 0.5 + 0.2,
        duration: Duration(milliseconds: (random.nextDouble() * 3000 + 2000).round()),
        delay: Duration(milliseconds: (random.nextDouble() * 2000).round()),
      ));
    }
    _controller = AnimationController(
      duration: const Duration(seconds: 5),
      vsync: this,
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return CustomPaint(
          painter: StarFieldPainter(_stars, _controller.value),
          size: Size.infinite,
        );
      },
    );
  }
}

class StarData {
  final double x;
  final double y;
  final double size;
  final double opacity;
  final Duration duration;
  final Duration delay;

  StarData({
    required this.x,
    required this.y,
    required this.size,
    required this.opacity,
    required this.duration,
    required this.delay,
  });
}

class StarFieldPainter extends CustomPainter {
  final List<StarData> stars;
  final double animationValue;

  StarFieldPainter(this.stars, this.animationValue);

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.fill;

    for (final star in stars) {
      final twinkle = (sin(animationValue * 2 * pi + star.delay.inMilliseconds / 1000.0) + 1) / 2;
      final currentOpacity = star.opacity * (0.5 + twinkle * 0.5);

      paint.color = Colors.white.withOpacity(currentOpacity);
      canvas.drawCircle(
        Offset(star.x * size.width, star.y * size.height),
        star.size / 2,
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(StarFieldPainter oldDelegate) => true;
}

