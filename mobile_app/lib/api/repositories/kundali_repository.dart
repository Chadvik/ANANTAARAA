import 'package:flutter/material.dart';

import '../../models/kundali_models.dart';
import '../config/kundali_config.dart';
import '../services/kundali_service.dart';

class KundaliRepository {
  final KundaliService _service;

  KundaliRepository(this._service);

  Future<KundaliResult> generateKundali({
    required String isoDateTime,
    required String latitude,
    required String longitude,
  }) async {
    final token = await _service.fetchAccessToken();

    final baseParams = <String, String>{
      'ayanamsa': KundaliConfig.defaultAyanamsa.toString(),
      'coordinates': '$latitude,$longitude',
      'datetime': isoDateTime,
    };

    final planetsRaw = await _service.fetchAstrologyData(
      endpoint: 'planet-position',
      queryParameters: baseParams,
      bearerToken: token,
    );
    final planetList = _normalizeToList(planetsRaw)
        .map((item) => KundaliPlanet.fromJson(item))
        .toList();

    final dashaRaw = await _service.fetchAstrologyData(
      endpoint: 'dasha-periods',
      queryParameters: baseParams,
      bearerToken: token,
    );
    final dashaList = _normalizeToList(dashaRaw)
        .map((item) => KundaliDashaPeriod.fromJson(item))
        .toList();

    final lagnaSvg = await _service.fetchAstrologyData(
      endpoint: 'chart',
      queryParameters: {
        ...baseParams,
        'chart_type': 'lagna',
        'chart_style': 'north-indian',
        'format': 'svg',
      },
      bearerToken: token,
      expectText: true,
    );

    final navamsaSvg = await _service.fetchAstrologyData(
      endpoint: 'chart',
      queryParameters: {
        ...baseParams,
        'chart_type': 'navamsa',
        'chart_style': 'north-indian',
        'format': 'svg',
      },
      bearerToken: token,
      expectText: true,
    );

    return KundaliResult(
      lagnaSvg: _stylizeChart(_extractSvg(lagnaSvg), const Color(0xFFD4A574)),
      navamsaSvg: _stylizeChart(_extractSvg(navamsaSvg), const Color(0xFFA855F7)),
      planets: planetList,
      dashas: dashaList,
      predictions: _buildPredictions(planetList),
    );
  }

  List<Map<String, dynamic>> _normalizeToList(dynamic response) {
    if (response == null) return [];

    dynamic data = response;
    if (data is Map && data['data'] != null) {
      data = data['data'];
    }

    if (data is List) {
      return data
          .map((item) => Map<String, dynamic>.from(
                item is Map ? item : {'value': item},
              ))
          .toList();
    }

    if (data is Map) {
      final values = data.values.whereType<dynamic>().toList();
      if (values.length == 1 && values.first is List) {
        return (values.first as List)
            .map((item) => Map<String, dynamic>.from(
                  item is Map ? item : {'value': item},
                ))
            .toList();
      }
      return values
          .map((item) => Map<String, dynamic>.from(
                item is Map ? item : {'value': item},
              ))
          .toList();
    }

    return [];
  }

  List<KundaliPrediction> _buildPredictions(List<KundaliPlanet> planets) {
    return planets
        .map(
          (planet) => KundaliPrediction(
            title: planet.name,
            description:
                '${planet.name} is ${planet.isRetrograde ? 'Retrograde' : 'Direct'} in ${planet.rashiName} at ${planet.degree?.toStringAsFixed(2) ?? '--'}°.',
          ),
        )
        .toList();
  }

  String? _extractSvg(dynamic data) {
    if (data == null) return null;
    if (data is String) return data;
    if (data is Map && data['data'] is String) {
      return data['data'] as String;
    }
    return data.toString();
  }

  String? _stylizeChart(String? svgString, Color primaryColor) {
    if (svgString == null || !svgString.contains('<svg')) return null;

    var processed = svgString;
    processed = processed.replaceAll(RegExp(r'width="[^"]*"'), 'width="100%"');
    processed = processed.replaceAll(RegExp(r'height="[^"]*"'), 'height="100%"');
    processed = processed.replaceAll(
      RegExp(r'<g transform="scale\(0\.6\)">', caseSensitive: false),
      "<g transform=\"scale(0.85) translate(35,35)\">",
    );

    // Derive primary stroke color in hex
    final primaryHex =
        '#${primaryColor.value.toRadixString(16).substring(2).toUpperCase()}';

    // 1. Remove solid white background rectangles
    processed = processed.replaceAll(
      RegExp(
        r'<rect[^>]*fill="(#ffffff|#fff|white)"[^>]*/?>',
        caseSensitive: false,
      ),
      '',
    );

    // 2. Force strokes to use our primary color (lines, paths, etc)
    processed = processed.replaceAll(
      RegExp(r'stroke="[^"]*"'),
      'stroke="$primaryHex"',
    );

    // 3. Ensure most shapes have no solid fill (only outlines)
    processed = processed.replaceAll(
      RegExp(r'fill="black"'),
      'fill="none"',
    );
    processed = processed.replaceAll(
      RegExp(r'fill="#000000"'),
      'fill="none"',
    );

    // 4. Make all text bright and legible on dark background
    processed = processed.replaceAllMapped(
      RegExp(r'<text([^>]*)>', caseSensitive: false),
      (match) {
        var attrs = match.group(1) ?? '';
        if (attrs.contains(RegExp(r'fill="[^"]*"', caseSensitive: false))) {
          attrs = attrs.replaceAll(
            RegExp(r'fill="[^"]*"', caseSensitive: false),
            'fill="#F1F5F9"',
          );
        } else {
          attrs = '$attrs fill="#F1F5F9"';
        }
        return '<text$attrs>';
      },
    );

    return processed;
  }
}


