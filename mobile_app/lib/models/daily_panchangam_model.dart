class DailyPanchangam {
  final String tithi;
  final String sunrise;
  final String sunset;
  final String moonPhase;
  final String nakshatra;

  DailyPanchangam({
    required this.tithi,
    required this.sunrise,
    required this.sunset,
    required this.moonPhase,
    required this.nakshatra,
  });

  static DailyPanchangam getDailyPanchangam() {
    return DailyPanchangam(
      tithi: "Shukla Paksha, Ekadashi",
      sunrise: "06:12 AM",
      sunset: "06:42 PM",
      moonPhase: "Waxing Gibbous",
      nakshatra: "Rohini",
    );
  }
}

