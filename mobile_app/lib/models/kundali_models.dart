class KundaliPlanet {
  final String name;
  final bool isRetrograde;
  final String rashiName;
  final double? degree;

  const KundaliPlanet({
    required this.name,
    required this.isRetrograde,
    required this.rashiName,
    this.degree,
  });

  factory KundaliPlanet.fromJson(Map<String, dynamic> json) {
    final rasi = json['rasi'];
    final rasiName = rasi is Map ? (rasi['name']?.toString() ?? '-') : (json['rasi']?.toString() ?? '-');

    return KundaliPlanet(
      name: json['name']?.toString() ?? 'Unknown',
      isRetrograde: json['is_retrograde'] == true || json['isRetrograde'] == true,
      rashiName: rasiName,
      degree: _parseDouble(json['degree']),
    );
  }

  static double? _parseDouble(dynamic value) {
    if (value == null) return null;
    if (value is num) return value.toDouble();
    return double.tryParse(value.toString());
  }
}

class KundaliDashaPeriod {
  final String name;
  final DateTime? start;
  final DateTime? end;
  final String? rawStart;
  final String? rawEnd;

  const KundaliDashaPeriod({
    required this.name,
    this.start,
    this.end,
    this.rawStart,
    this.rawEnd,
  });

  factory KundaliDashaPeriod.fromJson(Map<String, dynamic> json) {
    String _inferName() {
      final candidates = [
        'name',
        'dasha_name',
        'dasha',
        'mahadasha',
        'maha_dasha',
        'planet',
        'lord',
      ];
      for (final key in candidates) {
        final value = json[key];
        if (value != null && value.toString().trim().isNotEmpty) {
          return value.toString();
        }
      }
      // Fallback: first non-empty string value in map
      for (final entry in json.entries) {
        final v = entry.value;
        if (v is String && v.trim().isNotEmpty) {
          return v;
        }
      }
      return 'Unknown';
    }

    return KundaliDashaPeriod(
      name: _inferName(),
      start: _parseDate(json['start'] ?? json['start_date']),
      end: _parseDate(json['end'] ?? json['end_date']),
      rawStart: json['start']?.toString() ?? json['start_date']?.toString(),
      rawEnd: json['end']?.toString() ?? json['end_date']?.toString(),
    );
  }

  static DateTime? _parseDate(dynamic value) {
    if (value == null) return null;
    return DateTime.tryParse(value.toString());
  }

  bool get isActive {
    final now = DateTime.now();
    if (start == null || end == null) return false;
    return now.isAfter(start!) && now.isBefore(end!);
  }
}

class KundaliPrediction {
  final String title;
  final String description;

  const KundaliPrediction({
    required this.title,
    required this.description,
  });
}

class KundaliResult {
  final String? lagnaSvg;
  final String? navamsaSvg;
  final List<KundaliPlanet> planets;
  final List<KundaliDashaPeriod> dashas;
  final List<KundaliPrediction> predictions;

  const KundaliResult({
    required this.lagnaSvg,
    required this.navamsaSvg,
    required this.planets,
    required this.dashas,
    required this.predictions,
  });

  KundaliDashaPeriod? get currentDasha {
    if (dashas.isEmpty) return null;
    final now = DateTime.now();
    final withEnd = dashas.where((d) => d.end != null).toList();
    if (withEnd.isNotEmpty) {
      try {
        return withEnd.firstWhere(
          (d) => d.end!.isAfter(now),
          orElse: () => dashas.first,
        );
      } catch (_) {
        return dashas.first;
      }
    }
    return dashas.first;
  }
}


