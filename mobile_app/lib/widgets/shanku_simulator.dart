import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:provider/provider.dart';
import '../core/app_theme.dart';
import '../screens/shanku_illustration_fullscreen.dart';
import '../view_models/yantra_detail_view_model.dart';

/// Shanku Yantra Simulator Widget
/// Displays illustration and simulation controls for Shanku Yantra
class ShankuSimulator extends StatefulWidget {
  final double latitude;
  final double longitude;
  final int dayOfYear;
  final double timeOfDay;
  final bool isPlaying;
  final ValueChanged<double>? onLatitudeChanged;
  final ValueChanged<double>? onLongitudeChanged;
  final ValueChanged<int>? onDayOfYearChanged;
  final ValueChanged<double>? onTimeOfDayChanged;
  final Function(bool)? onPlayingChanged;
  final String? illustrationUrl;

  const ShankuSimulator({
    super.key,
    this.latitude = 23.25,
    this.longitude = 77.42,
    this.dayOfYear = 1,
    this.timeOfDay = 12.0,
    this.isPlaying = false,
    this.onLatitudeChanged,
    this.onLongitudeChanged,
    this.onDayOfYearChanged,
    this.onTimeOfDayChanged,
    this.onPlayingChanged,
    this.illustrationUrl,
  });

  @override
  State<ShankuSimulator> createState() => _ShankuSimulatorState();
}

class _ShankuSimulatorState extends State<ShankuSimulator>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  
  // Constants
  static const double gnomonHeightMm = 300.0; // mm (matching yantra-app)
  static const double yantraMarginMm = 15.0; // mm margin for circle radius
  static const double minAltitudeRad = -0.83; // ~-47.5 degrees
  static const int dayCount = 365;
  
  // Simulation results
  double _shadowLengthMm = 0.0;
  double _circleRadiusMm = 0.0;
  double _declinationDeg = 0.0;
  String _dateLabel = '';
  bool _isDaytime = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 1),
    );
    _updateCalculations();
    // Debug: Print illustration URL
    if (widget.illustrationUrl != null) {
      print('ShankuSimulator: Illustration URL = ${widget.illustrationUrl}');
    } else {
      print('ShankuSimulator: No illustration URL provided');
    }
  }

  @override
  void didUpdateWidget(ShankuSimulator oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.latitude != oldWidget.latitude ||
        widget.longitude != oldWidget.longitude ||
        widget.dayOfYear != oldWidget.dayOfYear ||
        widget.timeOfDay != oldWidget.timeOfDay) {
      _updateCalculations();
    }
    if (widget.isPlaying != oldWidget.isPlaying) {
      if (widget.isPlaying) {
        _animationController.repeat();
      } else {
        _animationController.stop();
      }
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _updateCalculations() {
    // Calculate declination from day of year
    final g = (2 * math.pi / dayCount) * widget.dayOfYear;
    final declinationRad = 0.006918 -
        0.399912 * math.cos(g) +
        0.070257 * math.sin(g) -
        0.006758 * math.cos(2 * g) +
        0.000907 * math.sin(2 * g) -
        0.002697 * math.cos(3 * g) +
        0.00148 * math.sin(3 * g);
    _declinationDeg = declinationRad * 180 / math.pi;

    // Get date
    final date = DateTime(DateTime.now().year, 1, 1).add(
      Duration(days: widget.dayOfYear - 1),
    );
    _dateLabel = '${date.day} ${_getMonthName(date.month)} ${date.year}';

    // Calculate sun position (simplified solar calculations)
    final latitudeRad = widget.latitude * math.pi / 180;
    
    // Hour angle (simplified - assumes local solar time)
    final hourAngle = -((widget.timeOfDay - 12) * 15) * math.pi / 180;
    
        // Solar altitude
        final sinAlt = math.sin(latitudeRad) * math.sin(declinationRad) +
            math.cos(latitudeRad) * math.cos(declinationRad) * math.cos(hourAngle);
        final altitudeRad = math.asin(sinAlt.clamp(-1.0, 1.0));

        // Shadow length
        _isDaytime = altitudeRad > minAltitudeRad;
        if (_isDaytime && altitudeRad > 0) {
          _shadowLengthMm = gnomonHeightMm / math.tan(altitudeRad);
          // Circle radius = shadow length + margin
          _circleRadiusMm = _shadowLengthMm + yantraMarginMm;
        } else {
          _shadowLengthMm = 0.0;
          _circleRadiusMm = 0.0;
        }

    setState(() {});
  }

  String _getMonthName(int month) {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return months[month - 1];
  }

  String _formatTime(double time) {
    final hours = time.floor() % 24;
    final minutes = ((time - time.floor()) * 60).round();
    final hh12 = hours % 12 == 0 ? 12 : hours % 12;
    final ap = hours >= 12 ? 'PM' : 'AM';
    final mm = minutes.toString().padLeft(2, '0');
    return '$hh12:$mm $ap';
  }

  String _formatShadow(double lengthMm) {
    if (lengthMm <= 0 || !_isDaytime) return 'Sun below horizon';
    if (lengthMm >= 1000) return '${(lengthMm / 1000).toStringAsFixed(2)} m';
    return '${lengthMm.toStringAsFixed(1)} mm';
  }

  String _formatGnomonHeight() {
    return '${gnomonHeightMm.toStringAsFixed(0)} mm';
  }

  @override
  Widget build(BuildContext context) {
    // Get view model from context for fullscreen navigation
    final viewModel = Provider.of<YantraDetailViewModel>(context, listen: false);
    
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: Colors.white.withOpacity(0.1),
        ),
      ),
      child: Column(
        children: [
          // Illustration Display Area
          Container(
            height: 300,
            decoration: BoxDecoration(
              color: const Color(0xFF1a1e24),
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(12),
                topRight: Radius.circular(12),
              ),
            ),
            child: Stack(
              fit: StackFit.expand,
              children: [
                // Illustration Image - Show first if available
                if (widget.illustrationUrl != null && widget.illustrationUrl!.isNotEmpty)
                  Positioned.fill(
                    child: ClipRRect(
                      borderRadius: const BorderRadius.only(
                        topLeft: Radius.circular(12),
                        topRight: Radius.circular(12),
                      ),
                      child: CachedNetworkImage(
                        imageUrl: widget.illustrationUrl!,
                        fit: BoxFit.cover,
                        width: double.infinity,
                        height: double.infinity,
                        fadeInDuration: const Duration(milliseconds: 300),
                        fadeOutDuration: const Duration(milliseconds: 100),
                      placeholder: (context, url) => Container(
                        decoration: BoxDecoration(
                          gradient: RadialGradient(
                            center: const Alignment(0, -0.3),
                            radius: 1.2,
                            colors: [
                              const Color(0xFF1b2742),
                              const Color(0xFF03040a),
                            ],
                          ),
                        ),
                        child: Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              CircularProgressIndicator(
                                color: AppColors.gold,
                              ),
                              const SizedBox(height: 16),
                              Text(
                                'Loading illustration...',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.white.withOpacity(0.5),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      errorWidget: (context, url, error) {
                        print('Image load error: $error for URL: $url');
                        return Container(
                          decoration: BoxDecoration(
                            gradient: RadialGradient(
                              center: const Alignment(0, -0.3),
                              radius: 1.2,
                              colors: [
                                const Color(0xFF1b2742),
                                const Color(0xFF03040a),
                              ],
                            ),
                          ),
                          child: Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  Icons.explore,
                                  size: 64,
                                  color: AppColors.gold.withOpacity(0.6),
                                ),
                                const SizedBox(height: 16),
                                Text(
                                  'Shanku Yantra',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white.withOpacity(0.8),
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  'Illustration View',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.white.withOpacity(0.5),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  )
                else
                  // Background gradient fallback
                  Container(
                    decoration: BoxDecoration(
                      gradient: RadialGradient(
                        center: const Alignment(0, -0.3),
                        radius: 1.2,
                        colors: [
                          const Color(0xFF1b2742),
                          const Color(0xFF03040a),
                        ],
                      ),
                    ),
                    child: Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.explore,
                            size: 64,
                            color: AppColors.gold.withOpacity(0.6),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Shanku Yantra',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                              color: Colors.white.withOpacity(0.8),
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Illustration View',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.white.withOpacity(0.5),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                // Overlay info - Always on top
                Positioned(
                  top: 12,
                  left: 12,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.7),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: Colors.white.withOpacity(0.2),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Text(
                          'Shanku Yantra — Solar Compass',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Lat: ${widget.latitude.toStringAsFixed(2)}° | '
                          'Lon: ${widget.longitude.toStringAsFixed(2)}°',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.8),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                // Tap indicator (on top, but ignore pointer events so tap goes through)
                Positioned(
                  bottom: 12,
                  right: 12,
                  child: IgnorePointer(
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.gold.withOpacity(0.9),
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.3),
                            blurRadius: 8,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.touch_app,
                            size: 16,
                            color: AppColors.deepNavy,
                          ),
                          const SizedBox(width: 6),
                          const Text(
                            'Tap to Open Interactive',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: AppColors.deepNavy,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                // Clickable overlay to open fullscreen interactive view (on top of everything)
                Positioned.fill(
                  child: Material(
                    color: Colors.transparent,
                    child: InkWell(
                      onTap: () {
                        // Open fullscreen interactive illustration
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (context) => ShankuIllustrationFullscreen(
                              viewModel: viewModel,
                            ),
                          ),
                        );
                      },
                      borderRadius: const BorderRadius.only(
                        topLeft: Radius.circular(12),
                        topRight: Radius.circular(12),
                      ),
                      child: Container(
                        decoration: BoxDecoration(
                          borderRadius: const BorderRadius.only(
                            topLeft: Radius.circular(12),
                            topRight: Radius.circular(12),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          // Results Display
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.midNavy.withOpacity(0.3),
              borderRadius: const BorderRadius.only(
                bottomLeft: Radius.circular(12),
                bottomRight: Radius.circular(12),
              ),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(
                      child: _buildResultCard(
                        'Shadow Length',
                        _formatShadow(_shadowLengthMm),
                        AppColors.gold,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _buildResultCard(
                        'Gnomon Height',
                        _formatGnomonHeight(),
                        AppColors.cyan,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: _buildResultCard(
                        'Circle Radius',
                        _formatShadow(_circleRadiusMm),
                        AppColors.cyan,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _buildResultCard(
                        'Declination',
                        '${_declinationDeg.toStringAsFixed(2)}°',
                        AppColors.gold,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.black.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    _dateLabel,
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 11,
                      color: Colors.white.withOpacity(0.7),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildResultCard(String label, String value, Color color) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.black.withOpacity(0.2),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: color.withOpacity(0.2),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.white.withOpacity(0.5),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: TextStyle(
              fontSize: 14,
              fontFamily: 'monospace',
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

