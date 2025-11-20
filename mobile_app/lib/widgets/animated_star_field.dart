import 'dart:math';

import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class AnimatedStarField extends StatefulWidget {
  const AnimatedStarField({super.key, this.starCount = 30});

  final int starCount;

  @override
  State<AnimatedStarField> createState() => _AnimatedStarFieldState();
}

class _AnimatedStarFieldState extends State<AnimatedStarField>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final List<_StarData> _stars;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 6),
    )..repeat();

    final rand = Random();
    _stars = List.generate(
      widget.starCount,
      (_) => _StarData(
        offset: Offset(rand.nextDouble(), rand.nextDouble()),
        delay: rand.nextDouble(),
      ),
    );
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
          painter: _StarPainter(progress: _controller.value, stars: _stars),
        );
      },
    );
  }
}

class _StarData {
  const _StarData({required this.offset, required this.delay});
  final Offset offset;
  final double delay;
}

class _StarPainter extends CustomPainter {
  const _StarPainter({required this.progress, required this.stars});

  final double progress;
  final List<_StarData> stars;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = kGold;
    for (final star in stars) {
      final pulse = (sin((progress + star.delay) * pi * 2) + 1) / 2;
      paint.color = kGold.withOpacity(0.2 + pulse * 0.8);
      final radius = 0.5 + pulse * 1.5;
      canvas.drawCircle(
        Offset(star.offset.dx * size.width, star.offset.dy * size.height),
        radius,
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _StarPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
