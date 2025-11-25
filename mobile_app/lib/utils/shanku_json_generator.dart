import 'dart:math' as math;
import 'dart:convert';
import '../view_models/yantra_detail_view_model.dart';

/// Utility to generate JSON dataset for Shanku Yantra
class ShankuJsonGenerator {
  static const double gnomonHeightMm = 300.0;
  static const double yantraMarginMm = 15.0;

  /// Generate JSON dataset from viewModel parameters
  static Map<String, dynamic> generateDataset(YantraDetailViewModel viewModel) {
    final date = DateTime(DateTime.now().year, 1, 1).add(
      Duration(days: viewModel.dayOfYear - 1),
    );
    
    // Calculate solar position
    final latitudeRad = viewModel.latitude * math.pi / 180;
    final longitudeRad = viewModel.longitude * math.pi / 180;
    
    // Declination calculation
    final g = (2 * math.pi / 365) * viewModel.dayOfYear;
    final declinationRad = 0.006918 -
        0.399912 * math.cos(g) +
        0.070257 * math.sin(g) -
        0.006758 * math.cos(2 * g) +
        0.000907 * math.sin(2 * g) -
        0.002697 * math.cos(3 * g) +
        0.00148 * math.sin(3 * g);
    final declinationDeg = declinationRad * 180 / math.pi;
    
    // Hour angle
    final hourAngle = -((viewModel.timeOfDay - 12) * 15) * math.pi / 180;
    
    // Solar altitude
    final sinAlt = math.sin(latitudeRad) * math.sin(declinationRad) +
        math.cos(latitudeRad) * math.cos(declinationRad) * math.cos(hourAngle);
    final altitudeRad = math.asin(sinAlt.clamp(-1.0, 1.0));
    final altitudeDeg = altitudeRad * 180 / math.pi;
    
    // Solar azimuth
    final cosAlt = math.cos(altitudeRad);
    final sinAz = (math.cos(declinationRad) * math.sin(hourAngle)) / 
        cosAlt.abs().clamp(0.0001, 1.0);
    final cosAz = (math.sin(declinationRad) - 
        math.sin(altitudeRad) * math.sin(latitudeRad)) /
        (cosAlt.abs().clamp(0.0001, 1.0) * math.cos(latitudeRad));
    final azimuthRad = math.atan2(sinAz, cosAz);
    final azimuthDeg = (azimuthRad * 180 / math.pi + 360) % 360;
    
    // Shadow length
    final shadowLengthMm = altitudeRad > 0.001 
        ? gnomonHeightMm / math.tan(altitudeRad) 
        : null;
    final circleRadiusMm = shadowLengthMm != null 
        ? shadowLengthMm + yantraMarginMm 
        : null;
    
    // Format time
    final hours = viewModel.timeOfDay.floor() % 24;
    final minutes = ((viewModel.timeOfDay - viewModel.timeOfDay.floor()) * 60).round();
    final hh12 = hours % 12 == 0 ? 12 : hours % 12;
    final ap = hours >= 12 ? 'PM' : 'AM';
    final mm = minutes.toString().padLeft(2, '0');
    final timeFormatted = '$hh12:$mm $ap';
    
    // Build dataset JSON
    return {
      'metadata': {
        'instrument': 'Shanku Yantra',
        'version': '1.0.0',
        'generatedAt': DateTime.now().toIso8601String(),
        'source': 'Anantara Mobile App',
      },
      'location': {
        'latitude': viewModel.latitude,
        'longitude': viewModel.longitude,
        'latitudeDeg': viewModel.latitude,
        'longitudeDeg': viewModel.longitude,
      },
      'temporal': {
        'date': date.toIso8601String().split('T')[0],
        'dayOfYear': viewModel.dayOfYear,
        'timeOfDay': viewModel.timeOfDay,
        'timeOfDayFormatted': timeFormatted,
      },
      'solarPosition': {
        'declinationDeg': declinationDeg,
        'altitudeDeg': altitudeDeg,
        'azimuthDeg': azimuthDeg,
        'declinationRad': declinationRad,
        'altitudeRad': altitudeRad,
        'azimuthRad': azimuthRad,
      },
      'instrumentSpecs': {
        'gnomonHeightMm': gnomonHeightMm,
        'yantraMarginMm': yantraMarginMm,
      },
      'observations': {
        'shadowLengthMm': shadowLengthMm,
        'circleRadiusMm': circleRadiusMm,
        'isDaytime': altitudeRad > 0.001,
        'sunAboveHorizon': altitudeRad > 0.001,
      },
      'calculations': {
        'hourAngleRad': hourAngle,
        'hourAngleDeg': hourAngle * 180 / math.pi,
        'latitudeRad': latitudeRad,
        'longitudeRad': longitudeRad,
      },
    };
  }

  /// Export dataset as formatted JSON string
  static String exportToJson(YantraDetailViewModel viewModel) {
    final dataset = generateDataset(viewModel);
    return const JsonEncoder.withIndent('  ').convert(dataset);
  }
}

