import 'dart:math' as math;
import '../models/calendar_date_model.dart';

/// Astronomical calculator for Hindu calendar calculations
/// Ported from JavaScript implementation in web app
class AstronomicalCalculator {
  static const double j2000 = 2451545.0;
  static const double sunriseZenith = 90.833; // civil sunrise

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

  /// Format HH:MM string for UI
  static String _formatTime(DateTime? dt) {
    if (dt == null) return '--:--';
    final hours = dt.hour.toString().padLeft(2, '0');
    final minutes = dt.minute.toString().padLeft(2, '0');
    return '$hours:$minutes';
  }

  static DateTime? _calculateSunEvent(
    DateTime date,
    double latitude,
    double longitude,
    double timezoneOffsetHours, {
    required bool sunrise,
  }) {
    final dayOfYear =
        date.difference(DateTime(date.year, 1, 1)).inDays + 1;
    final lngHour = longitude / 15;
    final t = sunrise
        ? dayOfYear + ((6 - lngHour) / 24)
        : dayOfYear + ((18 - lngHour) / 24);

    final M = (0.9856 * t) - 3.289;
    final L = fixAngle(
      M + (1.916 * math.sin(toRad(M))) +
          (0.020 * math.sin(toRad(2 * M))) +
          282.634,
    );

    var RA = math.atan(0.91764 * math.tan(toRad(L)));
    RA = RA * 180 / math.pi;
    RA = fixAngle(RA);
    final Lquadrant = (L / 90).floor() * 90;
    final RAquadrant = (RA / 90).floor() * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15;

    final sinDec = 0.39782 * math.sin(toRad(L));
    final cosDec = math.cos(math.asin(sinDec));
    final cosH = (math.cos(toRad(sunriseZenith)) -
            (sinDec * math.sin(toRad(latitude)))) /
        (cosDec * math.cos(toRad(latitude)));

    if (cosH.abs() > 1) {
      return null; // sun doesn't rise/set on this date
    }

    double H = sunrise
        ? 360 - math.acos(cosH) * 180 / math.pi
        : math.acos(cosH) * 180 / math.pi;
    H = H / 15;

    final T = H + RA - (0.06571 * t) - 6.622;
    var UT = T - lngHour;
    UT = (UT + 24) % 24;
    final localT = UT + timezoneOffsetHours;
    final normalized = (localT + 24) % 24;

    final hour = normalized.floor();
    final minute = ((normalized - hour) * 60).round();

    return DateTime(date.year, date.month, date.day, hour, minute);
  }

  /// Generate month grid for calendar display
  static List<CalendarDateModel> generateMonthGrid(
    int year,
    int month, {
    required double latitude,
    required double longitude,
    required double timezoneOffsetHours,
    Map<String, String>? festivalLookup,
  }) {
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
      final nakshatra = computeNakshatraApprox(jd);
      final sunriseDt = _calculateSunEvent(
        date,
        latitude,
        longitude,
        timezoneOffsetHours,
        sunrise: true,
      );
      final festivalKey = '$month-$d';

      grid.add(
        CalendarDateModel(
          date: date,
          inMonth: true,
          tithiData: tithiData,
          nakshatra: nakshatra,
          sunriseDisplay: _formatTime(sunriseDt),
          festival: festivalLookup != null ? festivalLookup[festivalKey] : null,
          isShuklaPaksha: tithiData.number <= 15,
        ),
      );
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

  /// Public helper to expose formatted sunrise and sunset strings.
  static SunTimes computeSunTimes(
    DateTime date,
    double latitude,
    double longitude,
    double timezoneOffsetHours,
  ) {
    final sunrise = _formatTime(
      _calculateSunEvent(
        date,
        latitude,
        longitude,
        timezoneOffsetHours,
        sunrise: true,
      ),
    );
    final sunset = _formatTime(
      _calculateSunEvent(
        date,
        latitude,
        longitude,
        timezoneOffsetHours,
        sunrise: false,
      ),
    );
    return SunTimes(sunrise: sunrise, sunset: sunset);
  }

  /// Compute refined moon phase data for a given date
  /// Matches web app's SunCalc.getMoonIllumination() approach
  static MoonPhaseInfo computeMoonPhaseInfo(DateTime date) {
    final jd = julianDateUTC(date.year, date.month, date.day) + 0.5;
    final sunLon = sunEclipticLongitude(jd);
    final moonLon = moonEclipticLongitude(jd);
    
    // Calculate the angle between moon and sun (0-360 degrees)
    final angleDiff = fixAngle(moonLon - sunLon);
    
    // Convert to normalized phase (0-1) like SunCalc.getMoonIllumination().phase
    // 0 = new moon, 0.5 = full moon, 1 = new moon again
    final phase = angleDiff / 360.0;
    
    // Calculate illumination fraction (0 = new, 1 = full)
    // This matches the formula: 0.5 * (1 - cos(angle))
    final illuminationFraction = 0.5 * (1 - math.cos(toRad(angleDiff)));
    
    // Phase angle for 3D visualization: phase * 360 (0-360 degrees)
    // This matches web app's phaseAngle3D = moonIllumination.phase * 360
    final phaseAngle3D = phase * 360.0;
    
    final isWaxing = phase < 0.5;
    // Use phase (0-1) directly for label, matching web app logic
    final label = _resolvePhaseLabel(phase);

    return MoonPhaseInfo(
      phaseAngle: phaseAngle3D, // Use the 3D phase angle (0-360) for visualization
      illuminationFraction: illuminationFraction,
      isWaxing: isWaxing,
      label: label,
    );
  }

  static String _resolvePhaseLabel(double phase) {
    // Match web app's phase label logic exactly
    // Uses phase value (0-1) directly, not illumination fraction
    if (phase < 0.03 || phase > 0.97) {
      return "New Moon";
    }
    if (phase > 0.47 && phase < 0.53) {
      return "Full Moon";
    }
    if (phase > 0.5) {
      return "Waning";
    }
    return "Waxing";
  }
}

class SunTimes {
  final String sunrise;
  final String sunset;

  const SunTimes({
    required this.sunrise,
    required this.sunset,
  });
}

class MoonPhaseInfo {
  final double phaseAngle;
  final double illuminationFraction;
  final bool isWaxing;
  final String label;

  const MoonPhaseInfo({
    required this.phaseAngle,
    required this.illuminationFraction,
    required this.isWaxing,
    required this.label,
  });
}

