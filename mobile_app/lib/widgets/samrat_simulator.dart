import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:vector_math/vector_math_64.dart' as vm;

/// 3D Simulation Widget for Samrat Yantra
/// Converts the Three.js simulation to native Flutter rendering
class SamratSimulator extends StatefulWidget {
  final double solarTime; // 4-20 hours
  final double declination; // Solar declination in radians
  final bool isPlaying;
  final ValueChanged<double>? onTimeChanged;
  final Function(bool)? onPlayingChanged;

  const SamratSimulator({
    super.key,
    this.solarTime = 9.0,
    this.declination = 0.0,
    this.isPlaying = false,
    this.onTimeChanged,
    this.onPlayingChanged,
  });

  @override
  State<SamratSimulator> createState() => _SamratSimulatorState();
}

class _SamratSimulatorState extends State<SamratSimulator>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _timeAnimation;
  
  // Camera state - Match Three.js initial position: (90, 60, 100) looking at (0, 15, 0)
  // Distance from target: sqrt(90^2 + (60-15)^2 + 100^2) ≈ 140
  double _cameraDistance = 140.0;
  // Calculate angles from position relative to target (0, 15, 0)
  // angleY = atan2(90, 100) ≈ 0.73, angleX = atan2(60-15, sqrt(90^2+100^2)) ≈ 0.25
  double _cameraAngleX = 0.25;
  double _cameraAngleY = 0.73;
  Offset _lastFocalPoint = Offset.zero;
  double _lastScale = 1.0;
  
  // Constants from original JS
  static const double latitude = 26.9239 * math.pi / 180; // Jaipur
  static const double feet = 0.3048;
  static const double gnomonHeight = 74 * feet;
  static const double gnomonWidth = 10 * feet;
  static const double quadrantWidth = 10 * feet;
  static const double plinthRise = 2 * feet;
  
  late final double styleLength;
  late final double baseLength;
  late final double quadrantRadius;

  @override
  void initState() {
    super.initState();
    
    // Calculate dimensions - Match original exactly
    styleLength = gnomonHeight / math.sin(latitude);
    baseLength = math.sqrt(styleLength * styleLength - gnomonHeight * gnomonHeight);
    quadrantRadius = gnomonHeight / (2 * math.sin(latitude));
    
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 20),
    );
    
    _timeAnimation = Tween<double>(begin: 5.5, end: 18.5).animate(
      CurvedAnimation(parent: _animationController, curve: Curves.linear),
    );
    
    _timeAnimation.addListener(() {
      if (widget.isPlaying && widget.onTimeChanged != null) {
        widget.onTimeChanged!(_timeAnimation.value);
      }
      setState(() {});
    });
    
    // Sync animation with current time
    final progress = ((widget.solarTime - 5.5) / (18.5 - 5.5)).clamp(0.0, 1.0);
    _animationController.value = progress;
    
    if (widget.isPlaying) {
      _animationController.repeat();
    }
  }

  @override
  void didUpdateWidget(SamratSimulator oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isPlaying != oldWidget.isPlaying) {
      if (widget.isPlaying) {
        // Sync animation with current time before starting
        final progress = ((widget.solarTime - 5.5) / (18.5 - 5.5)).clamp(0.0, 1.0);
        _animationController.value = progress;
        _animationController.repeat();
      } else {
        _animationController.stop();
      }
    }
    if (!widget.isPlaying && widget.solarTime != oldWidget.solarTime) {
      // Sync animation when time changes manually
      final progress = ((widget.solarTime - 5.5) / (18.5 - 5.5)).clamp(0.0, 1.0);
      _animationController.value = progress;
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  double get currentTime => widget.isPlaying 
      ? _timeAnimation.value 
      : widget.solarTime;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onScaleStart: (details) {
        _lastFocalPoint = details.focalPoint;
        _lastScale = 1.0;
      },
      onScaleUpdate: (details) {
        setState(() {
          // Handle rotation (panning) - single finger drag
          if (details.pointerCount == 1) {
            final delta = details.focalPoint - _lastFocalPoint;
            _cameraAngleY += delta.dx * 0.01;
            _cameraAngleX = (_cameraAngleX - delta.dy * 0.01)
                .clamp(-math.pi / 2 + 0.1, math.pi / 2 - 0.1);
          }
          
          // Handle zoom (pinch) - two finger scale
          if (details.pointerCount == 2) {
            final scaleChange = details.scale / _lastScale;
            _cameraDistance = (_cameraDistance / scaleChange)
                .clamp(20.0, 300.0);
          }
          
          _lastFocalPoint = details.focalPoint;
          _lastScale = details.scale;
        });
      },
      onScaleEnd: (_) {
        _lastScale = 1.0;
      },
      child: LayoutBuilder(
        builder: (context, constraints) {
          return CustomPaint(
            size: Size(constraints.maxWidth, constraints.maxHeight),
            painter: _SamratPainter(
              solarTime: currentTime,
              declination: widget.declination,
              cameraDistance: _cameraDistance,
              cameraAngleX: _cameraAngleX,
              cameraAngleY: _cameraAngleY,
              dimensions: _YantraDimensions(
                latitude: latitude,
                gnomonHeight: gnomonHeight,
                gnomonWidth: gnomonWidth,
                quadrantWidth: quadrantWidth,
                plinthRise: plinthRise,
                styleLength: styleLength,
                baseLength: baseLength,
                quadrantRadius: quadrantRadius,
              ),
            ),
            // Child is not rendered by CustomPaint, but we keep it for layout
            child: Container(
              width: constraints.maxWidth,
              height: constraints.maxHeight,
              color: Colors.transparent, // Background drawn in paint method
            ),
          );
        },
      ),
    );
  }
}

class _YantraDimensions {
  final double latitude;
  final double gnomonHeight;
  final double gnomonWidth;
  final double quadrantWidth;
  final double plinthRise;
  final double styleLength;
  final double baseLength;
  final double quadrantRadius;

  _YantraDimensions({
    required this.latitude,
    required this.gnomonHeight,
    required this.gnomonWidth,
    required this.quadrantWidth,
    required this.plinthRise,
    required this.styleLength,
    required this.baseLength,
    required this.quadrantRadius,
  });
}

class _SamratPainter extends CustomPainter {
  final double solarTime;
  final double declination;
  final double cameraDistance;
  final double cameraAngleX;
  final double cameraAngleY;
  final _YantraDimensions dimensions;

  _SamratPainter({
    required this.solarTime,
    required this.declination,
    required this.cameraDistance,
    required this.cameraAngleX,
    required this.cameraAngleY,
    required this.dimensions,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (size.width == 0 || size.height == 0) {
      return;
    }
    
    // Draw background gradient manually since CustomPaint doesn't draw child
    final bgPaint = Paint()
      ..shader = RadialGradient(
        center: const Alignment(0, -0.3),
        radius: 1.2,
        colors: [
          const Color(0xFF1b2742),
          const Color(0xFF03040a),
        ],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), bgPaint);
    
    final center = Offset(size.width / 2, size.height / 2);
    
    // Setup camera - Match Three.js exactly
    // Original: camera.position.set(90, 60, 100); controls.target.set(0, 15, 0)
    // Use spherical coordinates relative to target
    final cameraX = cameraDistance * math.sin(cameraAngleY) * math.cos(cameraAngleX);
    final cameraY = cameraDistance * math.sin(cameraAngleX) + 15; // Target Y offset
    final cameraZ = cameraDistance * math.cos(cameraAngleY) * math.cos(cameraAngleX);
    
    final cameraPos = vm.Vector3(cameraX, cameraY, cameraZ);
    
    // Target is at (0, 15, 0) as per original
    final target = vm.Vector3(0, 15, 0);
    final up = vm.Vector3(0, 1, 0);
    
    // Calculate sun position
    final sunPos = _calculateSunPosition(solarTime, declination);
    
    // Calculate proper scale based on camera distance and FOV
    // Original uses FOV 50, so we match that
    final scale = math.min(size.width, size.height) / 300;
    
    // Draw ground
    _drawGround(canvas, size, center, scale, cameraPos, target, up);
    
    // Draw yantra
    _drawYantra(canvas, size, center, scale, cameraPos, target, up);
    
    // Draw sun
    _drawSun(canvas, size, center, scale, sunPos, cameraPos, target, up);
  }
  

  vm.Vector3 _calculateSunPosition(double time, double decl) {
    final hourAngle = -((time - 12) * 15) * math.pi / 180;
    
    final sinAlt = math.sin(dimensions.latitude) * math.sin(decl) +
        math.cos(dimensions.latitude) * math.cos(decl) * math.cos(hourAngle);
    final altitude = math.asin(sinAlt.clamp(-1.0, 1.0));
    
    final cosAlt = math.cos(altitude);
    
    final sinAz = (math.cos(decl) * math.sin(hourAngle)) / math.max(0.0001, cosAlt);
    final cosAz = (math.sin(decl) - math.sin(altitude) * math.sin(dimensions.latitude)) /
        (math.max(0.0001, cosAlt) * math.cos(dimensions.latitude));
    
    final azimuth = math.atan2(sinAz, cosAz);
    
    const radius = 200.0;
    return vm.Vector3(
      radius * math.sin(azimuth) * cosAlt,
      radius * math.sin(altitude),
      radius * math.cos(azimuth) * cosAlt,
    );
  }

  Offset _project3D(vm.Vector3 point, vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up, Size size) {
    // Simplified perspective projection
    final forward = (target - cameraPos);
    if (forward.length < 0.001) {
      print('⚠️ Camera at target position!');
      return Offset(size.width / 2, size.height / 2);
    }
    final forwardNorm = forward.normalized();
    
    // Calculate right and up vectors
    final right = forwardNorm.cross(up);
    final rightNorm = right.length > 0.001 ? right.normalized() : vm.Vector3(1, 0, 0);
    final cameraUp = rightNorm.cross(forwardNorm).normalized();
    
    // Vector from camera to point
    final toPoint = point - cameraPos;
    
    // Project onto camera basis
    final x = toPoint.dot(rightNorm);
    final y = toPoint.dot(cameraUp);
    final z = toPoint.dot(forwardNorm);
    
    if (z <= 0.1) {
      return Offset(-1000, -1000); // Behind camera
    }
    
    // Perspective projection - Match Three.js FOV 50
    const fov = 50.0 * math.pi / 180;
    final projScale = size.height / (2 * math.tan(fov / 2));
    
    final projectedX = size.width / 2 + x * projScale / z;
    final projectedY = size.height / 2 - y * projScale / z;
    
    return Offset(projectedX, projectedY);
  }

  void _drawGround(Canvas canvas, Size size, Offset center, double scale,
      vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up) {
    // Match original: Two circles - ground (300 radius) and plaza (150 radius)
    // Ground at y=0, plaza at y=0.05
    
    // Draw outer ground circle (radius 300)
    final groundRadius = 300.0;
    final groundCenter = vm.Vector3(0, 0, 0);
    final groundProjected = _project3D(groundCenter, cameraPos, target, up, size);
    
    if (groundProjected.dx < -1000) {
      return;
    }
    
    final groundPaint = Paint()
      ..color = const Color(0xFF2b2218)
      ..style = PaintingStyle.fill;
    
    canvas.drawCircle(groundProjected, groundRadius * scale, groundPaint);
    
    // Draw inner plaza circle (radius 150, slightly raised)
    final plazaRadius = 150.0;
    final plazaCenter = vm.Vector3(0, 0.05, 0);
    final plazaProjected = _project3D(plazaCenter, cameraPos, target, up, size);
    
    if (plazaProjected.dx > -1000) {
      final plazaPaint = Paint()
        ..color = const Color(0xFF403023)
        ..style = PaintingStyle.fill;
      
      canvas.drawCircle(plazaProjected, plazaRadius * scale, plazaPaint);
    }
  }

  void _drawYantra(Canvas canvas, Size size, Offset center, double scale,
      vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up) {
    // Draw podium
    _drawPodium(canvas, size, scale, cameraPos, target, up);
    
    // Draw gnomon
    _drawGnomon(canvas, size, scale, cameraPos, target, up);
    
    // Draw quadrants
    _drawQuadrant(canvas, size, scale, cameraPos, target, up, false);
    _drawQuadrant(canvas, size, scale, cameraPos, target, up, true);
  }

  void _drawPodium(Canvas canvas, Size size, double scale,
      vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up) {
    // Match original: BoxGeometry positioned at (0, plinthRise/2, 0)
    final podiumHeight = dimensions.plinthRise;
    final podiumWidth = dimensions.baseLength * 2.0;
    final podiumDepth = dimensions.baseLength * 2.5;
    
    // Create box corners - positioned at y = plinthRise/2 (center of box)
    final halfHeight = podiumHeight / 2;
    final corners = [
      // Top face
      vm.Vector3(-podiumWidth / 2, halfHeight, -podiumDepth / 2),
      vm.Vector3(podiumWidth / 2, halfHeight, -podiumDepth / 2),
      vm.Vector3(podiumWidth / 2, halfHeight, podiumDepth / 2),
      vm.Vector3(-podiumWidth / 2, halfHeight, podiumDepth / 2),
      // Bottom face
      vm.Vector3(-podiumWidth / 2, -halfHeight, -podiumDepth / 2),
      vm.Vector3(podiumWidth / 2, -halfHeight, -podiumDepth / 2),
      vm.Vector3(podiumWidth / 2, -halfHeight, podiumDepth / 2),
      vm.Vector3(-podiumWidth / 2, -halfHeight, podiumDepth / 2),
    ];
    
    final projected = corners.map((p) => _project3D(p, cameraPos, target, up, size)).toList();
    
    final paint = Paint()
      ..color = const Color(0xFFa65e3a)
      ..style = PaintingStyle.fill;
    
    // Draw all 6 faces of the box
    // Top
    _drawQuad(canvas, [projected[0], projected[1], projected[2], projected[3]], paint);
    // Bottom
    _drawQuad(canvas, [projected[4], projected[7], projected[6], projected[5]], paint);
    // Front
    _drawQuad(canvas, [projected[0], projected[4], projected[5], projected[1]], paint);
    // Back
    _drawQuad(canvas, [projected[3], projected[2], projected[6], projected[7]], paint);
    // Left
    _drawQuad(canvas, [projected[0], projected[3], projected[7], projected[4]], paint);
    // Right
    _drawQuad(canvas, [projected[1], projected[5], projected[6], projected[2]], paint);
  }

  void _drawGnomon(Canvas canvas, Size size, double scale,
      vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up) {
    final B = dimensions.baseLength;
    final H = dimensions.gnomonHeight;
    final W = dimensions.gnomonWidth;
    final plinthRise = dimensions.plinthRise;
    
    // Match original exactly: Shape is right triangle, extruded along Z, rotated 90° around Y
    // Original shape: moveTo(-B/2, 0), lineTo(B/2, 0), lineTo(B/2, H), closePath()
    // This creates a right triangle with base from -B/2 to B/2, height H, only right side vertical
    // Extruded with depth W, translated to -W/2, then rotated Y=90°
    // After rotation: triangle faces along X axis, base along Z, height along Y
    
    // World space points after rotation and translation:
    // The triangle's base is along Z axis, height along Y axis
    final wallPoints = [
      // Front face (at x = -W/2 after rotation)
      vm.Vector3(-W / 2, plinthRise, -B / 2), // Bottom left corner
      vm.Vector3(-W / 2, plinthRise, B / 2), // Bottom right corner  
      vm.Vector3(-W / 2, plinthRise + H, B / 2), // Top right corner (only right side goes up)
      // Back face (at x = W/2)
      vm.Vector3(W / 2, plinthRise, -B / 2), // Bottom left
      vm.Vector3(W / 2, plinthRise, B / 2), // Bottom right
      vm.Vector3(W / 2, plinthRise + H, B / 2), // Top right
    ];
    
    final projected = wallPoints.map((p) => _project3D(p, cameraPos, target, up, size)).toList();
    
    final paint = Paint()
      ..color = const Color(0xFFf4ead4)
      ..style = PaintingStyle.fill;
    
    // Draw front triangle face (right triangle)
    _drawTriangle(canvas, [projected[0], projected[1], projected[2]], paint);
    // Draw back triangle face
    _drawTriangle(canvas, [projected[3], projected[5], projected[4]], paint);
    // Draw connecting edges (left edge, right edge, bottom edge)
    _drawQuad(canvas, [projected[0], projected[3], projected[4], projected[1]], paint); // Bottom
    _drawQuad(canvas, [projected[1], projected[4], projected[5], projected[2]], paint); // Right side
    _drawQuad(canvas, [projected[0], projected[2], projected[5], projected[3]], paint); // Top (diagonal)
    
    // Draw style (stair run) - Match original exactly
    // Original: BoxGeometry(W*0.6, 0.8, styleLength)
    // rotation.x = latitude, position.set(0, plinthRise, -B/2), translateZ(styleLength/2)
    final styleWidth = W * 0.6;
    final styleLen = dimensions.styleLength;
    
    // Calculate style direction
    final styleBasePos = vm.Vector3(0, plinthRise, -B / 2);
    // Direction vector along the style (tilted by latitude)
    final styleDir = vm.Vector3(
      0,
      math.cos(dimensions.latitude),
      -math.sin(dimensions.latitude),
    );
    
    // Create style box corners (simplified as a line for now)
    final styleStart = styleBasePos;
    final styleEnd = styleBasePos + styleDir * styleLen;
    
    final stylePaint = Paint()
      ..color = const Color(0xFFa65e3a)
      ..strokeWidth = styleWidth * scale
      ..style = PaintingStyle.stroke;
    
    final styleStartProj = _project3D(styleStart, cameraPos, target, up, size);
    final styleEndProj = _project3D(styleEnd, cameraPos, target, up, size);
    
    if (styleStartProj.dx > -1000 && styleEndProj.dx > -1000) {
      canvas.drawLine(styleStartProj, styleEndProj, stylePaint);
    }
  }

  void _drawQuadrant(Canvas canvas, Size size, double scale,
      vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up, bool isRightWing) {
    final R = dimensions.quadrantRadius;
    final W = dimensions.quadrantWidth;
    final H = dimensions.gnomonHeight;
    final plinthRise = dimensions.plinthRise;
    final B = dimensions.baseLength;
    
    // Match original exactly
    final basePointOffset = B * 0.2;
    final centerOffsetX = isRightWing ? -basePointOffset : basePointOffset;
    
    final baseAngle = -math.pi / 2;
    final startAngle = isRightWing ? baseAngle : -math.pi;
    final endAngle = isRightWing ? 0 : baseAngle;
    
    final centerY = plinthRise + H * 0.5;
    
    // Calculate tilt to make quadrant plane perpendicular to gnomon's hypotenuse
    // The gnomon wall is a right triangle. After Y rotation of 90°, the hypotenuse
    // lies in the Y-Z plane. The hypotenuse direction vector is (0, H, B).
    //
    // For the quadrant plane to be perpendicular to the hypotenuse:
    //   The quadrant plane's normal should be parallel to the hypotenuse direction
    //   After X rotation by 'tilt', the quadrant's Z-axis (normal direction) becomes:
    //     (0, sin(tilt), cos(tilt))
    //   We want this to match the hypotenuse direction: (0, H/√(H²+B²), B/√(H²+B²))
    //   Therefore: sin(tilt) = H/√(H²+B²) and cos(tilt) = B/√(H²+B²)
    //   So: tilt = atan(H/B) = latitude
    //
    // However, the original code uses (π/2) - latitude. This suggests the quadrant
    // plane itself (not its normal) should be perpendicular. Let me verify:
    //   If the plane is perpendicular, a vector in the plane should be perpendicular
    //   to the hypotenuse direction. The quadrant's Y-axis (in the plane) after
    //   X rotation becomes: (0, cos(tilt), -sin(tilt))
    //   Dot product with hypotenuse (0, H, B): H*cos(tilt) - B*sin(tilt) = 0
    //   H*cos(tilt) = B*sin(tilt)
    //   tan(tilt) = H/B = tan(latitude)
    //   tilt = latitude
    //
    // But the original uses (π/2) - latitude. This means the quadrant is rotated
    // so that its plane is at 90° - latitude from horizontal, making it perpendicular
    // to a direction at latitude angle. Since the hypotenuse is at latitude angle,
    // (π/2) - latitude makes the plane perpendicular to it.
    //
    // Actually, I think the correct interpretation is:
    //   The quadrant plane should be perpendicular to the hypotenuse
    //   The hypotenuse makes angle 'latitude' with horizontal
    //   A plane perpendicular to this would be at angle (π/2) - latitude from horizontal
    //   So tilt = (π/2) - latitude is correct
    
    // Calculate based on actual hypotenuse direction for precision
    final hypotenuseAngle = math.atan2(H, B); // This equals latitude
    // For plane perpendicular to hypotenuse: tilt = (π/2) - hypotenuseAngle
    final tilt = (math.pi / 2) - hypotenuseAngle;
    
    final segments = 64; // Match original
    final outerRadius = R;
    final innerRadius = R - W;
    final depth = W * 0.8;
    final halfDepth = depth / 2;
    
    final paint = Paint()
      ..color = const Color(0xFFfffcf5)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3 * scale;
    
    // Also draw filled area for better visibility
    final fillPaint = Paint()
      ..color = const Color(0x40fffcf5)
      ..style = PaintingStyle.fill;
    
    // Collect points for filled area
    final outerPoints = <Offset>[];
    final innerPoints = <Offset>[];
    
    // Draw outer arc
    for (int i = 0; i <= segments; i++) {
      final angle = startAngle + (endAngle - startAngle) * (i / segments);
      
      // Local coordinates in XY plane
      final localP = vm.Vector3(
        centerOffsetX + outerRadius * math.cos(angle),
        outerRadius * math.sin(angle),
        halfDepth,
      );
      
      // Rotate around X axis by tilt angle
      final worldP = vm.Vector3(
        localP.x,
        localP.y * math.cos(tilt) - localP.z * math.sin(tilt),
        localP.y * math.sin(tilt) + localP.z * math.cos(tilt),
      ) + vm.Vector3(0, centerY, -W * 0.4); // Match original translate
      
      final proj = _project3D(worldP, cameraPos, target, up, size);
      
      if (proj.dx > -1000) {
        outerPoints.add(proj);
        if (i > 0) {
          canvas.drawLine(outerPoints[i - 1], proj, paint);
        }
      }
    }
    
    // Draw inner arc
    for (int i = 0; i <= segments; i++) {
      final angle = startAngle + (endAngle - startAngle) * (i / segments);
      
      final localP = vm.Vector3(
        centerOffsetX + innerRadius * math.cos(angle),
        innerRadius * math.sin(angle),
        halfDepth,
      );
      
      final worldP = vm.Vector3(
        localP.x,
        localP.y * math.cos(tilt) - localP.z * math.sin(tilt),
        localP.y * math.sin(tilt) + localP.z * math.cos(tilt),
      ) + vm.Vector3(0, centerY, -W * 0.4);
      
      final proj = _project3D(worldP, cameraPos, target, up, size);
      
      if (proj.dx > -1000) {
        innerPoints.add(proj);
        if (i > 0) {
          canvas.drawLine(innerPoints[i - 1], proj, paint);
        }
      }
    }
    
    // Draw filled area between arcs
    if (outerPoints.length > 1 && innerPoints.length > 1) {
      final fillPath = Path();
      fillPath.moveTo(outerPoints[0].dx, outerPoints[0].dy);
      for (int i = 1; i < outerPoints.length; i++) {
        fillPath.lineTo(outerPoints[i].dx, outerPoints[i].dy);
      }
      for (int i = innerPoints.length - 1; i >= 0; i--) {
        fillPath.lineTo(innerPoints[i].dx, innerPoints[i].dy);
      }
      fillPath.close();
      canvas.drawPath(fillPath, fillPaint);
    }
    
    // Draw buttress support - Match original
    final horizonAngle = isRightWing ? 0 : -math.pi;
    final supportRadius = R - W / 2;
    final buttressH = centerY;
    final buttressW = W * 0.6;
    
    final buttressLocalX = centerOffsetX + supportRadius * math.cos(horizonAngle);
    final buttressLocalY = supportRadius * math.sin(horizonAngle) - buttressH * 0.5;
    
    final buttressLocal = vm.Vector3(buttressLocalX, buttressLocalY, W * 0.6);
    
    // Transform to world space (with tilt)
    final buttressWorld = vm.Vector3(
      buttressLocal.x,
      buttressLocal.y * math.cos(tilt) - buttressLocal.z * math.sin(tilt),
      buttressLocal.y * math.sin(tilt) + buttressLocal.z * math.cos(tilt),
    ) + vm.Vector3(0, centerY, 0);
    
    // Draw buttress as a simple box representation
    final buttressPaint = Paint()
      ..color = const Color(0xFFa65e3a)
      ..style = PaintingStyle.fill;
    
    final buttressProj = _project3D(buttressWorld, cameraPos, target, up, size);
    if (buttressProj.dx > -1000) {
      canvas.drawRect(
        Rect.fromCenter(
          center: buttressProj,
          width: buttressW * scale,
          height: buttressH * scale,
        ),
        buttressPaint,
      );
    }
  }

  void _drawSun(Canvas canvas, Size size, Offset center, double scale,
      vm.Vector3 sunPos, vm.Vector3 cameraPos, vm.Vector3 target, vm.Vector3 up) {
    final sunProj = _project3D(sunPos, cameraPos, target, up, size);
    
    if (sunProj.dx < -1000) {
      return;
    }
    
    // Sun glow (outer)
    final glowPaint = Paint()
      ..color = const Color(0x40ffe8ae)
      ..style = PaintingStyle.fill;
    
    canvas.drawCircle(sunProj, 16 * scale, glowPaint);
    
    // Sun core
    final paint = Paint()
      ..color = const Color(0xFFffe8ae)
      ..style = PaintingStyle.fill;
    
    canvas.drawCircle(sunProj, 8 * scale, paint);
  }

  void _drawQuad(Canvas canvas, List<Offset> points, Paint paint) {
    if (points.length < 4) return;
    final path = Path()
      ..moveTo(points[0].dx, points[0].dy)
      ..lineTo(points[1].dx, points[1].dy)
      ..lineTo(points[2].dx, points[2].dy)
      ..lineTo(points[3].dx, points[3].dy)
      ..close();
    canvas.drawPath(path, paint);
  }

  void _drawTriangle(Canvas canvas, List<Offset> points, Paint paint) {
    if (points.length < 3) return;
    final path = Path()
      ..moveTo(points[0].dx, points[0].dy)
      ..lineTo(points[1].dx, points[1].dy)
      ..lineTo(points[2].dx, points[2].dy)
      ..close();
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(_SamratPainter oldDelegate) {
    return oldDelegate.solarTime != solarTime ||
        oldDelegate.declination != declination ||
        oldDelegate.cameraDistance != cameraDistance ||
        oldDelegate.cameraAngleX != cameraAngleX ||
        oldDelegate.cameraAngleY != cameraAngleY;
  }
}


