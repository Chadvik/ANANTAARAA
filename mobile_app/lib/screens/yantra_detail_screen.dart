import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/yantra_model.dart';
import '../view_models/yantra_detail_view_model.dart';
import '../widgets/glass_card.dart';
import '../widgets/shanku_simulator.dart';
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
        return _buildTheoryTab(context);
      case 'struct':
        return _buildStructureTab(context);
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
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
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
                // WebView Preview for Samrat Yantra
                _SamratWebViewPreview(
                  viewModel: viewModel,
                  onOpenFullscreen: () {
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
        if (isShanku) ...[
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
                          '${viewModel.latitude.toStringAsFixed(2)}°',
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
                      value: viewModel.latitude,
                      min: -90,
                      max: 90,
                      divisions: 180,
                      activeColor: AppColors.gold,
                      inactiveColor: AppColors.midNavy,
                      onChanged: (value) => viewModel.setLatitude(value),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Longitude Input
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
                        SizedBox(
                          width: 100,
                          child: TextField(
                            style: TextStyle(
                              fontSize: 12,
                              fontFamily: 'monospace',
                              color: AppColors.cyan,
                            ),
                            decoration: InputDecoration(
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(8),
                                borderSide: BorderSide(
                                  color: Colors.white.withOpacity(0.2),
                                ),
                              ),
                              contentPadding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 8,
                              ),
                              filled: true,
                              fillColor: AppColors.midNavy.withOpacity(0.3),
                            ),
                            keyboardType: const TextInputType.numberWithOptions(
                              decimal: true,
                            ),
                            onChanged: (value) {
                              final lon = double.tryParse(value);
                              if (lon != null) {
                                viewModel.setLongitude(lon);
                              }
                            },
                            controller: TextEditingController(
                              text: viewModel.longitude.toStringAsFixed(2),
                            )..selection = TextSelection.fromPosition(
                              TextPosition(offset: viewModel.longitude.toStringAsFixed(2).length),
                            ),
                          ),
                        ),
                      ],
                    ),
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
        ] else ...[
          // Samrat controls (existing)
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
              // Time Slider
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Solar Time',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                          color: Colors.white.withOpacity(0.5),
                        ),
                      ),
                      Text(
                        viewModel.getTimeDisplay(),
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
                    value: viewModel.solarTime,
                    min: 4,
                    max: 20,
                    divisions: 160,
                    activeColor: AppColors.gold,
                    inactiveColor: AppColors.midNavy,
                    onChanged: (value) {
                      viewModel.setSolarTime(value);
                      if (viewModel.isPlaying) {
                        viewModel.togglePlaying();
                      }
                    },
                  ),
                ],
              ),
              const SizedBox(height: 24),
              // Declination Slider
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Solar Declination',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                          color: Colors.white.withOpacity(0.5),
                        ),
                      ),
                      Text(
                        viewModel.getDeclinationDisplay(),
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
                    value: viewModel.declination,
                    min: -1.5708, // -90 degrees
                    max: 1.5708,  // +90 degrees
                    divisions: 180,
                    activeColor: AppColors.cyan,
                    inactiveColor: AppColors.midNavy,
                    onChanged: (value) => viewModel.setDeclination(value),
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
        ],
        // Results display - only for Samrat (Shanku shows results in its own widget)
        if (!isShanku) ...[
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
                        'Shadow Length',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                          color: Colors.white.withOpacity(0.4),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${viewModel.shadowLen.toStringAsFixed(2)}m',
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
                        'Azimuth',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                          color: Colors.white.withOpacity(0.4),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${viewModel.azimuth.toStringAsFixed(1)}°',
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
        ],
      ],
    );
  }

  Widget _buildTheoryTab(BuildContext context) {
    final isShanku = yantra.id == 'shanku';
    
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
                child: Text(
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

  Widget _buildStructureTab(BuildContext context) {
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
        ),
      ],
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
  }) {
    return GestureDetector(
      onTap: () {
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

/// WebView Preview Widget for Samrat Yantra
class _SamratWebViewPreview extends StatefulWidget {
  final YantraDetailViewModel viewModel;
  final VoidCallback onOpenFullscreen;

  const _SamratWebViewPreview({
    required this.viewModel,
    required this.onOpenFullscreen,
  });

  @override
  State<_SamratWebViewPreview> createState() => _SamratWebViewPreviewState();
}

class _SamratWebViewPreviewState extends State<_SamratWebViewPreview> {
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
      ..loadFlutterAsset('assets/samrat_yantra_standalone.html');
  }

  void _injectParameters() {
    final script = '''
      (function() {
        window.postMessage({
          type: 'updateParams',
          solarTime: ${widget.viewModel.solarTime},
          declination: ${widget.viewModel.declination},
          isPlaying: ${widget.viewModel.isPlaying}
        }, '*');
      })();
    ''';
    Future.delayed(const Duration(milliseconds: 500), () {
      _controller.runJavaScript(script);
    });
  }

  void _updateWebViewParams() {
    final script = '''
      window.postMessage({
        type: 'updateParams',
        solarTime: ${widget.viewModel.solarTime},
        declination: ${widget.viewModel.declination},
        isPlaying: ${widget.viewModel.isPlaying}
      }, '*');
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(_SamratWebViewPreview oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.viewModel.solarTime != oldWidget.viewModel.solarTime ||
        widget.viewModel.declination != oldWidget.viewModel.declination ||
        widget.viewModel.isPlaying != oldWidget.viewModel.isPlaying) {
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
                          'Samrat Yantra — Solar Time Simulator',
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

