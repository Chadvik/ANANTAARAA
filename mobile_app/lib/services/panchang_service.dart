import '../models/panchang_model.dart';
import '../services/astronomical_calculator.dart';

/// Panchang service that relies entirely on local astronomical math.
/// The UI only needs deterministic daily values, so we skip all network calls.
class PanchangService {
  Future<PanchangModel> fetchPanchangData({
    required DateTime date,
    double latitude = 23.1793,
    double longitude = 75.7848,
    double timezone = 5.5,
  }) async {
    // Keep async signature so callers do not change.
    await Future.delayed(const Duration(milliseconds: 120));
    return _generateLocalPanchang(
      date: date,
      latitude: latitude,
      longitude: longitude,
      timezone: timezone,
    );
  }

  PanchangModel _generateLocalPanchang({
    required DateTime date,
    required double latitude,
    required double longitude,
    required double timezone,
  }) {
    final jd = AstronomicalCalculator.julianDateUTC(
      date.year,
      date.month,
      date.day,
    );
    final tithiData = AstronomicalCalculator.computeTithiApprox(jd);
    final moonLon = AstronomicalCalculator.moonEclipticLongitude(jd);
    final sunLon = AstronomicalCalculator.sunEclipticLongitude(jd);
    final diff = AstronomicalCalculator.fixAngle(moonLon - sunLon);
    final tithiRemainder = (diff % 12) / 12;
    final tithiLeft = (1 - tithiRemainder).clamp(0.0, 1.0) * 100;

    final nakshatraName = AstronomicalCalculator.computeNakshatraApprox(jd);
    final nakshatraSegment = 360 / 27;
    final nakshatraRemainder = (moonLon % nakshatraSegment) / nakshatraSegment;
    final nakshatraLeft = (1 - nakshatraRemainder).clamp(0.0, 1.0) * 100;

    final sunTimes = AstronomicalCalculator.computeSunTimes(
      date,
      latitude,
      longitude,
      timezone,
    );

    return PanchangModel(
      tithi: Tithi(
        number: tithiData.number,
        name: tithiData.name,
        paksha: tithiData.number <= 15 ? "Shukla" : "Krishna",
        leftPercentage: double.parse(tithiLeft.toStringAsFixed(2)),
      ),
      nakshatra: Nakshatra(
        name: nakshatraName,
        leftPercentage: double.parse(nakshatraLeft.toStringAsFixed(2)),
      ),
      yoga: Yoga(name: "Dhriti"),
      karana: Karana(name: "Taitula"),
      sunrise: sunTimes.sunrise,
      sunset: sunTimes.sunset,
      moonSign: _getZodiacSign(moonLon),
      sunSign: _getZodiacSign(sunLon),
      year: SamvatYear(
        vikramChaitradiNumber: date.year + 57,
        vikramChaitradiYearName: "Vishwavasu",
      ),
      lunarMonth: LunarMonth(
        lunarMonthName: _getLunarMonthName(date.month),
      ),
      ayanamsa: 24.11,
    );
  }

  String _getZodiacSign(double longitude) {
    const signs = [
      "Mesha (Ari)",
      "Vrishabha (Tau)",
      "Mithuna (Gem)",
      "Karka (Can)",
      "Simha (Leo)",
      "Kanya (Vir)",
      "Tula (Lib)",
      "Vrishchik (Sco)",
      "Dhanu (Sag)",
      "Makara (Cap)",
      "Kumbha (Aqu)",
      "Meena (Pis)",
    ];
    final index = (longitude / 30).floor() % signs.length;
    return signs[index];
  }

  String _getLunarMonthName(int month) {
    const months = [
      "Chaitra",
      "Vaishakha",
      "Jyeshtha",
      "Ashadha",
      "Shravana",
      "Bhadrapada",
      "Ashwin",
      "Kartika",
      "Margashirsha",
      "Pausha",
      "Magha",
      "Phalguna",
    ];
    return months[(month - 1) % months.length];
  }
}

