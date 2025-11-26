class CalendarDateModel {
  final DateTime date;
  final bool inMonth;
  final TithiData? tithiData; // Approximate for grid

  CalendarDateModel({
    required this.date,
    required this.inMonth,
    this.tithiData,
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

