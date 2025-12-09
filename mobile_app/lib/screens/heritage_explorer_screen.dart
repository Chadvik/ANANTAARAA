import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/daily_panchangam_model.dart';
import '../widgets/tilt_card.dart';
import '../widgets/glass_card.dart';
import '../widgets/section_header.dart';
import '../widgets/feature_button.dart';
import '../widgets/animated_number.dart';

class HeritageExplorerScreen extends StatelessWidget {
  final Function(String) onChangeTab;

  const HeritageExplorerScreen({super.key, required this.onChangeTab});

  @override
  Widget build(BuildContext context) {
    final panchangam = DailyPanchangam.getDailyPanchangam();

    return Container(
      color: AppColors.deepNavy,
      child: SingleChildScrollView(
        padding: const EdgeInsets.only(bottom: 128),
        child: Column(
          children: [
            const SizedBox(height: 8),
            // Hero Tilt Card
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: TiltCard(
                child: Container(
                  height: 288,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(32),
                    border: Border.all(color: Colors.white.withOpacity(0.05)),
                  ),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(32),
                          child: CachedNetworkImage(
                            imageUrl:
                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect width='800' height='600' fill='%232D3E5F'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='32' fill='%23D4A574' text-anchor='middle' dominant-baseline='middle'%3ESamrat Yantra%3C/text%3E%3C/svg%3E",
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
                        ),
                      Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(32),
                          gradient: LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [
                              Colors.transparent,
                              AppColors.deepNavy.withOpacity(0.3),
                              AppColors.deepNavy,
                            ],
                          ),
                        ),
                      ),
                      Positioned(
                        bottom: 0,
                        left: 0,
                        right: 0,
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.gold,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'Live AR',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                    letterSpacing: 1.2,
                                    color: AppColors.deepNavy,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 8),
                              const Text(
                                'Virtual Jantar Mantar',
                                style: TextStyle(
                                  fontSize: 24,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white,
                                  fontFamily: 'serif',
                                ),
                              ),
                              const SizedBox(height: 4),
                              const Text(
                                'Immersive 3D tour with interactive hotspots and audio guides.',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.white70,
                                ),
                              ),
                              const SizedBox(height: 16),
                              GestureDetector(
                                onTap: () => onChangeTab('arvr'),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 20,
                                    vertical: 8,
                                  ),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withOpacity(0.2),
                                    borderRadius: BorderRadius.circular(20),
                                    border: Border.all(
                                      color: Colors.white.withOpacity(0.2),
                                    ),
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(
                                        Icons.qr_code_scanner,
                                        size: 16,
                                        color: Colors.white,
                                      ),
                                      SizedBox(width: 8),
                                      Text(
                                        'ENTER TOUR',
                                        style: TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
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
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 24),
            // Explore & Learn
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SectionHeader(title: 'Explore & Learn'),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: FeatureButton(
                          icon: Icons.school,
                          label: 'Classroom',
                          onTap: () => onChangeTab('classroom'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: FeatureButton(
                          icon: Icons.search,
                          label: 'Glossary',
                          onTap: () => onChangeTab('glossary'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: FeatureButton(
                          icon: Icons.auto_awesome,
                          label: 'Occasions',
                          onTap: () {},
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            // Cosmic Alignment
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SectionHeader(title: 'Cosmic Alignment'),
                  const SizedBox(height: 12),
                  GlassCard(
                    backgroundColor: AppColors.midNavy.withOpacity(0.3),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Tithi',
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                      letterSpacing: 1.2,
                                      color: AppColors.gold,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    panchangam.tithi,
                                    style: const TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.white,
                                      fontFamily: 'serif',
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  'Moon Phase',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                    letterSpacing: 1.2,
                                    color: AppColors.gold,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    const Icon(
                                      Icons.nightlight_round,
                                      size: 14,
                                      color: Colors.white,
                                    ),
                                    const SizedBox(width: 4),
                                    AnimatedNumber(
                                      value: 82,
                                      suffix: '%',
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 16,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        Container(
                          height: 1,
                          color: Colors.white.withOpacity(0.1),
                        ),
                        const SizedBox(height: 12),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceAround,
                          children: [
                            Column(
                              children: [
                                const Icon(
                                  Icons.wb_sunny,
                                  size: 16,
                                  color: AppColors.copper,
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  panchangam.sunrise,
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.white60,
                                  ),
                                ),
                              ],
                            ),
                            Column(
                              children: [
                                const Icon(
                                  Icons.nightlight_round,
                                  size: 16,
                                  color: Colors.blue,
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  panchangam.sunset,
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.white60,
                                  ),
                                ),
                              ],
                            ),
                            Column(
                              children: [
                                const Icon(
                                  Icons.star,
                                  size: 16,
                                  color: AppColors.gold,
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  panchangam.nakshatra,
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.white60,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
