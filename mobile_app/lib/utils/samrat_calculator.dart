import 'dart:math' as math;

class SamratYantraCalculator {
  // Calculate all dimensions for Samrat Yantra
  static Map<String, dynamic> calculateDimensions({
    required double latitudeDeg,
    required double gnomonHeight,
    double? dialRadius,
  }) {
    final phi = latitudeDeg * math.pi / 180;
    
    // 1. GNOMON DIMENSIONS
    final H = gnomonHeight;
    final base = H / math.tan(phi);
    final hyp = H / math.sin(phi);
    
    final gnomon = {
      'tiltAngleDeg': latitudeDeg,
      'height': (H * 1000).round() / 1000,
      'baseLength': (base * 1000).round() / 1000,
      'hypotenuseLength': (hyp * 1000).round() / 1000,
    };
    
    // 2. QUADRANT / DIAL DIMENSIONS
    final dialTilt = 90 - latitudeDeg;
    final R = dialRadius ?? (H / (2 * math.sin(phi))); // Use provided or calculate
    
    final quadrant = {
      'dialTiltDeg': (dialTilt * 1000).round() / 1000,
      'dialRadius': (R * 1000).round() / 1000,
      'hourLineAngleSpacingDeg': 15.0,
    };
    
    // 3. HOUR LINE COORDINATES
    final hourLines = <String, Map<String, double>>{};
    for (int h = -6; h <= 6; h++) {
      final hourAngleDeg = 15.0 * h;
      final H_rad = hourAngleDeg * math.pi / 180;
      final x = R * math.sin(H_rad);
      final y = R * math.cos(H_rad);
      hourLines['${h >= 0 ? '+' : ''}${h}h_from_noon'] = {
        'hourAngleDeg': hourAngleDeg,
        'xCoord': (x * 1000).round() / 1000,
        'yCoord': (y * 1000).round() / 1000,
      };
    }
    
    // 4. DIAL CURVATURE
    final curvature = {
      'curveRadius': (R * 1000).round() / 1000,
      'curveEquation': 'x² + y² = R²',
    };
    
    return {
      'INPUTS': {
        'latitudeDeg': latitudeDeg,
        'gnomonHeight': gnomonHeight,
        'dialRadius': R,
      },
      'GNOMON_DIMENSIONS': gnomon,
      'QUADRANT_DIMENSIONS': quadrant,
      'HOUR_LINE_COORDINATES': hourLines,
      'CURVATURE': curvature,
    };
  }
  
  // Calculate local time from solar time
  static double calculateLocalTime({
    required double solarTime,
    required double longitudeDeg,
    required int dayOfYear,
  }) {
    // Calculate Equation of Time (EoT) in minutes
    final B = (360 / 365) * (dayOfYear - 81);
    final B_rad = B * math.pi / 180;
    final eot = 9.87 * math.sin(2 * B_rad) -
                7.53 * math.cos(B_rad) -
                1.5 * math.sin(B_rad);
    
    // Longitude correction (IST uses 82.5°E as standard meridian)
    const standardMeridian = 82.5; // IST standard meridian
    final longitudeCorrection = (longitudeDeg - standardMeridian) * 4; // minutes
    
    // Local Standard Time = Solar Time - EoT correction + Longitude correction
    final timeCorrection = (-eot + longitudeCorrection) / 60; // convert to hours
    var localStandardTime = solarTime + timeCorrection;
    
    // Normalize to 0-24 range
    while (localStandardTime < 0) localStandardTime += 24;
    while (localStandardTime >= 24) localStandardTime -= 24;
    
    return localStandardTime;
  }
  
  // Calculate solar time from shadow position on the dial
  static double calculateSolarTimeFromShadow(double shadowAngleDeg) {
    // Shadow angle is measured from the noon line (0° at noon)
    // Hour angle = shadow angle (in equatorial plane)
    return 12 + (shadowAngleDeg / 15); // 15 degrees per hour
  }
  
  // Get default dimensions for Jaipur (26.9239°N)
  static Map<String, dynamic> getDefaultDimensions() {
    const latitudeDeg = 26.9239;
    const gnomonHeightFeet = 74.0;
    const gnomonHeightMeters = gnomonHeightFeet * 0.3048;
    
    return calculateDimensions(
      latitudeDeg: latitudeDeg,
      gnomonHeight: gnomonHeightMeters,
    );
  }
}

