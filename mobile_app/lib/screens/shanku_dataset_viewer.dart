import 'dart:convert';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:path_provider/path_provider.dart';
import 'dart:io';
import '../core/app_theme.dart';
import '../view_models/yantra_detail_view_model.dart';
import '../widgets/glass_card.dart';

/// Shanku Yantra Dataset Viewer
/// Displays JSON dataset with raw observational data
class ShankuDatasetViewer extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const ShankuDatasetViewer({
    super.key,
    required this.viewModel,
  });

  @override
  State<ShankuDatasetViewer> createState() => _ShankuDatasetViewerState();
}

class _ShankuDatasetViewerState extends State<ShankuDatasetViewer> {
  Map<String, dynamic>? _dataset;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadDataset();
  }

  void _loadDataset() {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    // Generate dataset from current viewModel state
    Future.delayed(const Duration(milliseconds: 300), () {
      try {
        final dataset = _generateDataset();
        setState(() {
          _dataset = dataset;
          _isLoading = false;
        });
      } catch (e) {
        setState(() {
          _error = 'Failed to generate dataset: $e';
          _isLoading = false;
        });
      }
    });
  }

  Map<String, dynamic> _generateDataset() {
    // Calculate current date from day of year
    final now = DateTime.now();
    final date = DateTime(now.year, 1, 1).add(
      Duration(days: widget.viewModel.dayOfYear - 1),
    );

    // Calculate solar position (simplified)
    final latitudeRad = widget.viewModel.latitude * math.pi / 180;
    final g = (2 * math.pi / 365) * widget.viewModel.dayOfYear;
    final declinationRad = 0.006918 -
        0.399912 * math.cos(g) +
        0.070257 * math.sin(g) -
        0.006758 * math.cos(2 * g) +
        0.000907 * math.sin(2 * g) -
        0.002697 * math.cos(3 * g) +
        0.00148 * math.sin(3 * g);
    final declinationDeg = declinationRad * 180 / math.pi;

    // Hour angle
    final hourAngle = -((widget.viewModel.timeOfDay - 12) * 15) * math.pi / 180;

    // Solar altitude
    final sinAlt = math.sin(latitudeRad) * math.sin(declinationRad) +
        math.cos(latitudeRad) * math.cos(declinationRad) * math.cos(hourAngle);
    final altitudeRad = math.asin(sinAlt.clamp(-1.0, 1.0));
    final altitudeDeg = altitudeRad * 180 / math.pi;

    // Solar azimuth
    final cosAlt = math.cos(altitudeRad);
    final sinAz = (math.cos(declinationRad) * math.sin(hourAngle)) / cosAlt.clamp(0.0001, 1.0);
    final cosAz = (math.sin(declinationRad) - math.sin(altitudeRad) * math.sin(latitudeRad)) /
        (cosAlt.clamp(0.0001, 1.0) * math.cos(latitudeRad));
    final azimuthRad = math.atan2(sinAz, cosAz);
    final azimuthDeg = (azimuthRad * 180 / math.pi + 360) % 360;

    // Shadow length
    const gnomonHeightMm = 300.0;
    const yantraMarginMm = 15.0;
    final shadowLengthMm = altitudeRad > 0.001
        ? gnomonHeightMm / math.tan(altitudeRad)
        : null;
    final circleRadiusMm = shadowLengthMm != null
        ? shadowLengthMm + yantraMarginMm
        : null;

    // Build dataset
    return {
      'metadata': {
        'instrument': 'Shanku Yantra',
        'version': '1.0',
        'generatedAt': DateTime.now().toIso8601String(),
        'location': {
          'latitude': widget.viewModel.latitude,
          'longitude': widget.viewModel.longitude,
        },
        'observationDate': date.toIso8601String().split('T')[0],
        'dayOfYear': widget.viewModel.dayOfYear,
        'timeOfDay': widget.viewModel.timeOfDay,
      },
      'instrumentSpecs': {
        'gnomonHeightMm': gnomonHeightMm,
        'yantraMarginMm': yantraMarginMm,
        'platformType': 'circular',
      },
      'solarPosition': {
        'altitudeDeg': altitudeDeg,
        'azimuthDeg': azimuthDeg,
        'declinationDeg': declinationDeg,
        'hourAngle': hourAngle * 180 / math.pi,
      },
      'shadowData': {
        'shadowLengthMm': shadowLengthMm,
        'circleRadiusMm': circleRadiusMm,
        'isDaytime': altitudeRad > 0.001,
      },
      'rawObservations': {
        'latitudeRad': latitudeRad,
        'declinationRad': declinationRad,
        'altitudeRad': altitudeRad,
        'azimuthRad': azimuthRad,
        'sinAltitude': sinAlt,
        'cosAltitude': cosAlt,
        'hourAngleRad': hourAngle,
      },
    };
  }

  Future<void> _downloadDataset() async {
    if (_dataset == null) return;

    try {
      // Convert to JSON string with pretty formatting
      const encoder = JsonEncoder.withIndent('  ');
      final jsonString = encoder.convert(_dataset);

      // Get downloads directory
      final directory = await getDownloadsDirectory();
      if (directory == null) {
        throw Exception('Could not access downloads directory');
      }

      // Create filename with timestamp
      final timestamp = DateTime.now().toIso8601String().replaceAll(':', '-').split('.')[0];
      final filename = 'shanku_yantra_dataset_$timestamp.json';
      final file = File('${directory.path}/$filename');

      // Write file
      await file.writeAsString(jsonString);

      // Show success message
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Dataset saved to Downloads/$filename'),
            duration: const Duration(seconds: 3),
            backgroundColor: AppColors.gold,
            action: SnackBarAction(
              label: 'OK',
              textColor: AppColors.deepNavy,
              onPressed: () {},
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to download: $e'),
            duration: const Duration(seconds: 3),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      appBar: AppBar(
        backgroundColor: AppColors.deepNavy,
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: const Text(
          'Shanku Yantra Dataset',
          style: TextStyle(color: Colors.white),
        ),
        actions: [
          if (_dataset != null)
            IconButton(
              icon: const Icon(Icons.download, color: AppColors.gold),
              onPressed: _downloadDataset,
              tooltip: 'Download JSON',
            ),
        ],
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(
                color: AppColors.gold,
              ),
            )
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.error_outline,
                        size: 64,
                        color: AppColors.gold,
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'Error',
                        style: TextStyle(
                          fontSize: 18,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        _error!,
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.white.withOpacity(0.7),
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                )
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Header
                      GlassCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(
                                    color: AppColors.gold.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(
                                    Icons.data_object,
                                    size: 20,
                                    color: AppColors.gold,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                const Text(
                                  'Raw Observational Data',
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Text(
                              'Dataset generated from current simulation parameters. Contains all calculated solar position data, shadow measurements, and raw astronomical observations.',
                              style: TextStyle(
                                fontSize: 12,
                                color: Colors.white.withOpacity(0.7),
                                height: 1.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      // Metadata Section
                      _buildSection(
                        'Metadata',
                        Icons.info_outline,
                        _dataset!['metadata'] as Map<String, dynamic>,
                      ),
                      const SizedBox(height: 16),
                      // Instrument Specs
                      _buildSection(
                        'Instrument Specs',
                        Icons.straighten,
                        _dataset!['instrumentSpecs'] as Map<String, dynamic>,
                      ),
                      const SizedBox(height: 16),
                      // Solar Position
                      _buildSection(
                        'Solar Position',
                        Icons.wb_sunny,
                        _dataset!['solarPosition'] as Map<String, dynamic>,
                      ),
                      const SizedBox(height: 16),
                      // Shadow Data
                      _buildSection(
                        'Shadow Data',
                        Icons.opacity,
                        _dataset!['shadowData'] as Map<String, dynamic>,
                      ),
                      const SizedBox(height: 16),
                      // Raw Observations
                      _buildSection(
                        'Raw Observations',
                        Icons.science,
                        _dataset!['rawObservations'] as Map<String, dynamic>,
                      ),
                      const SizedBox(height: 24),
                      // JSON View
                      GlassCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(
                                    color: AppColors.cyan.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(
                                    Icons.code,
                                    size: 20,
                                    color: AppColors.cyan,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                const Text(
                                  'Complete JSON Dataset',
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Container(
                              width: double.infinity,
                              constraints: const BoxConstraints(maxHeight: 400),
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: const Color(0xFF0f172a),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(
                                  color: Colors.white.withOpacity(0.1),
                                ),
                              ),
                              child: SingleChildScrollView(
                                child: SelectableText(
                                  const JsonEncoder.withIndent('  ').convert(_dataset),
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontFamily: 'monospace',
                                    color: AppColors.cyan,
                                    height: 1.5,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      // Download Button
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton.icon(
                          onPressed: _downloadDataset,
                          icon: const Icon(Icons.download, size: 20),
                          label: const Text('Download Dataset (.JSON)'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.gold,
                            foregroundColor: AppColors.deepNavy,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
    );
  }

  Widget _buildSection(String title, IconData icon, Map<String, dynamic> data) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.gold.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  icon,
                  size: 20,
                  color: AppColors.gold,
                ),
              ),
              const SizedBox(width: 12),
              Text(
                title,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ...data.entries.map((entry) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      flex: 2,
                      child: Text(
                        entry.key,
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.white.withOpacity(0.6),
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 3,
                      child: Text(
                        _formatValue(entry.value),
                        textAlign: TextAlign.right,
                        style: const TextStyle(
                          fontSize: 12,
                          fontFamily: 'monospace',
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }

  String _formatValue(dynamic value) {
    if (value == null) return 'null';
    if (value is double) {
      if (value.abs() < 0.001) return value.toStringAsExponential(2);
      if (value.abs() < 1) return value.toStringAsFixed(6);
      if (value.abs() < 1000) return value.toStringAsFixed(2);
      return value.toStringAsExponential(2);
    }
    if (value is int) return value.toString();
    if (value is bool) return value.toString();
    if (value is String) return value;
    if (value is Map) {
      return '{${value.length} items}';
    }
    if (value is List) {
      return '[${value.length} items]';
    }
    return value.toString();
  }
}

