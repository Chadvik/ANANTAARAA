import 'package:flutter/material.dart';
import 'dart:math' as math;
import '../core/app_theme.dart';
import '../services/astronomical_calculator.dart';

/// Moon phase visualization widget
/// Shows a 2D representation of the moon phase based on phase angle
class MoonPhaseWidget extends StatelessWidget {
  final MoonPhaseInfo phaseInfo;
  final double size;

  const MoonPhaseWidget({
    super.key,
    required this.phaseInfo,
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
              painter: MoonPhasePainter(phaseInfo: phaseInfo),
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
                  phaseInfo.label,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: AppColors.cyan,
                    fontFamily: 'monospace',
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  '${(phaseInfo.illuminationFraction * 100).toStringAsFixed(0)}% lit',
                  style: TextStyle(
                    fontSize: 10,
                    color: Colors.white.withOpacity(0.6),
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
  final MoonPhaseInfo phaseInfo;

  MoonPhasePainter({required this.phaseInfo});

  @override
  void paint(Canvas canvas, Size size) {
    final double diameter = math.min(size.width, size.height) - 40;
    final center = Offset(size.width / 2, size.height / 2);
    final radius = diameter / 2;

    final moonBodyPaint = Paint()
      ..style = PaintingStyle.fill
      ..shader = RadialGradient(
        colors: [
          Colors.white,
          Colors.white.withOpacity(0.85),
          Colors.white.withOpacity(0.35),
        ],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    final darkPaint = Paint()
      ..color = AppColors.deepNavy.withOpacity(0.95)
      ..style = PaintingStyle.fill;

    // Base dark disc
    canvas.drawCircle(center, radius, darkPaint);

    final double illumination = phaseInfo.illuminationFraction.clamp(0.0, 1.0);
    final bool waxing = phaseInfo.isWaxing;

    if (illumination <= 0.01) {
      // essentially new moon
      return;
    }

    if (illumination >= 0.99) {
      canvas.drawCircle(center, radius, moonBodyPaint);
      canvas.drawCircle(
        center,
        radius,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5
          ..color = Colors.white.withOpacity(0.3),
      );
      return;
    }

    final double shift = (1 - illumination) * radius;
    final double direction = waxing ? 1 : -1;
    final Path moonPath = Path()
      ..addOval(Rect.fromCircle(center: center, radius: radius));

    final Offset litCenter =
        Offset(center.dx + direction * shift, center.dy);
    final Path litCircle = Path()
      ..addOval(Rect.fromCircle(center: litCenter, radius: radius));

    Path illuminatedPath;
    if (illumination <= 0.5) {
      illuminatedPath =
          Path.combine(PathOperation.intersect, moonPath, litCircle);
    } else {
      final Offset darkCenter =
          Offset(center.dx - direction * shift, center.dy);
      final Path darkCircle = Path()
        ..addOval(Rect.fromCircle(center: darkCenter, radius: radius));
      illuminatedPath =
          Path.combine(PathOperation.difference, moonPath, darkCircle);
    }

    final glowPaint = Paint()
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6)
      ..color = Colors.white.withOpacity(0.2);
    canvas.drawPath(illuminatedPath, glowPaint);
    canvas.drawPath(illuminatedPath, moonBodyPaint);

    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = Colors.white.withOpacity(0.2),
    );
  }

  @override
  bool shouldRepaint(MoonPhasePainter oldDelegate) {
    return oldDelegate.phaseInfo.phaseAngle != phaseInfo.phaseAngle ||
        oldDelegate.phaseInfo.illuminationFraction !=
            phaseInfo.illuminationFraction;
  }
}

