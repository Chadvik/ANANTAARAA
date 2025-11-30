class CalendarDateModel {
  final DateTime date;
  final bool inMonth;
  final TithiData? tithiData;
  final String? nakshatra;
  final String? sunriseDisplay;
  final String? festival;
  final bool? isShuklaPaksha;

  CalendarDateModel({
    required this.date,
    required this.inMonth,
    this.tithiData,
    this.nakshatra,
    this.sunriseDisplay,
    this.festival,
    this.isShuklaPaksha,
  });
}

class TithiData {
  final int number;
  final String name;

  TithiData({
    required this.number,
    required this.name,
  });
}

