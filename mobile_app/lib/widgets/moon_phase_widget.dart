import 'package:flutter/material.dart';
import 'dart:math' as math;
import '../core/app_theme.dart';

/// Moon phase visualization widget
/// Shows a 2D representation of the moon phase based on phase angle
class MoonPhaseWidget extends StatelessWidget {
  final double phaseAngle; // 0-360 degrees
  final String phaseLabel;
  final double size;

  const MoonPhaseWidget({
    super.key,
    required this.phaseAngle,
    required this.phaseLabel,
    this.size = 200,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      height: size,
      width: double.infinity,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            AppColors.deepNavy.withOpacity(0.3),
            AppColors.deepNavy.withOpacity(0.8),
          ],
        ),
      ),
      child: Stack(
        children: [
          // Moon visualization
          Center(
            child: CustomPaint(
              size: Size(size, size),
              painter: MoonPhasePainter(phaseAngle: phaseAngle),
            ),
          ),
          // Phase label
          Positioned(
            top: 16,
            right: 16,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  'Phase View',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 1.2,
                    color: Colors.white.withOpacity(0.4),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  phaseLabel,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: AppColors.cyan,
                    fontFamily: 'monospace',
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class MoonPhasePainter extends CustomPainter {
  final double phaseAngle;

  MoonPhasePainter({required this.phaseAngle});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2 - 20;

    // Draw moon circle
    final moonPaint = Paint()
      ..color = Colors.white.withOpacity(0.9)
      ..style = PaintingStyle.fill;

    // Calculate illumination (0-1)
    final illumination = (1 + math.cos(math.pi * phaseAngle / 180)) / 2;

    // Draw full circle (moon)
    canvas.drawCircle(center, radius, moonPaint);

    // Draw shadow based on phase
    if (illumination < 1.0) {
      final shadowPaint = Paint()
        ..color = AppColors.deepNavy.withOpacity(0.95)
        ..style = PaintingStyle.fill;

      // Calculate shadow position
      final shadowOffset = (1 - illumination) * radius * 2;
      final shadowX = center.dx - shadowOffset * math.cos(phaseAngle * math.pi / 180);
      final shadowY = center.dy - shadowOffset * math.sin(phaseAngle * math.pi / 180);

      // Draw shadow ellipse
      final shadowRect = Rect.fromCircle(
        center: Offset(shadowX, shadowY),
        radius: radius * 0.8,
      );
      canvas.drawOval(shadowRect, shadowPaint);
    }

    // Draw craters (decorative)
    final craterPaint = Paint()
      ..color = Colors.white.withOpacity(0.3)
      ..style = PaintingStyle.fill;

    // Add some craters
    canvas.drawCircle(
      Offset(center.dx - radius * 0.3, center.dy - radius * 0.2),
      radius * 0.1,
      craterPaint,
    );
    canvas.drawCircle(
      Offset(center.dx + radius * 0.2, center.dy + radius * 0.3),
      radius * 0.08,
      craterPaint,
    );
    canvas.drawCircle(
      Offset(center.dx, center.dy - radius * 0.4),
      radius * 0.06,
      craterPaint,
    );
  }

  @override
  bool shouldRepaint(MoonPhasePainter oldDelegate) {
    return oldDelegate.phaseAngle != phaseAngle;
  }
}

