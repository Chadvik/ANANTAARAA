import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'dart:io';
import '../core/app_theme.dart';
import '../models/yantra_model.dart';
import '../view_models/yantra_detail_view_model.dart';
import '../widgets/glass_card.dart';
import '../widgets/samrat_simulator.dart';
import '../widgets/samrat_illustration_preview.dart';
import 'package:open_filex/open_filex.dart';
import '../widgets/shanku_simulator.dart';
import '../utils/shanku_json_generator.dart';
import '../utils/samrat_calculator.dart';
import 'samrat_simulator_fullscreen.dart';
import 'samrat_illustration_fullscreen.dart';
import 'rama_illustration_fullscreen.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:provider/provider.dart';

class YantraDetailScreen extends StatelessWidget {
  final YantraModel yantra;
  final VoidCallback onBack;

  const YantraDetailScreen({
    super.key,
    required this.yantra,
    required this.onBack,
  });

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => YantraDetailViewModel(yantra),
      child: Consumer<YantraDetailViewModel>(
        builder: (context, viewModel, _) {
          return Scaffold(
            backgroundColor: AppColors.deepNavy,
            body: CustomScrollView(
              slivers: [
                // Header Image with rounded bottom
                SliverToBoxAdapter(
                  child: Stack(
                    children: [
                      Container(
                        height: 288,
                        decoration: const BoxDecoration(
                          borderRadius: BorderRadius.only(
                            bottomLeft: Radius.circular(40),
                            bottomRight: Radius.circular(40),
                          ),
                        ),
                        child: ClipRRect(
                          borderRadius: const BorderRadius.only(
                            bottomLeft: Radius.circular(40),
                            bottomRight: Radius.circular(40),
                          ),
                          child: Stack(
                            fit: StackFit.expand,
                            children: [
                              CachedNetworkImage(
                                imageUrl: yantra.img,
                                fit: BoxFit.cover,
                                placeholder: (context, url) => Container(
                                  color: AppColors.midNavy,
                                  child: const Center(
                                    child: CircularProgressIndicator(
                                      color: AppColors.gold,
                                    ),
                                  ),
                                ),
                                errorWidget: (context, url, error) => Container(
                                  color: AppColors.midNavy,
                                  child: const Icon(
                                    Icons.image_not_supported,
                                    color: AppColors.gold,
                                    size: 48,
                                  ),
                                ),
                              ),
                              Container(
                                decoration: BoxDecoration(
                                  gradient: LinearGradient(
                                    begin: Alignment.topCenter,
                                    end: Alignment.bottomCenter,
                                    colors: [
                                      Colors.transparent,
                                      AppColors.deepNavy.withOpacity(0.4),
                                      AppColors.deepNavy,
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      // Header buttons
                      Positioned(
                        top: 0,
                        left: 0,
                        right: 0,
                        child: SafeArea(
                          bottom: false,
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Container(
                                  width: 40,
                                  height: 40,
                                  decoration: BoxDecoration(
                                    color: Colors.black.withOpacity(0.2),
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: Colors.white.withOpacity(0.1),
                                    ),
                                  ),
                                  child: IconButton(
                                    icon: const Icon(Icons.chevron_left, color: Colors.white),
                                    onPressed: onBack,
                                    padding: EdgeInsets.zero,
                                  ),
                                ),
                                Container(
                                  width: 40,
                                  height: 40,
                                  decoration: BoxDecoration(
                                    color: Colors.black.withOpacity(0.2),
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: Colors.white.withOpacity(0.1),
                                    ),
                                  ),
                                  child: IconButton(
                                    icon: const Icon(Icons.share, color: Colors.white, size: 20),
                                    onPressed: () {},
                                    padding: EdgeInsets.zero,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      // Title section
                      Positioned(
                        bottom: 0,
                        left: 0,
                        right: 0,
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.all(6),
                                    decoration: BoxDecoration(
                                      color: AppColors.gold,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Icon(
                                      yantra.icon,
                                      size: 16,
                                      color: AppColors.deepNavy,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    yantra.subtitle,
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      letterSpacing: 1.2,
                                      color: AppColors.gold,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(
                                yantra.name,
                                style: const TextStyle(
                                  fontSize: 28,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white,
                                  fontFamily: 'serif',
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                // Tab Navigation - Sticky
                SliverPersistentHeader(
                  pinned: true,
                  delegate: _TabBarDelegate(
                    activeTab: viewModel.activeTab,
                    onTabChanged: (tab) => viewModel.setActiveTab(tab),
                  ),
                ),
                // Content
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: _buildTabContent(context, viewModel),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildTabContent(BuildContext context, YantraDetailViewModel viewModel) {
    switch (viewModel.activeTab) {
      case 'sim':
        return _buildSimulationTab(context, viewModel);
      case 'theory':
        return _buildTheoryTab(context, viewModel);
      case 'struct':
        return _buildStructureTab(context, viewModel);
      default:
        return const SizedBox();
    }
  }

  Widget _buildSimulationTab(
      BuildContext context, YantraDetailViewModel viewModel) {
    // Check which yantra type
    final isSamrat = yantra.id == 'samrat';
    final isShanku = yantra.id == 'shanku';
    final isRama = yantra.id == 'rama';
    final isNadi = yantra.id == 'nadi';
    final isDigamsa = yantra.id == 'digamsa';
    final currentLat = isSamrat
        ? viewModel.samratLatitude
        : isNadi
            ? viewModel.nadiLatitude
            : viewModel.latitude;
    final currentLon = isSamrat
        ? viewModel.samratLongitude
        : isNadi
            ? viewModel.nadiLongitude
            : viewModel.longitude;
    
    Widget coordField({
      required String label,
      required double value,
      required ValueChanged<String> onChanged,
    }) {
      final text = value.toStringAsFixed(4);
      return SizedBox(
        width: 160,
        child: TextFormField(
          key: ValueKey('$label-${viewModel.coordsVersion}'),
          initialValue: text,
          style: const TextStyle(
            fontSize: 12,
            fontFamily: 'monospace',
            color: Colors.white,
          ),
          keyboardType: const TextInputType.numberWithOptions(decimal: true),
          decoration: InputDecoration(
            labelText: label,
            labelStyle: TextStyle(
              color: Colors.white.withOpacity(0.6),
              fontSize: 11,
            ),
            filled: true,
            fillColor: AppColors.midNavy.withOpacity(0.35),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide(color: Colors.white.withOpacity(0.2)),
            ),
          ),
          onChanged: onChanged,
          onFieldSubmitted: onChanged,
        ),
      );
    }

    Widget infoChip(String label, String value) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.4),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.white.withOpacity(0.1)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                color: Colors.white.withOpacity(0.6),
                letterSpacing: 0.6,
              ),
            ),
            const SizedBox(width: 6),
            Text(
              value,
              style: const TextStyle(
                fontSize: 12,
                fontFamily: 'monospace',
                color: Colors.white,
              ),
            ),
          ],
        ),
      );
    }
    
    Widget telemetryTile(String label, String value, {Color? accent}) {
      return Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.35),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.white.withOpacity(0.08)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.bold,
                letterSpacing: 1.1,
                color: Colors.white.withOpacity(0.6),
              ),
            ),
            const SizedBox(height: 6),
            Text(
              value,
              style: TextStyle(
                fontSize: 16,
                fontFamily: 'monospace',
                fontWeight: FontWeight.w700,
                color: accent ?? Colors.white,
              ),
            ),
          ],
        ),
      );
    }
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Quick location configuration (applies to current yantra)
        GlassCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.my_location, size: 18, color: AppColors.gold),
                  const SizedBox(width: 8),
                  const Text(
                    'Location & Inputs',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  const Spacer(),
                  TextButton.icon(
                    onPressed: viewModel.isLocating
                        ? null
                        : () async {
                            await viewModel.useDeviceLocation();
                          },
                    icon: viewModel.isLocating
                        ? const SizedBox(
                            width: 14,
                            height: 14,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: AppColors.gold,
                            ),
                          )
                        : const Icon(Icons.near_me, size: 16, color: AppColors.gold),
                    label: Text(
                      viewModel.isLocating ? 'Detecting...' : 'Use my location',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.gold,
                      ),
                    ),
                    style: TextButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 12,
                runSpacing: 12,
                children: [
                  coordField(
                    label: 'Latitude (°)',
                    value: currentLat,
                    onChanged: (val) {
                      final parsed = double.tryParse(val);
                      if (parsed != null) {
                        viewModel.applyCoordinates(
                          parsed,
                          currentLon,
                          notify: true,
                          bumpVersion: false,
                        );
                      }
                    },
                  ),
                  coordField(
                    label: 'Longitude (°)',
                    value: currentLon,
                    onChanged: (val) {
                      final parsed = double.tryParse(val);
                      if (parsed != null) {
                        viewModel.applyCoordinates(
                          currentLat,
                          parsed,
                          notify: true,
                          bumpVersion: false,
                        );
                      }
                    },
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  infoChip('Lat', '${currentLat.toStringAsFixed(4)}°'),
                  infoChip('Lon', '${currentLon.toStringAsFixed(4)}°'),
                  if (isSamrat) infoChip('Local Time', viewModel.getLocalTimeDisplay()),
                  if (isSamrat) infoChip('Solar Time', viewModel.getTimeDisplay()),
                ],
              ),
              if (viewModel.locationError != null) ...[
                const SizedBox(height: 8),
                Text(
                  viewModel.locationError!,
                  style: const TextStyle(
                    color: Colors.redAccent,
                    fontSize: 11,
                  ),
                ),
              ],
              if (isShanku) ...[
                const SizedBox(height: 12),
                Divider(color: Colors.white.withOpacity(0.08), height: 1),
                const SizedBox(height: 12),
                Row(
                  children: [
                    const Icon(Icons.settings, size: 16, color: AppColors.gold),
                    const SizedBox(width: 8),
                    Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                        color: Colors.white.withOpacity(0.9),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    infoChip('Day', '${viewModel.dayOfYear}'),
                    infoChip('Time', _formatTimeForShanku(viewModel.timeOfDay)),
                  ],
                ),
                const SizedBox(height: 12),
                // Day of Year Slider
                _NumberField(
                  label: 'Day of Year (1-365)',
                  value: viewModel.dayOfYear.toDouble(),
                  min: 1,
                  max: 365,
                  onSubmitted: (v) => viewModel.setDayOfYear(v.toInt()),
                ),
                const SizedBox(height: 12),
                // Time of Day Slider
                _NumberField(
                  label: 'Time of Day (0-24h)',
                  value: viewModel.timeOfDay,
                  min: 0,
                  max: 24,
                  onSubmitted: (v) => viewModel.setTimeOfDay(v),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => viewModel.togglePlaying(),
                        icon: Icon(
                          viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
                          size: 18,
                        ),
                        label: Text(viewModel.isPlaying ? 'Pause' : 'Play'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.midNavy,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setLatitude(26.91);
                          viewModel.setLongitude(75.82);
                          viewModel.setDayOfYear(viewModel.dayOfYear);
                        },
                        icon: const Icon(Icons.refresh, size: 16, color: AppColors.gold),
                        label: const Text(
                          'Reset',
                          style: TextStyle(color: AppColors.gold),
                        ),
                        style: OutlinedButton.styleFrom(
                          side: const BorderSide(color: AppColors.gold),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),
        // Shanku controls placed before interactive model to reduce scrolling
        if (false && isShanku) ...[
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    infoChip('Latitude', '${viewModel.latitude.toStringAsFixed(2)}°'),
                    infoChip('Longitude', '${viewModel.longitude.toStringAsFixed(2)}°'),
                    infoChip('Day', '${viewModel.dayOfYear}'),
                    infoChip('Time', _formatTimeForShanku(viewModel.timeOfDay)),
                  ],
                ),
                const SizedBox(height: 12),
                // Day of Year Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Day of Year',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          '${viewModel.dayOfYear}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.cyan,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.dayOfYear.toDouble(),
                      min: 1,
                      max: 365,
                      divisions: 364,
                      activeColor: AppColors.cyan,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setDayOfYear(value.toInt()),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                // Time of Day Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Time of Day',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          _formatTimeForShanku(viewModel.timeOfDay),
                          style: const TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.gold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.timeOfDay,
                      min: 0,
                      max: 24,
                      divisions: 480,
                      activeColor: AppColors.gold,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setTimeOfDay(value),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => viewModel.togglePlaying(),
                        icon: Icon(
                          viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
                          size: 18,
                        ),
                        label: Text(viewModel.isPlaying ? 'Pause' : 'Play'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.midNavy,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setLatitude(26.91);
                          viewModel.setLongitude(75.82);
                          viewModel.setDayOfYear(viewModel.dayOfYear);
                        },
                        icon: const Icon(Icons.refresh, size: 16, color: AppColors.gold),
                        label: const Text(
                          'Reset',
                          style: TextStyle(color: AppColors.gold),
                        ),
                        style: OutlinedButton.styleFrom(
                          side: const BorderSide(color: AppColors.gold),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
        ],
        // Interactive Model Section
        GlassCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(
                    Icons.air,
                    size: 18,
                    color: AppColors.gold,
                  ),
                  const SizedBox(width: 8),
                  const Text(
                    'Interactive Model',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              if (isShanku) ...[
                // Shanku Yantra Simulator
                ShankuSimulator(
                  latitude: viewModel.latitude,
                  longitude: viewModel.longitude,
                  dayOfYear: viewModel.dayOfYear,
                  timeOfDay: viewModel.timeOfDay,
                  isPlaying: viewModel.isPlaying,
                  illustrationUrl: yantra.img,
                  onLatitudeChanged: (value) => viewModel.setLatitude(value),
                  onLongitudeChanged: (value) => viewModel.setLongitude(value),
                  onDayOfYearChanged: (value) => viewModel.setDayOfYear(value),
                  onTimeOfDayChanged: (value) => viewModel.setTimeOfDay(value),
                  onPlayingChanged: (playing) => viewModel.togglePlaying(),
                ),
              ] else if (isSamrat) ...[
                // WebView preview for Samrat Yantra using the standalone HTML
                Container(
                  height: 320,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.1),
                    ),
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Stack(
                      children: [
                        SamratIllustrationPreview(viewModel: viewModel),
                        Positioned(
                          bottom: 12,
                          right: 12,
                          child: ElevatedButton.icon(
                            onPressed: () {
                              final currentViewModel = Provider.of<YantraDetailViewModel>(
                                context,
                                listen: false,
                              );
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (context) => SamratIllustrationFullscreen(
                                    viewModel: currentViewModel,
                                  ),
                                ),
                              );
                            },
                            icon: const Icon(Icons.open_in_full, size: 18),
                            label: const Text('Open'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.gold,
                              foregroundColor: AppColors.deepNavy,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 10,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(20),
                              ),
                              elevation: 4,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ] else if (isRama) ...[
                // WebView Preview for Rama Yantra
                _RamaWebViewPreview(
                  viewModel: viewModel,
                  onOpenFullscreen: () {
                    final currentViewModel = Provider.of<YantraDetailViewModel>(
                      context,
                      listen: false,
                    );
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (context) => RamaIllustrationFullscreen(
                          viewModel: currentViewModel,
                        ),
                      ),
                    );
                  },
                ),
              ] else if (isNadi) ...[
                _NadiWebViewPreview(
                  viewModel: viewModel,
                  onOpenFullscreen: () {
                    final currentViewModel = Provider.of<YantraDetailViewModel>(
                      context,
                      listen: false,
                    );
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (context) => NadiIllustrationFullscreen(
                          viewModel: currentViewModel,
                        ),
                      ),
                    );
                  },
                ),
              ] else if (isDigamsa) ...[
                _DigamsaWebViewPreview(
                  onOpenFullscreen: () {
                    final currentViewModel = Provider.of<YantraDetailViewModel>(
                      context,
                      listen: false,
                    );
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (context) => DigamsaIllustrationFullscreen(
                          viewModel: currentViewModel,
                        ),
                      ),
                    );
                  },
                ),
              ] else ...[
                // Fallback visualization for other yantras
                Container(
                  height: 192,
                  decoration: BoxDecoration(
                    color: const Color(0xFF1e293b),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.05),
                    ),
                  ),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Container(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [
                              Colors.white.withOpacity(0.02),
                              Colors.transparent,
                            ],
                          ),
                        ),
                      ),
                      Transform.rotate(
                        angle: viewModel.timeVal * 3.6 * 3.14159 / 180,
                        child: Transform.scale(
                          scale: 1 + viewModel.monthVal / 200,
                          child: Icon(
                            Icons.science,
                            size: 48,
                            color: AppColors.gold.withOpacity(0.8),
                          ),
                        ),
                      ),
                      Positioned(
                        bottom: 16,
                        child: Text(
                          'Visualization Active',
                          style: TextStyle(
                            fontSize: 10,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),
        // Controls - Different for Shanku vs Samrat
        if (false) ...[
          // Shanku-specific controls
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  infoChip('Latitude', '${viewModel.latitude.toStringAsFixed(2)}°'),
                  infoChip('Longitude', '${viewModel.longitude.toStringAsFixed(2)}°'),
                ],
              ),
              const SizedBox(height: 24),
                // Day of Year Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Day of Year',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          '${viewModel.dayOfYear}',
                          style: TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.cyan,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.dayOfYear.toDouble(),
                      min: 1,
                      max: 365,
                      divisions: 364,
                      activeColor: AppColors.cyan,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setDayOfYear(value.toInt()),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Time of Day Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Time of Day',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          _formatTimeForShanku(viewModel.timeOfDay),
                          style: TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.gold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.timeOfDay,
                      min: 0,
                      max: 24,
                      divisions: 480,
                      activeColor: AppColors.gold,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setTimeOfDay(value),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                // Control buttons
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => viewModel.togglePlaying(),
                        icon: Icon(
                          viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
                          size: 18,
                        ),
                        label: Text(viewModel.isPlaying ? 'Pause' : 'Play'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.midNavy,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setLatitude(23.25);
                          viewModel.setLongitude(77.42);
                          final now = DateTime.now();
                          final startOfYear = DateTime(now.year, 1, 1);
                          viewModel.setDayOfYear(now.difference(startOfYear).inDays + 1);
                          viewModel.setTimeOfDay(12.0);
                        },
                        icon: const Icon(Icons.refresh, size: 18),
                        label: const Text('Reset'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: BorderSide(color: Colors.white.withOpacity(0.2)),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ] else if (isRama) ...[
          // Rama Yantra controls
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Sun Path Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Sun Path',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          viewModel.getSunPathDisplay(),
                          style: TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.gold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.sunPath,
                      min: 0,
                      max: 180,
                      divisions: 180,
                      activeColor: AppColors.gold,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setSunPath(value),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'East (0°)',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.4),
                          ),
                        ),
                        Text(
                          'South (90°)',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.4),
                          ),
                        ),
                        Text(
                          'West (180°)',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.4),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Calculated Values Display
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.deepNavy.withOpacity(0.5),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.05),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      Column(
                        children: [
                          Text(
                            'Azimuth',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.2,
                              color: Colors.white.withOpacity(0.5),
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${viewModel.calculatedAzimuth.toStringAsFixed(0)}°',
                            style: TextStyle(
                              fontSize: 16,
                              fontFamily: 'monospace',
                              fontWeight: FontWeight.bold,
                              color: AppColors.cyan,
                            ),
                          ),
                        ],
                      ),
                      Container(
                        width: 1,
                        height: 40,
                        color: Colors.white.withOpacity(0.1),
                      ),
                      Column(
                        children: [
                          Text(
                            'Altitude',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.2,
                              color: Colors.white.withOpacity(0.5),
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${viewModel.calculatedAltitude.toStringAsFixed(0)}°',
                            style: TextStyle(
                              fontSize: 16,
                              fontFamily: 'monospace',
                              fontWeight: FontWeight.bold,
                              color: AppColors.gold,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                // Control buttons
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => viewModel.togglePlaying(),
                        icon: Icon(
                          viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
                          size: 18,
                        ),
                        label: Text(viewModel.isPlaying ? 'Pause' : 'Play'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.gold,
                          foregroundColor: AppColors.deepNavy,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setSunPath(90.0); // Reset to noon
                        },
                        icon: const Icon(Icons.refresh, size: 18),
                        label: const Text('Reset'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.gold,
                          side: BorderSide(color: AppColors.gold),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ] else if (isNadi) ...[
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Latitude Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Latitude',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          '${viewModel.nadiLatitude.toStringAsFixed(1)}° N',
                          style: TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.gold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.nadiLatitude,
                      min: 0,
                      max: 90,
                      divisions: 180,
                      activeColor: AppColors.gold,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setNadiLatitude(value),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Longitude Slider
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Longitude',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.2,
                            color: Colors.white.withOpacity(0.5),
                          ),
                        ),
                        Text(
                          '${viewModel.nadiLongitude.toStringAsFixed(1)}° E',
                          style: TextStyle(
                            fontSize: 12,
                            fontFamily: 'monospace',
                            color: AppColors.cyan,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Slider(
                      value: viewModel.nadiLongitude,
                      min: 68,
                      max: 98,
                      divisions: 300,
                      activeColor: AppColors.cyan,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setNadiLongitude(value),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // IST Slider
                _NumberField(
                  label: 'Standard Time (IST)',
                  value: viewModel.nadiIstTime,
                  min: 5.0,
                  max: 19.5,
                  onSubmitted: (v) => viewModel.setNadiIstTime(v),
                ),
                const SizedBox(height: 16),
                _NumberField(
                  label: 'Day of Year (0-364)',
                  value: viewModel.nadiDayIndex.toDouble(),
                  min: 0,
                  max: 364,
                  onSubmitted: (v) => viewModel.setNadiDayIndex(v.round()),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () {
                          final now = DateTime.now();
                          final startOfYear = DateTime(now.year, 1, 1);
                          final dayIndex = now.difference(startOfYear).inDays.clamp(0, 364);
                          final decimalTime = now.hour + now.minute / 60.0;
                          viewModel.setNadiDayIndex(dayIndex);
                          viewModel.setNadiIstTime(decimalTime);
                        },
                        icon: const Icon(Icons.wb_sunny_outlined, size: 18),
                        label: const Text('Sync to Today'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.midNavy,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setNadiLatitude(23.2);
                          viewModel.setNadiLongitude(75.8);
                          viewModel.setNadiIstTime(17.38);
                          viewModel.setNadiDayIndex(325);
                        },
                        icon: const Icon(Icons.refresh, size: 18),
                        label: const Text('Reset Defaults'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: BorderSide(color: Colors.white.withOpacity(0.2)),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ] else if (isSamrat) ...[
          // Samrat controls with latitude/longitude and local time
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Solar time input (no slider)
                _NumberField(
                  label: 'Solar Time (hours, 4–20)',
                  value: viewModel.solarTime,
                  min: 4,
                  max: 20,
                  precision: 2,
                  onSubmitted: (v) {
                    viewModel.setSolarTime(v);
                    if (viewModel.isPlaying) {
                      viewModel.togglePlaying();
                    }
                  },
                ),
                const SizedBox(height: 16),
                // Declination input (radians, matching HTML sim)
                _NumberField(
                  label: 'Solar Declination (radians)',
                  value: viewModel.declination,
                  min: -1.5708,
                  max: 1.5708,
                  precision: 4,
                  onSubmitted: (v) => viewModel.setDeclination(v),
                ),
                const SizedBox(height: 16),
                // Control buttons
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => viewModel.togglePlaying(),
                        icon: Icon(
                          viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
                          size: 18,
                        ),
                        label: Text(viewModel.isPlaying ? 'Pause Orbit' : 'Resume Orbit'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.midNavy,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          viewModel.setSolarTime(9.0);
                          viewModel.setDeclination(0.0);
                        },
                        icon: const Icon(Icons.refresh, size: 18),
                        label: const Text('Reset View'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: BorderSide(color: Colors.white.withOpacity(0.2)),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ] else ...[
          // Default controls for other yantras
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.settings,
                      size: 18,
                      color: AppColors.gold,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Simulation Controls',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
        // Results display
        if (isSamrat) ...[
          const SizedBox(height: 16),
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
                        Icons.speed_rounded,
                        size: 20,
                        color: AppColors.gold,
                      ),
                    ),
                    const SizedBox(width: 12),
                    const Text(
                      'Live Telemetry',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    _buildInfoChip('Latitude', viewModel.latitudeLabel),
                    _buildInfoChip('Longitude', viewModel.longitudeLabel),
                    _buildInfoChip('Solar Time', viewModel.getTimeDisplay()),
                  ],
                ),
                const SizedBox(height: 16),
                GridView(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 10,
                    crossAxisSpacing: 10,
                    childAspectRatio: 1.9,
                  ),
                  children: [
                    telemetryTile('IST (Clock)', viewModel.istLabel, accent: AppColors.gold),
                    telemetryTile('Local Mean (LMT)', viewModel.lmtLabel),
                    telemetryTile('Solar (LAST)', viewModel.lastLabel, accent: AppColors.cyan),
                    telemetryTile('Sun Altitude', viewModel.altitudeLabel),
                  ],
                ),
                const SizedBox(height: 12),
                Text(
                  'Outputs follow Samrat HTML telemetry: IST → LMT (lon correction) → LAST (EoT).',
                  style: TextStyle(
                    fontSize: 11,
                    color: Colors.white.withOpacity(0.65),
                  ),
                ),
              ],
            ),
          ),
        ] else if (isNadi) ...[
          const SizedBox(height: 16),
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
                        Icons.timelapse,
                        size: 20,
                        color: AppColors.gold,
                      ),
                    ),
                    const SizedBox(width: 12),
                    const Text(
                      'Solar vs Clock Time',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.4),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.05),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        viewModel.nadiSolarTimeDisplay,
                        style: const TextStyle(
                          fontSize: 40,
                          fontFamily: 'monospace',
                          fontWeight: FontWeight.bold,
                          color: AppColors.gold,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Solar Time • IST ${viewModel.nadiStandardTimeDisplay}',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.white.withOpacity(0.7),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Correction ${(viewModel.nadiTotalCorrectionMinutes >= 0 ? '+' : '')}${viewModel.nadiTotalCorrectionMinutes.toStringAsFixed(1)} min (EoT + Longitude)',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.5),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.midNavy.withOpacity(0.3),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: Colors.white.withOpacity(0.05),
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Sun Altitude',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.2,
                                color: Colors.white.withOpacity(0.5),
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              viewModel.nadiAltitudeDisplay,
                              style: const TextStyle(
                                fontSize: 20,
                                fontFamily: 'monospace',
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.midNavy.withOpacity(0.3),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: Colors.white.withOpacity(0.05),
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Declination',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.2,
                                color: Colors.white.withOpacity(0.5),
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              viewModel.nadiDeclinationDisplay,
                              style: const TextStyle(
                                fontSize: 20,
                                fontFamily: 'monospace',
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                _buildActiveFaceBanner(viewModel),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    _buildInfoChip('Latitude', '${viewModel.nadiLatitude.toStringAsFixed(1)}° N'),
                    _buildInfoChip('Longitude', '${viewModel.nadiLongitude.toStringAsFixed(1)}° E'),
                    _buildInfoChip('Date', viewModel.nadiDateDisplay),
                    _buildInfoChip('Solar Azimuth', viewModel.nadiSolarAzimuthDisplay),
                  ],
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildTheoryTab(BuildContext context, YantraDetailViewModel viewModel) {
    final isShanku = yantra.id == 'shanku';
    final isRama = yantra.id == 'rama';
    final isSamrat = yantra.id == 'samrat';
    final isNadi = yantra.id == 'nadi';
    
    return Column(
      children: [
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
                      Icons.menu_book,
                      size: 20,
                      color: AppColors.gold,
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Text(
                    'Scientific Principle',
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
                isShanku
                    ? '''The Shanku Yantra is an ancient astronomical instrument used for precise solar observations and timekeeping. It consists of a vertical gnomon (a rod or pillar) mounted on a horizontal circular platform. The instrument works by casting a shadow of the gnomon onto the platform, which is marked with concentric circles and radial lines representing different declination paths and hour curves.

The fundamental principle behind the Shanku Yantra is the projection of the celestial sphere onto a horizontal plane. As the sun moves across the sky, the shadow of the gnomon traces a path on the platform that follows the sun's apparent motion. The shadow's position and length provide information about:
• Solar altitude (elevation angle of the sun)
• Solar azimuth (compass direction of the sun)
• Time of day
• Solar declination (seasonal variation)

The instrument's design accounts for the observer's latitude, as the sun's path varies with geographic location. The declination curves on the platform represent the sun's path on different days of the year, from the summer solstice (+23.5°) through the equinoxes (0°) to the winter solstice (-23.5°).'''
                    : isRama
                        ? '''The Rama Yantra is a unique dual-pillar observatory designed to measure the sun's altitude and azimuth throughout the day. Unlike traditional sundials, it uses a split-design architecture that allows observers to walk inside the instrument, making it both functional and accessible.

The observatory consists of two complementary cylindrical structures (Yantra A and Yantra B) positioned side by side. Each yantra features:
• A central pillar (gnomon) at the center
• Radial walls arranged in sectors around the pillar
• A circular floor marked with altitude scales
• Cylindrical walls marked with azimuth and altitude scales

The fundamental principle is shadow projection and raycasting. As the sun moves across the sky, its rays cast shadows from the central pillar onto the walls and floor. The shadow's position on the marked scales directly indicates:
• Solar altitude (elevation angle from horizon)
• Solar azimuth (compass direction, 0°=North, 90°=East, 180°=South, 270°=West)
• Time of day (through the shadow's movement)

The dual-yantra design is crucial: Yantra A has broad 18° wall sectors, allowing shadows to linger for 72 minutes, while Yantra B has narrow 12° wall sectors, with shadows lasting 48 minutes. This complementary arrangement ensures continuous coverage of the sun's full 360° daily motion, with at least one yantra always active throughout the day.'''
                    : isSamrat
                        ? '''The Samrat Yantra (Supreme Instrument) is the world's largest equinoctial sundial, located at Jantar Mantar in Jaipur, India. It is an equatorial sundial designed to measure local solar time with exceptional accuracy.

The instrument consists of a massive triangular gnomon (style) that is aligned parallel to the Earth's rotational axis, pointing toward the celestial pole. The gnomon casts a shadow onto two curved quadrants (arcs) positioned on either side, which are tilted to match the equatorial plane.

Key Principles:
• The gnomon is tilted at an angle equal to the observer's latitude (26.9239° for Jaipur)
• The quadrants are tilted at 90° - latitude (63.0761°), aligning them with the celestial equator
• The shadow moves uniformly along the arc at 15° per hour (one hour angle per hour)
• Time is read directly from hour markers on the curved dial surface

The Samrat Yantra operates on the principle of the equatorial coordinate system. As the Earth rotates, the sun appears to move along the celestial equator, and the shadow of the gnomon traces this path on the equatorial dial. The instrument's design ensures that:
• The shadow's position directly indicates solar time
• Time can be read with an accuracy of 2 seconds
• The dial works throughout the year, with adjustments for solar declination
• Local standard time can be calculated by applying longitude and equation of time corrections'''
                        : isNadi
                            ? '''The Nadi Valaya Yantra pairs two circular equinoctial dials back-to-back. Each face tilts by an angle equal to the observing latitude, aligning the dial plane with the celestial equator. When the sun’s declination is positive, the north-facing dial is illuminated; negative declinations activate the south face.

The hour angle of the sun maps directly to the circular scale (15° per hour). To compare with standard time, observers add the longitude correction (relative to 82.5°E) and the equation of time.

Current scientist-mode configuration:
• Latitude tilt: ${viewModel.nadiLatitude.toStringAsFixed(1)}°
• Date index: ${viewModel.nadiDayIndex} (${viewModel.nadiDateDisplay})
• Declination: ${viewModel.nadiDeclinationDisplay}
• Active face: ${viewModel.nadiActiveFaceLabel}
• Solar vs IST: ${viewModel.nadiSolarTimeDisplay} vs ${viewModel.nadiStandardTimeDisplay}'''
                            : yantra.details.theory,
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.white.withOpacity(0.8),
                  height: 1.5,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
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
                      Icons.calculate,
                      size: 20,
                      color: AppColors.cyan,
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Text(
                    'Mathematical Formula',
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
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF0f172a),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: Colors.white.withOpacity(0.1),
                  ),
                ),
                child: isSamrat
                    ? Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Samrat Yantra formulae are available in the PDF below.',
                            style: TextStyle(
                              fontSize: 14,
                              color: Colors.white.withOpacity(0.85),
                              height: 1.4,
                            ),
                          ),
                          const SizedBox(height: 12),
                          ElevatedButton.icon(
                            onPressed: () async {
                              try {
                                final bytes = await rootBundle.load('assets/samrat_yantra.pdf');
                                final dir = await getTemporaryDirectory();
                                final file = File('${dir.path}/samrat_yantra.pdf');
                                await file.writeAsBytes(bytes.buffer.asUint8List());
                                await OpenFilex.open(file.path);
                              } catch (e) {
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text('Failed to open PDF: $e'),
                                      backgroundColor: Colors.red,
                                    ),
                                  );
                                }
                              }
                            },
                            icon: const Icon(Icons.picture_as_pdf),
                            label: const Text('Open Samrat Yantra PDF'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.gold,
                              foregroundColor: AppColors.deepNavy,
                            ),
                          ),
                        ],
                      )
                    : Text(
                  isShanku
                      ? '''Shadow Position Calculation:
x = H × cos(θ) / tan(α)
y = H × sin(θ) / tan(α)

Where:
• H = Gnomon height
• θ = Azimuth angle (from north)
• α = Solar altitude angle

Solar Altitude:
sin(α) = sin(φ) × sin(δ) + cos(φ) × cos(δ) × cos(h)

Where:
• φ = Observer's latitude
• δ = Solar declination
• h = Hour angle

Solar Azimuth:
tan(A) = sin(h) / (cos(h) × sin(φ) - tan(δ) × cos(φ))

Shadow Length:
L = H / tan(α)

Declination Path (for a given δ):
x(θ) = -H × cos(θ) × cos(δ) / D(θ, δ)
y(θ) = H × (sin(φ) × sin(θ) × cos(δ) - sin(δ) × cos(φ)) / D(θ, δ)

Where D(θ, δ) = sin(δ) × sin(φ) + cos(φ) × sin(θ) × cos(δ)'''
                      : isRama
                          ? '''Sun Path to Altitude/Azimuth Conversion:
Sun Path (0-180°): Represents sun's position from East to West
• 0° = East (sunrise)
• 90° = South (noon)
• 180° = West (sunset)

Calculated Altitude:
α = 90 - |90 - path|

This gives: 0° → 90° → 0° (parabolic curve)

Calculated Azimuth:
A = 90 + path

This gives: 90° (East) → 180° (South) → 270° (West)

3D Light Position (Spherical Coordinates):
r = 100 (distance)
φ = (90 - α) × π/180  (polar angle)
θ = (A - 180) × π/180  (azimuthal angle)

x = r × sin(φ) × sin(θ)
y = r × cos(φ)
z = r × sin(φ) × cos(θ)

Shadow Raycasting:
For each yantra (A or B):
1. Origin: Pillar top at wall height
   origin = Vector3(±spacing/2, wallHeight, 0)
2. Direction: Normalized vector from light to origin
   dir = normalize(origin - lightPosition)
3. Intersection: Raycast against wall/floor geometry
   hit = raycaster.intersectObjects(yantra.children)
4. Shadow marker placed at intersection point

Yantra Selection Logic:
• Yantra A (18° walls): Active when shadow hits 18° sector
  Shadow duration: 72 minutes per sector
• Yantra B (12° walls): Active when shadow hits 12° sector
  Shadow duration: 48 minutes per sector
• Combined coverage: Full 360° daily motion'''
                          : isSamrat
                              ? '''GNOMON DIMENSIONS:
Base Length: B = H / tan(φ)
Hypotenuse Length: L = H / sin(φ)

Where:
• H = Gnomon height (74 feet = 22.555 m)
• φ = Latitude angle (26.9239° for Jaipur)

QUADRANT / DIAL DIMENSIONS:
Dial Tilt: θ = 90° - φ
Dial Radius: R = H / (2 × sin(φ))

HOUR LINE COORDINATES (on equatorial dial):
For hour angle h (in degrees from noon):
x = R × sin(h)
y = R × cos(h)

Hour lines are spaced at 15° intervals:
• -6h to +6h from noon (6 AM to 6 PM)
• Each hour = 15° of hour angle

SOLAR TIME CALCULATION:
Hour Angle: h = (Solar Time - 12) × 15°

Solar Altitude (for declination δ):
sin(α) = sin(φ) × sin(δ) + cos(φ) × cos(δ) × cos(h)

Solar Azimuth:
tan(A) = sin(h) / (cos(h) × sin(φ) - tan(δ) × cos(φ))

LOCAL TIME CONVERSION:
Local Standard Time = Solar Time + Time Correction

Time Correction = -EoT + Longitude Correction

Equation of Time (EoT):
B = (360/365) × (dayOfYear - 81)
EoT = 9.87×sin(2B) - 7.53×cos(B) - 1.5×sin(B) [minutes]

Longitude Correction:
For IST (82.5°E standard meridian):
Correction = (longitude - 82.5°) × 4 [minutes]

DIAL CURVATURE:
The quadrant follows a circular arc:
x² + y² = R²

This ensures uniform time spacing along the dial.'''
                              : isNadi
                                  ? '''Longitude Correction:
Δλ = (${viewModel.nadiLongitude.toStringAsFixed(2)}° - 82.5°) × 4 = ${viewModel.nadiLongitudeCorrectionMinutes.toStringAsFixed(1)} min

Equation of Time:
B = (2π/365) × (${viewModel.nadiDayIndex} - 81)
EoT = 9.87 sin(2B) - 7.53 cos(B) - 1.5 sin(B)
   = ${viewModel.nadiEquationOfTimeMinutes.toStringAsFixed(1)} min

Solar Time:
T☉ = IST + (Δλ + EoT)/60
   = ${viewModel.nadiStandardTimeDisplay} + (${viewModel.nadiTotalCorrectionMinutes.toStringAsFixed(1)} min ÷ 60)
   = ${viewModel.nadiSolarTimeDisplay}

Hour Angle:
h = (T☉ - 12) × 15°

Sun Altitude:
sin(α) = sin(φ) sin(δ) + cos(φ) cos(δ) cos(h)
α = ${viewModel.nadiAltitudeDisplay}

Dial Selection:
δ = ${viewModel.nadiDeclinationDisplay} ⇒ ${viewModel.nadiActiveFaceLabel}'''
                                  : yantra.details.formula,
                  style: TextStyle(
                    fontSize: 12,
                    fontFamily: 'monospace',
                    color: AppColors.cyan,
                    height: 1.5,
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildStructureTab(BuildContext context, YantraDetailViewModel viewModel) {
    final isShanku = yantra.id == 'shanku';
    final isRama = yantra.id == 'rama';
    final isSamrat = yantra.id == 'samrat';
    final isNadi = yantra.id == 'nadi';
    
    // Calculate Samrat dimensions
    final samratDims = isSamrat 
        ? SamratYantraCalculator.getDefaultDimensions()
        : null;
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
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
                      Icons.straighten,
                      size: 20,
                      color: AppColors.gold,
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Text(
                    'Construction Specs',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              if (isShanku) ...[
                // Shanku-specific specs
                _buildSpecRow('Gnomon Height', '300 mm'),
                const SizedBox(height: 12),
                _buildSpecRow('Yantra Margin', '15 mm'),
                const SizedBox(height: 12),
                _buildSpecRow('Platform Type', 'Circular'),
                const SizedBox(height: 12),
                _buildSpecRow('Materials', yantra.details.materials),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Accuracy',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.5),
                      ),
                    ),
                    Text(
                      yantra.details.accuracy,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.gold,
                      ),
                    ),
                  ],
                ),
              ] else if (isRama) ...[
                // Rama-specific specs
                _buildSpecRow('Base Radius', '12 m'),
                const SizedBox(height: 12),
                _buildSpecRow('Central Pillar Radius', '1.6 m'),
                const SizedBox(height: 12),
                _buildSpecRow('Wall Height', '12 m'),
                const SizedBox(height: 12),
                _buildSpecRow('Floor Height', '1.5 m'),
                const SizedBox(height: 12),
                _buildSpecRow('Wall Thickness', '2.0 m'),
                const SizedBox(height: 12),
                _buildSpecRow('Yantra Spacing', '60 m'),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.3),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.gold.withOpacity(0.2),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Yantra A (18° Walls)',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: AppColors.gold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Wall Sector Angle: 18°\nShadow Duration: 72 minutes',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.3),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.cyan.withOpacity(0.2),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Yantra B (12° Walls)',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: AppColors.cyan,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Wall Sector Angle: 12°\nShadow Duration: 48 minutes',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                _buildSpecRow('Materials', yantra.details.materials),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Accuracy',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.5),
                      ),
                    ),
                    Text(
                      yantra.details.accuracy,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.gold,
                      ),
                    ),
                  ],
                ),
              ] else if (isNadi) ...[
                _buildSpecRow('Dial Diameter', '2.5 m per face'),
                const SizedBox(height: 12),
                _buildSpecRow('Face Tilt', '${viewModel.nadiLatitude.toStringAsFixed(1)}° (matches latitude)'),
                const SizedBox(height: 12),
                _buildSpecRow('Gnomon Axis', 'Aligned to celestial pole'),
                const SizedBox(height: 12),
                _buildSpecRow('Material', 'Red sandstone & plaster'),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.3),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.1),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Face Activation',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Declination ${viewModel.nadiDeclinationDisplay}: ${viewModel.nadiActiveFaceLabel}',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'North face reads time when the sun is above the celestial equator (δ > 0). South face is used when δ < 0. Within ±0.5° both act as the equinox band.',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Accuracy',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.5),
                      ),
                    ),
                    Text(
                      '±1 minute with EoT correction',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.gold,
                      ),
                    ),
                  ],
                ),
              ] else if (isSamrat && samratDims != null) ...[
                // Samrat-specific specs with calculated dimensions
                _buildSpecRow(
                  'Latitude',
                  '${((samratDims['INPUTS'] as Map<String, dynamic>)['latitudeDeg'] as num).toDouble().toStringAsFixed(4)}°',
                ),
                const SizedBox(height: 12),
                _buildSpecRow(
                  'Gnomon Height',
                  '${((samratDims['GNOMON_DIMENSIONS'] as Map<String, dynamic>)['height'] as num).toDouble().toStringAsFixed(3)} m (${(((samratDims['GNOMON_DIMENSIONS'] as Map<String, dynamic>)['height'] as num).toDouble() / 0.3048).toStringAsFixed(1)} ft)',
                ),
                const SizedBox(height: 12),
                _buildSpecRow(
                  'Gnomon Base Length',
                  '${((samratDims['GNOMON_DIMENSIONS'] as Map<String, dynamic>)['baseLength'] as num).toDouble().toStringAsFixed(3)} m',
                ),
                const SizedBox(height: 12),
                _buildSpecRow(
                  'Gnomon Hypotenuse',
                  '${((samratDims['GNOMON_DIMENSIONS'] as Map<String, dynamic>)['hypotenuseLength'] as num).toDouble().toStringAsFixed(3)} m',
                ),
                const SizedBox(height: 12),
                _buildSpecRow(
                  'Gnomon Tilt Angle',
                  '${((samratDims['GNOMON_DIMENSIONS'] as Map<String, dynamic>)['tiltAngleDeg'] as num).toDouble().toStringAsFixed(2)}°',
                ),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.3),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.gold.withOpacity(0.2),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Quadrant / Dial Dimensions',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: AppColors.gold,
                        ),
                      ),
                      const SizedBox(height: 8),
                      _buildSpecRow(
                        'Dial Radius',
                        '${((samratDims['QUADRANT_DIMENSIONS'] as Map<String, dynamic>)['dialRadius'] as num).toDouble().toStringAsFixed(3)} m',
                      ),
                      const SizedBox(height: 4),
                      _buildSpecRow(
                        'Dial Tilt Angle',
                        '${((samratDims['QUADRANT_DIMENSIONS'] as Map<String, dynamic>)['dialTiltDeg'] as num).toDouble().toStringAsFixed(2)}°',
                      ),
                      const SizedBox(height: 4),
                      _buildSpecRow(
                        'Hour Line Spacing',
                        '${((samratDims['QUADRANT_DIMENSIONS'] as Map<String, dynamic>)['hourLineAngleSpacingDeg'] as num).toDouble().toStringAsFixed(0)}° (15° per hour)',
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.midNavy.withOpacity(0.3),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.cyan.withOpacity(0.2),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Hour Line Coordinates',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: AppColors.cyan,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Range: -6h to +6h from noon (6 AM to 6 PM)',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Each hour line spaced at 15° intervals',
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withOpacity(0.7),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                _buildSpecRow('Materials', yantra.details.materials),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Accuracy',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.5),
                      ),
                    ),
                    Text(
                      yantra.details.accuracy,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.gold,
                      ),
                    ),
                  ],
                ),
              ] else ...[
                // Other yantras use default specs
                _buildSpecRow('Dimensions', yantra.details.dimensions),
                const SizedBox(height: 12),
                _buildSpecRow('Materials', yantra.details.materials),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Accuracy',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.5),
                      ),
                    ),
                    Text(
                      yantra.details.accuracy,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.gold,
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),
        const Text(
          'Downloads',
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 12),
        _buildDownloadButton(
          context: context,
          icon: Icons.inventory_2,
          title: '3D Model (.STL)',
          subtitle: 'For 3D Printing',
          color: AppColors.gold,
        ),
        const SizedBox(height: 8),
        _buildDownloadButton(
          context: context,
          icon: Icons.code,
          title: 'Dataset (.JSON)',
          subtitle: 'Raw observational data',
          color: AppColors.cyan,
          onTap: () => _downloadShankuJson(context),
        ),
      ],
    );
  }

  Widget _buildActiveFaceBanner(YantraDetailViewModel viewModel) {
    Color accent;
    Color background;
    Color border;
    IconData icon;
    switch (viewModel.nadiFaceState) {
      case NadiFaceState.north:
        accent = const Color(0xFF4ADE80);
        background = const Color(0x1A4ADE80);
        border = const Color(0x334ADE80);
        icon = Icons.north;
        break;
      case NadiFaceState.south:
        accent = const Color(0xFF60A5FA);
        background = const Color(0x1A60A5FA);
        border = const Color(0x3360A5FA);
        icon = Icons.south;
        break;
      case NadiFaceState.equinox:
        accent = const Color(0xFFFACC15);
        background = const Color(0x1AFACC15);
        border = const Color(0x33FACC15);
        icon = Icons.brightness_low;
        break;
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: border),
      ),
      child: Row(
        children: [
          Icon(icon, color: accent),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  viewModel.nadiActiveFaceLabel.toUpperCase(),
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 1.2,
                    color: accent,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Declination ${viewModel.nadiDeclinationDisplay}. Hemisphere marker auto-switches based on seasonal drift.',
                  style: TextStyle(
                    fontSize: 11,
                    color: Colors.white.withOpacity(0.8),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoChip(String label, String value) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.midNavy.withOpacity(0.4),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            label.toUpperCase(),
            style: TextStyle(
              fontSize: 9,
              letterSpacing: 1.1,
              color: Colors.white.withOpacity(0.5),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: const TextStyle(
              fontSize: 13,
              fontFamily: 'monospace',
              color: Colors.white,
            ),
          ),
        ],
      ),
    );
  }

  String _formatTimeForShanku(double time) {
    final hours = time.floor() % 24;
    final minutes = ((time - time.floor()) * 60).round();
    final hh12 = hours % 12 == 0 ? 12 : hours % 12;
    final ap = hours >= 12 ? 'PM' : 'AM';
    final mm = minutes.toString().padLeft(2, '0');
    return '$hh12:$mm $ap';
  }

  Future<void> _downloadShankuJson(BuildContext context) async {
    // Get the view model from Provider
    final viewModel = Provider.of<YantraDetailViewModel>(context, listen: false);
    
    // Only allow download for Shanku Yantra
    if (yantra.id != 'shanku') {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Dataset download is only available for Shanku Yantra'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    try {
      // Generate JSON dataset
      final jsonString = ShankuJsonGenerator.exportToJson(viewModel);
      final timestamp = DateTime.now().toIso8601String().replaceAll(':', '-').split('.')[0];
      final filename = 'shanku_yantra_dataset_$timestamp.json';
      
      if (Platform.isAndroid || Platform.isIOS) {
        // For mobile, copy to clipboard
        await Clipboard.setData(ClipboardData(text: jsonString));
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('Dataset copied to clipboard. JSON data ready to share.'),
            backgroundColor: AppColors.gold,
            duration: const Duration(seconds: 3),
            action: SnackBarAction(
              label: 'OK',
              textColor: Colors.white,
              onPressed: () {},
            ),
          ),
        );
      } else {
        // For desktop/web, save to downloads
        final directory = await getDownloadsDirectory();
        if (directory != null) {
          final file = File('${directory.path}/$filename');
          await file.writeAsString(jsonString);
          
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Dataset saved to Downloads: $filename'),
              backgroundColor: AppColors.gold,
              duration: const Duration(seconds: 3),
            ),
          );
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error downloading dataset: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Widget _buildSpecRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.white.withOpacity(0.5),
          ),
        ),
        Expanded(
          child: Text(
            value,
            textAlign: TextAlign.right,
            style: TextStyle(
              fontSize: 12,
              fontFamily: 'monospace',
              color: Colors.white,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildDownloadButton({
    required BuildContext context,
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    VoidCallback? onTap,
  }) {
    return GestureDetector(
      onTap: onTap ?? () {
        // Handle download action
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Downloading $title...'),
            duration: const Duration(seconds: 2),
            backgroundColor: AppColors.gold,
          ),
        );
      },
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.2),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: Colors.white.withOpacity(0.05),
          ),
        ),
        child: Row(
          children: [
            Icon(icon, size: 20, color: color),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 10,
                      color: Colors.white.withOpacity(0.4),
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              Icons.download,
              size: 16,
              color: Colors.white.withOpacity(0.5),
            ),
          ],
        ),
      ),
    );
  }
}

/// WebView Preview Widget for Rama Yantra
class _RamaWebViewPreview extends StatefulWidget {
  final YantraDetailViewModel viewModel;
  final VoidCallback onOpenFullscreen;

  const _RamaWebViewPreview({
    required this.viewModel,
    required this.onOpenFullscreen,
  });

  @override
  State<_RamaWebViewPreview> createState() => _RamaWebViewPreviewState();
}

class _RamaWebViewPreviewState extends State<_RamaWebViewPreview> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _initializeWebView();
  }

  void _initializeWebView() {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (String url) {
            setState(() {
              _isLoading = false;
            });
            _injectParameters();
          },
        ),
      )
      ..loadFlutterAsset('assets/rama_samrat_yantra.html');
  }

  void _injectParameters() {
    final sunPath = widget.viewModel.sunPath;
    final script = '''
      (function() {
        if (typeof CONFIG !== 'undefined') {
          CONFIG.sunPath = $sunPath;
          if (typeof updateSun === 'function') {
            updateSun();
          }
        }
      })();
    ''';
    Future.delayed(const Duration(milliseconds: 500), () {
      _controller.runJavaScript(script);
    });
  }

  void _updateWebViewParams() {
    final sunPath = widget.viewModel.sunPath;
    final script = '''
      (function() {
        if (typeof CONFIG !== 'undefined') {
          CONFIG.sunPath = $sunPath;
          if (typeof updateSun === 'function') {
            updateSun();
          }
        }
      })();
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(_RamaWebViewPreview oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.viewModel.sunPath != oldWidget.viewModel.sunPath) {
      _updateWebViewParams();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          height: 300,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.white.withOpacity(0.1),
            ),
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Stack(
              children: [
                WebViewWidget(controller: _controller),
                if (_isLoading)
                  Container(
                    color: AppColors.deepNavy,
                    child: const Center(
                      child: CircularProgressIndicator(
                        color: AppColors.gold,
                        strokeWidth: 2,
                      ),
                    ),
                  ),
                // Controls overlay
                Positioned(
                  top: 12,
                  left: 12,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.6),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: Colors.white.withOpacity(0.1),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Text(
                          'Rama Yantra — Dual Pillar Observatory',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Drag to orbit, pinch to zoom',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        // Open button overlay
        Positioned(
          bottom: 12,
          right: 12,
          child: ElevatedButton.icon(
            onPressed: widget.onOpenFullscreen,
            icon: const Icon(Icons.open_in_full, size: 18),
            label: const Text('Open'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.gold,
              foregroundColor: AppColors.deepNavy,
              padding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 10,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              elevation: 4,
            ),
          ),
        ),
      ],
    );
  }
}

class _DigamsaWebViewPreview extends StatefulWidget {
  final VoidCallback onOpenFullscreen;

  const _DigamsaWebViewPreview({required this.onOpenFullscreen});

  @override
  State<_DigamsaWebViewPreview> createState() => _DigamsaWebViewPreviewState();
}

class _DigamsaWebViewPreviewState extends State<_DigamsaWebViewPreview> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() => _isLoading = false);
          },
        ),
      )
      ..loadFlutterAsset('assets/digamsa_yantra.html');
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          height: 320,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Stack(
              children: [
                WebViewWidget(controller: _controller),
                if (_isLoading)
                  Container(
                    color: AppColors.deepNavy,
                    child: const Center(
                      child: CircularProgressIndicator(
                        color: AppColors.gold,
                        strokeWidth: 2,
                      ),
                    ),
                  ),
                Positioned(
                  top: 12,
                  left: 12,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.6),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.white.withOpacity(0.1)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Text(
                          'Digamsa Yantra — Observer Alignment',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Toggle observer view, then align star, crosswire, and thread.',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        Positioned(
          bottom: 12,
          right: 12,
          child: ElevatedButton.icon(
            onPressed: widget.onOpenFullscreen,
            icon: const Icon(Icons.open_in_full, size: 18),
            label: const Text('Open'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.gold,
              foregroundColor: AppColors.deepNavy,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              elevation: 4,
            ),
          ),
        ),
      ],
    );
  }
}

class _NadiWebViewPreview extends StatefulWidget {
  final YantraDetailViewModel viewModel;
  final VoidCallback onOpenFullscreen;

  const _NadiWebViewPreview({
    required this.viewModel,
    required this.onOpenFullscreen,
  });

  @override
  State<_NadiWebViewPreview> createState() => _NadiWebViewPreviewState();
}

class _NadiWebViewPreviewState extends State<_NadiWebViewPreview> {
  late final WebViewController _controller;
  bool _isLoading = true;
  bool _pageReady = false;
  late final VoidCallback _listener;

  @override
  void initState() {
    super.initState();
    _listener = () {
      if (!_pageReady || !widget.viewModel.isNadi) return;
      _syncParameters();
    };
    widget.viewModel.addListener(_listener);
    _initializeWebView();
  }

  void _initializeWebView() {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() {
              _isLoading = false;
              _pageReady = true;
            });
            _syncParameters();
          },
        ),
      )
      ..loadFlutterAsset('assets/Nadi_Valayaya_Gaurav_OP.html');
  }

  void _syncParameters() {
    _controller.runJavaScript(_buildNadiSyncScript(widget.viewModel));
  }

  @override
  void dispose() {
    widget.viewModel.removeListener(_listener);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          height: 300,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Stack(
              children: [
                WebViewWidget(controller: _controller),
                if (_isLoading)
                  Container(
                    color: AppColors.deepNavy,
                    child: const Center(
                      child: CircularProgressIndicator(
                        color: AppColors.gold,
                        strokeWidth: 2,
                      ),
                    ),
                  ),
                Positioned(
                  top: 12,
                  left: 12,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.6),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.white.withOpacity(0.1)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Text(
                          'Nadi Valaya — Equinoctial Dial',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Drag to orbit • Scroll to zoom • Sliders drive the simulation',
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.white.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        Positioned(
          bottom: 12,
          right: 12,
          child: ElevatedButton.icon(
            onPressed: widget.onOpenFullscreen,
            icon: const Icon(Icons.open_in_full, size: 18),
            label: const Text('Open'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.gold,
              foregroundColor: AppColors.deepNavy,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              elevation: 4,
            ),
          ),
        ),
      ],
    );
  }
}

/// Compact numeric input used for simulation controls (replaces sliders).
class _NumberField extends StatelessWidget {
  final String label;
  final double value;
  final double min;
  final double max;
  final ValueChanged<double> onSubmitted;
  final int precision;

  const _NumberField({
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.onSubmitted,
    this.precision = 2,
  });

  @override
  Widget build(BuildContext context) {
    final controller =
        TextEditingController(text: value.toStringAsFixed(precision));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.1,
            color: Colors.white.withOpacity(0.65),
          ),
        ),
        const SizedBox(height: 6),
        TextFormField(
          controller: controller,
          keyboardType:
              const TextInputType.numberWithOptions(signed: true, decimal: true),
          style: const TextStyle(
            fontSize: 12,
            fontFamily: 'monospace',
            color: Colors.white,
          ),
          decoration: InputDecoration(
            filled: true,
            fillColor: AppColors.midNavy.withOpacity(0.35),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide(color: Colors.white.withOpacity(0.2)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: AppColors.gold),
            ),
          ),
          onFieldSubmitted: (val) {
            final parsed = double.tryParse(val);
            if (parsed != null) {
              final clamped = parsed.clamp(min, max);
              onSubmitted(clamped);
            }
          },
        ),
      ],
    );
  }
}

class DigamsaIllustrationFullscreen extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const DigamsaIllustrationFullscreen({super.key, required this.viewModel});

  @override
  State<DigamsaIllustrationFullscreen> createState() => _DigamsaIllustrationFullscreenState();
}

class _DigamsaIllustrationFullscreenState extends State<DigamsaIllustrationFullscreen> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() => _isLoading = false);
          },
        ),
      )
      ..loadFlutterAsset('assets/digamsa_yantra.html');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      appBar: AppBar(
        backgroundColor: AppColors.deepNavy,
        iconTheme: const IconThemeData(color: Colors.white),
        title: const Text(
          'Digamsa Yantra Interactive',
          style: TextStyle(color: Colors.white),
        ),
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            Container(
              color: AppColors.deepNavy,
              child: const Center(
                child: CircularProgressIndicator(
                  color: AppColors.gold,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class NadiIllustrationFullscreen extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const NadiIllustrationFullscreen({super.key, required this.viewModel});

  @override
  State<NadiIllustrationFullscreen> createState() => _NadiIllustrationFullscreenState();
}

class _NadiIllustrationFullscreenState extends State<NadiIllustrationFullscreen> {
  late final WebViewController _controller;
  bool _isLoading = true;
  bool _pageReady = false;
  late final VoidCallback _listener;

  @override
  void initState() {
    super.initState();
    _listener = () {
      if (!_pageReady) return;
      _syncParameters();
    };
    widget.viewModel.addListener(_listener);
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() {
              _isLoading = false;
              _pageReady = true;
            });
            _syncParameters();
          },
        ),
      )
      ..loadFlutterAsset('assets/Nadi_Valayaya_Gaurav_OP.html');
  }

  void _syncParameters() {
    _controller.runJavaScript(_buildNadiSyncScript(widget.viewModel));
  }

  @override
  void dispose() {
    widget.viewModel.removeListener(_listener);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      appBar: AppBar(
        backgroundColor: AppColors.deepNavy,
        iconTheme: const IconThemeData(color: Colors.white),
        title: const Text(
          'Nadi Valaya Interactive',
          style: TextStyle(color: Colors.white),
        ),
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            Container(
              color: AppColors.deepNavy,
              child: const Center(
                child: CircularProgressIndicator(
                  color: AppColors.gold,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

String _buildNadiSyncScript(YantraDetailViewModel viewModel) {
  final lat = viewModel.nadiLatitude.toStringAsFixed(2);
  final lon = viewModel.nadiLongitude.toStringAsFixed(2);
  final time = viewModel.nadiIstTime.toStringAsFixed(2);
  final day = viewModel.nadiDayIndex;

  return '''
    (function() {
      const setValue = (id, value) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      setValue('lat-slider', ${lat});
      setValue('long-slider', ${lon});
      setValue('time-slider', ${time});
      setValue('date-slider', ${day});
      if (typeof updateSystem === 'function') {
        updateSystem();
      }
    })();
  ''';
}

class _TabBarDelegate extends SliverPersistentHeaderDelegate {
  final String activeTab;
  final Function(String) onTabChanged;

  _TabBarDelegate({required this.activeTab, required this.onTabChanged});

  @override
  Widget build(
      BuildContext context, double shrinkOffset, bool overlapsContent) {
    return ConstrainedBox(
      constraints: BoxConstraints.tightFor(height: maxExtent),
      child: Container(
        decoration: BoxDecoration(
          color: AppColors.deepNavy.withOpacity(0.95),
          border: Border(
            bottom: BorderSide(
              color: Colors.white.withOpacity(0.05),
              width: 1,
            ),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _buildTab('sim', 'Simulation', activeTab == 'sim'),
            _buildTab('theory', 'Theory & Math', activeTab == 'theory'),
            _buildTab('struct', 'Structure', activeTab == 'struct'),
          ],
        ),
      ),
    );
  }

  Widget _buildTab(String id, String label, bool isActive) {
    return Expanded(
      child: GestureDetector(
        onTap: () => onTabChanged(id),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: isActive ? AppColors.gold : Colors.transparent,
                width: 2,
              ),
            ),
          ),
          child: AnimatedDefaultTextStyle(
            duration: const Duration(milliseconds: 200),
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: isActive ? AppColors.gold : Colors.white.withOpacity(0.4),
            ),
            child: Text(label),
          ),
        ),
      ),
    );
  }

  @override
  double get maxExtent => 56.0;

  @override
  double get minExtent => 56.0;

  @override
  bool shouldRebuild(_TabBarDelegate oldDelegate) =>
      oldDelegate.activeTab != activeTab;
}

