class PanchangModel {
  final Tithi tithi;
  final Nakshatra nakshatra;
  final Yoga yoga;
  final Karana karana;
  final String sunrise;
  final String sunset;
  final String moonSign;
  final String sunSign;
  final SamvatYear year;
  final LunarMonth lunarMonth;
  final double ayanamsa;

  PanchangModel({
    required this.tithi,
    required this.nakshatra,
    required this.yoga,
    required this.karana,
    required this.sunrise,
    required this.sunset,
    required this.moonSign,
    required this.sunSign,
    required this.year,
    required this.lunarMonth,
    required this.ayanamsa,
  });

  factory PanchangModel.fromJson(Map<String, dynamic> json) {
    return PanchangModel(
      tithi: Tithi.fromJson(json['tithi'] ?? {}),
      nakshatra: Nakshatra.fromJson(json['nakshatra'] ?? {}),
      yoga: Yoga.fromJson(json['yoga'] ?? {}),
      karana: Karana.fromJson(json['karana'] ?? {}),
      sunrise: json['sun_rise'] ?? '06:00:00',
      sunset: json['sun_set'] ?? '18:00:00',
      moonSign: json['moon_sign'] ?? 'Unknown',
      sunSign: json['sun_sign'] ?? 'Unknown',
      year: SamvatYear.fromJson(json['year'] ?? {}),
      lunarMonth: LunarMonth.fromJson(json['lunar_month'] ?? {}),
      ayanamsa: (json['ayanamsa'] ?? 24.0).toDouble(),
    );
  }
}

class Tithi {
  final int number; // 1-30
  final String name;
  final String paksha; // "Shukla" or "Krishna"
  final double leftPercentage;

  Tithi({
    required this.number,
    required this.name,
    required this.paksha,
    required this.leftPercentage,
  });

  factory Tithi.fromJson(Map<String, dynamic> json) {
    return Tithi(
      number: json['number'] ?? 1,
      name: json['name'] ?? 'Pratipada',
      paksha: json['paksha'] ?? 'Shukla',
      leftPercentage: (json['left_precentage'] ?? json['left_percentage'] ?? 0.0).toDouble(),
    );
  }
}

class Nakshatra {
  final String name;
  final double leftPercentage;

  Nakshatra({
    required this.name,
    required this.leftPercentage,
  });

  factory Nakshatra.fromJson(Map<String, dynamic> json) {
    return Nakshatra(
      name: json['name'] ?? 'Ashwini',
      leftPercentage: (json['left_percentage'] ?? 0.0).toDouble(),
    );
  }
}

class Yoga {
  final String name;

  Yoga({required this.name});

  factory Yoga.fromJson(Map<String, dynamic> json) {
    // Handle both formats: {1: {name: "Dhriti"}} or {name: "Dhriti"}
    if (json.containsKey('1')) {
      return Yoga(name: json['1']['name'] ?? 'Dhriti');
    }
    return Yoga(name: json['name'] ?? 'Dhriti');
  }
}

class Karana {
  final String name;

  Karana({required this.name});

  factory Karana.fromJson(Map<String, dynamic> json) {
    // Handle both formats: {1: {name: "Taitula"}} or {name: "Taitula"}
    if (json.containsKey('1')) {
      return Karana(name: json['1']['name'] ?? 'Taitula');
    }
    return Karana(name: json['name'] ?? 'Taitula');
  }
}

class SamvatYear {
  final int vikramChaitradiNumber;
  final String vikramChaitradiYearName;

  SamvatYear({
    required this.vikramChaitradiNumber,
    required this.vikramChaitradiYearName,
  });

  factory SamvatYear.fromJson(Map<String, dynamic> json) {
    return SamvatYear(
      vikramChaitradiNumber: json['vikram_chaitradi_number'] ?? 2082,
      vikramChaitradiYearName: json['vikram_chaitradi_year_name'] ?? 'Vishwavasu',
    );
  }
}

class LunarMonth {
  final String lunarMonthName;

  LunarMonth({required this.lunarMonthName});

  factory LunarMonth.fromJson(Map<String, dynamic> json) {
    return LunarMonth(
      lunarMonthName: json['lunar_month_name'] ?? 'Margashirsha',
    );
  }
}

