import 'dart:math' as math;
import '../models/calendar_date_model.dart';

/// Astronomical calculator for Hindu calendar calculations
/// Ported from JavaScript implementation in web app
class AstronomicalCalculator {
  static const double j2000 = 2451545.0;

  /// Convert degrees to radians
  static double toRad(double degrees) => degrees * math.pi / 180;

  /// Normalize angle to 0-360 range
  static double fixAngle(double angle) {
    double normalized = angle % 360;
    if (normalized < 0) normalized += 360;
    return normalized;
  }

  /// Calculate Julian Date for UTC
  static double julianDateUTC(int year, int month, int day) {
    if (month <= 2) {
      year -= 1;
      month += 12;
    }
    final A = (year / 100).floor();
    final B = 2 - A + (A / 4).floor();
    return (365.25 * (year + 4716)).floor() +
        (30.6001 * (month + 1)).floor() +
        day +
        B -
        1524.5;
  }

  /// Days since J2000 epoch
  static double daysSinceJ2000(double jd) => jd - j2000;

  /// Calculate Sun's ecliptic longitude
  static double sunEclipticLongitude(double jd) {
    final n = daysSinceJ2000(jd);
    final L = fixAngle(280.460 + 0.9856474 * n);
    final g = fixAngle(357.528 + 0.9856003 * n);
    return fixAngle(L + 1.915 * math.sin(toRad(g)) + 0.020 * math.sin(toRad(2 * g)));
  }

  /// Calculate Moon's ecliptic longitude
  static double moonEclipticLongitude(double jd) {
    final n = daysSinceJ2000(jd);
    final Lm = fixAngle(218.316 + 13.176396 * n);
    final Mm = fixAngle(134.963 + 13.064993 * n);
    final sunLon = sunEclipticLongitude(jd);
    return fixAngle(
      Lm +
          6.289 * math.sin(toRad(Mm)) +
          1.274 * math.sin(toRad(2 * (Lm - sunLon) - Mm)) +
          0.658 * math.sin(toRad(2 * (Lm - sunLon))) +
          0.214 * math.sin(toRad(2 * Mm)) -
          0.110 * math.sin(toRad(Lm)),
    );
  }

  /// Compute approximate Tithi for a given Julian Date
  static TithiData computeTithiApprox(double jd) {
    final sunLon = sunEclipticLongitude(jd);
    final moonLon = moonEclipticLongitude(jd);
    final diff = fixAngle(moonLon - sunLon);
    final tithiIndex = (diff / 12).floor();
    final tithiNumber = (tithiIndex % 30) + 1;

    const names = [
      "Pratipada",
      "Dvitiya",
      "Tritiya",
      "Chaturthi",
      "Panchami",
      "Shashthi",
      "Saptami",
      "Ashtami",
      "Navami",
      "Dashami",
      "Ekadashi",
      "Dwadashi",
      "Trayodashi",
      "Chaturdashi",
      "Purnima/Amavasya"
    ];
    final nameIndex = (tithiNumber - 1) % 15;

    return TithiData(number: tithiNumber, name: names[nameIndex]);
  }

  /// Compute approximate Nakshatra for a given Julian Date
  static String computeNakshatraApprox(double jd) {
    final moonLon = moonEclipticLongitude(jd);
    final idx = (moonLon / (360 / 27)).floor();

    const names = [
      "Ashwini",
      "Bharani",
      "Krittika",
      "Rohini",
      "Mrigashirsha",
      "Ardra",
      "Punarvasu",
      "Pushya",
      "Ashlesha",
      "Magha",
      "Purva Phalguni",
      "Uttara Phalguni",
      "Hasta",
      "Chitra",
      "Swati",
      "Vishakha",
      "Anuradha",
      "Jyeshtha",
      "Mula",
      "Purva Ashadha",
      "Uttara Ashadha",
      "Shravana",
      "Dhanishta",
      "Shatabhisha",
      "Purva Bhadrapada",
      "Uttara Bhadrapada",
      "Revati"
    ];

    return names[idx % 27];
  }

  /// Generate month grid for calendar display
  static List<CalendarDateModel> generateMonthGrid(int year, int month) {
    final firstDay = DateTime(year, month, 1).weekday;
    final daysInMonth = DateTime(year, month + 1, 0).day;
    final prevMonthDays = DateTime(year, month, 0).day;

    final grid = <CalendarDateModel>[];

    // Add previous month's trailing days
    final startDay = firstDay == 7 ? 0 : firstDay; // Convert Sunday from 7 to 0
    for (int i = startDay - 1; i >= 0; i--) {
      grid.add(CalendarDateModel(
        date: DateTime(year, month - 1, prevMonthDays - i),
        inMonth: false,
      ));
    }

    // Add current month's days
    for (int d = 1; d <= daysInMonth; d++) {
      final date = DateTime(year, month, d);
      final jd = julianDateUTC(year, month, d);
      final tithiData = computeTithiApprox(jd);

      grid.add(CalendarDateModel(
        date: date,
        inMonth: true,
        tithiData: tithiData,
      ));
    }

    // Add next month's leading days to complete the grid
    final remainingDays = 7 - (grid.length % 7);
    if (remainingDays < 7) {
      for (int d = 1; d <= remainingDays; d++) {
        grid.add(CalendarDateModel(
          date: DateTime(year, month + 1, d),
          inMonth: false,
        ));
      }
    }

    return grid;
  }

  /// Calculate phase angle from tithi number
  /// Tithi (1-30) * 12 degrees = 360 degrees
  static double calculatePhaseAngle(int tithiNumber) {
    return (tithiNumber - 1) * 12.0;
  }

  /// Get phase label from phase angle
  static String getPhaseLabel(double phaseAngle) {
    if (phaseAngle < 12) return "New Moon";
    if (phaseAngle > 168 && phaseAngle < 192) return "Full Moon";
    if (phaseAngle < 180) return "Waxing";
    return "Waning";
  }
}

