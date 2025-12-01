import 'package:flutter/material.dart';
import 'dart:math' as math;
import 'dart:math';
import '../core/app_theme.dart';
import '../services/astronomical_calculator.dart';

/// Moon phase visualization widget
/// Shows a realistic 2D representation of the moon phase with craters and proper lighting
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
        borderRadius: BorderRadius.circular(24),
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Colors.black.withOpacity(0.2),
            Colors.transparent,
          ],
        ),
      ),
      child: Stack(
        children: [
          // Moon visualization
          Center(
            child: CustomPaint(
              size: Size(size, size),
              painter: RealisticMoonPainter(phaseInfo: phaseInfo),
            ),
          ),
          // Phase label - matching web app positioning and style
          Positioned(
            top: 16,
            right: 16,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  'PHASE VIEW',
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
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF06B6D4), // Cyan matching web app
                    fontFamily: 'monospace',
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  '${(phaseInfo.illuminationFraction * 100).toStringAsFixed(0)}% Lit',
                  style: TextStyle(
                    fontSize: 10,
                    fontFamily: 'monospace',
                    color: Colors.white.withOpacity(0.3),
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

/// Realistic moon painter with craters and accurate phase lighting
class RealisticMoonPainter extends CustomPainter {
  final MoonPhaseInfo phaseInfo;

  RealisticMoonPainter({required this.phaseInfo});

  @override
  void paint(Canvas canvas, Size size) {
    final double diameter = math.min(size.width, size.height) - 40;
    final center = Offset(size.width / 2, size.height / 2);
    final radius = diameter / 2;

    final double illumination = phaseInfo.illuminationFraction.clamp(0.0, 1.0);
    final double phaseAngle = phaseInfo.phaseAngle;

    // Handle edge cases
    if (illumination <= 0.01) {
      _drawNewMoon(canvas, center, radius);
      return;
    }

    if (illumination >= 0.99) {
      _drawFullMoon(canvas, center, radius);
      return;
    }

    // Draw realistic moon with proper phase
    _drawRealisticMoonPhase(canvas, center, radius, illumination, phaseAngle);
  }

  /// Draw new moon (all dark)
  void _drawNewMoon(Canvas canvas, Offset center, double radius) {
    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..color = AppColors.deepNavy.withOpacity(0.95)
        ..style = PaintingStyle.fill,
    );
    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = Colors.white.withOpacity(0.15),
    );
  }

  /// Draw full moon (all lit with craters)
  void _drawFullMoon(Canvas canvas, Offset center, double radius) {
    // Base moon sphere with realistic gradient
    final moonPaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.topLeft,
        radius: 1.2,
        colors: [
          Colors.white,
          const Color(0xFFE8E8E8),
          const Color(0xFFD0D0D0),
          const Color(0xFFB8B8B8),
        ],
        stops: const [0.0, 0.3, 0.6, 1.0],
      ).createShader(Rect.fromCircle(center: center, radius: radius));

    canvas.drawCircle(center, radius, moonPaint);
    
    // Add moon surface texture (craters)
    _drawMoonCraters(canvas, center, radius, 1.0); // Fully lit
    
    // Moon outline
    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = Colors.white.withOpacity(0.3),
    );
  }

  /// Draw moon with accurate phase lighting
  void _drawRealisticMoonPhase(
    Canvas canvas,
    Offset center,
    double radius,
    double illumination,
    double phaseAngle,
  ) {
    // Light direction: positive X = light from right (waxing), negative X = light from left (waning)
    final bool isWaxing = phaseAngle < 180;
    final double lightDirection = isWaxing ? 1.0 : -1.0;

    // Calculate terminator position for accurate phase visualization
    // This uses the geometric relationship for circular intersection
    // The goal: ensure that exactly (illumination * 100)% of the moon is lit
    //
    // Approach: Use the angle of the terminator line directly
    // The terminator forms an angle with the vertical, and the visible area
    // can be calculated from this angle using circular segment formulas
    double shiftDistance;
    
    // Convert illumination to angle-based calculation
    // For a circle, the area of a segment is: A = R² * (θ - sin(θ)) / 2
    // We solve for the angle that gives us the desired area ratio
    
    if (illumination <= 0.5) {
      // Crescent: visible area = illumination
      // Need large shift to create small visible area
      // Simple linear approximation for crescent phases
      final double ratio = illumination * 2.0; // Scale 0-0.5 to 0-1
      shiftDistance = radius * 2.0 * (1.0 - ratio * 0.85);
    } else {
      // Gibbous: visible area = illumination, dark area = 1 - illumination
      // Need small shift to create small dark area
      final double darkFraction = 1.0 - illumination; // e.g., 0.17 for 83% lit
      
      // For gibbous, use a formula that accurately represents small dark areas
      // When darkFraction is small, shift should be small
      // Use a polynomial approximation for better accuracy
      shiftDistance = radius * 2.0 * darkFraction * (1.0 + darkFraction * 0.5);
    }
    
    // Clamp to valid range
    shiftDistance = shiftDistance.clamp(0.01, radius * 1.99);

    // Create moon boundary
    final Path moonPath = Path()
      ..addOval(Rect.fromCircle(center: center, radius: radius));

    Path litPath;
    Path darkPath;

    if (illumination <= 0.5) {
      // Crescent phase: draw dark first, then add lit portion
      // Lit circle is shifted away from center
      final Offset litCircleCenter = Offset(
        center.dx + lightDirection * shiftDistance,
        center.dy,
      );
      final Path litCircle = Path()
        ..addOval(Rect.fromCircle(center: litCircleCenter, radius: radius));

      // Intersection = lit crescent
      litPath = Path.combine(PathOperation.intersect, moonPath, litCircle);
      // Dark = everything else
      darkPath = Path.combine(PathOperation.difference, moonPath, litPath);
    } else {
      // Gibbous phase: draw full moon first, then remove dark portion
      // Dark circle is shifted away from center
      final Offset darkCircleCenter = Offset(
        center.dx - lightDirection * shiftDistance,
        center.dy,
      );
      final Path darkCircle = Path()
        ..addOval(Rect.fromCircle(center: darkCircleCenter, radius: radius));

      // Intersection = dark crescent
      darkPath = Path.combine(PathOperation.intersect, moonPath, darkCircle);
      // Lit = everything else
      litPath = Path.combine(PathOperation.difference, moonPath, darkPath);
    }

    // Draw full moon base (all lit)
    final moonBasePaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.topLeft,
        radius: 1.2,
        colors: [
          Colors.white,
          const Color(0xFFE8E8E8),
          const Color(0xFFD0D0D0),
          const Color(0xFFB8B8B8),
        ],
        stops: const [0.0, 0.3, 0.6, 1.0],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    
    canvas.drawCircle(center, radius, moonBasePaint);

    // Draw moon craters on lit portion only
    _drawMoonCraters(canvas, center, radius, illumination);

    // Draw dark shadow portion
    final darkPaint = Paint()
      ..color = AppColors.deepNavy.withOpacity(0.95)
      ..style = PaintingStyle.fill;
    canvas.drawPath(darkPath, darkPaint);

    // Add subtle glow to lit edge (terminator)
    final glowPaint = Paint()
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4)
      ..color = Colors.white.withOpacity(0.2);
    canvas.drawPath(litPath, glowPaint);

    // Re-apply lit portion with craters for proper layering
    final litPaint = Paint()
      ..shader = RadialGradient(
        center: Alignment.topLeft,
        radius: 1.2,
        colors: [
          Colors.white,
          const Color(0xFFE8E8E8),
          const Color(0xFFD0D0D0),
        ],
        stops: const [0.0, 0.5, 1.0],
      ).createShader(Rect.fromCircle(center: center, radius: radius));
    canvas.drawPath(litPath, litPaint);

    // Moon outline
    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = Colors.white.withOpacity(0.25),
    );
  }

  /// Draw realistic moon craters for texture
  void _drawMoonCraters(Canvas canvas, Offset center, double radius, double illumination) {
    final Random rng = Random(42); // Seed for consistent crater positions
    
    // Only draw craters on lit portion
    // Scale crater visibility based on illumination position
    final double craterIntensity = illumination > 0.5 
        ? 1.0  // Full visibility for gibbous/full
        : illumination * 2.0; // Reduced for crescent

    // Large craters
    final List<Offset> largeCraters = [
      Offset(center.dx - radius * 0.3, center.dy - radius * 0.2),
      Offset(center.dx + radius * 0.25, center.dy + radius * 0.15),
      Offset(center.dx - radius * 0.15, center.dy + radius * 0.3),
      Offset(center.dx + radius * 0.2, center.dy - radius * 0.25),
    ];

    for (final craterCenter in largeCraters) {
      final double craterRadius = radius * (0.08 + rng.nextDouble() * 0.04);
      
      // Crater rim (darker)
      canvas.drawCircle(
        craterCenter,
        craterRadius,
        Paint()
          ..color = const Color(0xFFA0A0A0).withOpacity(0.4 * craterIntensity)
          ..style = PaintingStyle.fill,
      );
      
      // Crater shadow (darker inner edge)
      canvas.drawCircle(
        craterCenter,
        craterRadius * 0.7,
        Paint()
          ..color = const Color(0xFF808080).withOpacity(0.3 * craterIntensity)
          ..style = PaintingStyle.fill,
      );
      
      // Crater highlight (brighter edge)
      final highlightOffset = Offset(
        craterCenter.dx - craterRadius * 0.3,
        craterCenter.dy - craterRadius * 0.3,
      );
      canvas.drawCircle(
        highlightOffset,
        craterRadius * 0.3,
        Paint()
          ..color = Colors.white.withOpacity(0.2 * craterIntensity)
          ..style = PaintingStyle.fill,
      );
    }

    // Medium craters
    for (int i = 0; i < 12; i++) {
      final double angle = rng.nextDouble() * 2 * math.pi;
      final double distance = radius * (0.3 + rng.nextDouble() * 0.5);
      final Offset craterCenter = Offset(
        center.dx + math.cos(angle) * distance,
        center.dy + math.sin(angle) * distance,
      );
      final double craterRadius = radius * (0.04 + rng.nextDouble() * 0.03);

      canvas.drawCircle(
        craterCenter,
        craterRadius,
        Paint()
          ..color = const Color(0xFFB0B0B0).withOpacity(0.3 * craterIntensity)
          ..style = PaintingStyle.fill,
      );
    }

    // Small craters (surface texture)
    for (int i = 0; i < 30; i++) {
      final double angle = rng.nextDouble() * 2 * math.pi;
      final double distance = radius * (0.2 + rng.nextDouble() * 0.7);
      final Offset craterCenter = Offset(
        center.dx + math.cos(angle) * distance,
        center.dy + math.sin(angle) * distance,
      );
      final double craterRadius = radius * (0.01 + rng.nextDouble() * 0.02);

      canvas.drawCircle(
        craterCenter,
        craterRadius,
        Paint()
          ..color = const Color(0xFFC0C0C0).withOpacity(0.2 * craterIntensity)
          ..style = PaintingStyle.fill,
      );
    }
  }

  double toRad(double degrees) => degrees * math.pi / 180;

  @override
  bool shouldRepaint(RealisticMoonPainter oldDelegate) {
    return oldDelegate.phaseInfo.phaseAngle != phaseInfo.phaseAngle ||
        oldDelegate.phaseInfo.illuminationFraction != phaseInfo.illuminationFraction;
  }
}
