// OLD SCREEN - COMMENTED OUT - Using new main.dart structure instead
/*
import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../widgets/animated_star_field.dart';
import '../widgets/gold_logo.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.navigate});

  final void Function(AppScreen) navigate;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _bottomIndex = 0;

  void _handleNavTap(int index) {
    setState(() => _bottomIndex = index);
    switch (index) {
      case 0:
        break;
      case 1:
        widget.navigate(AppScreen.scientist);
        break;
      case 2:
        widget.navigate(AppScreen.heritageExplorer);
        break;
      case 3:
        widget.navigate(AppScreen.community);
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [kDeepNavy, kMidNavy, kDeepNavy],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
        ),
        child: Stack(
          children: [
            const Positioned.fill(child: AnimatedStarField(starCount: 60)),
            SafeArea(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 120),
                children: [
                  const SizedBox(height: 12),
                  Center(
                    child: Column(
                      children: [
                        const GoldLogo(size: 60),
                        const SizedBox(height: 12),
                        Text(
                          'ANANTAARAA',
                          style: Theme.of(context).textTheme.titleMedium
                              ?.copyWith(
                                color: kGold,
                                letterSpacing: 5,
                                fontWeight: FontWeight.bold,
                              ),
                        ),
                        const SizedBox(height: 4),
                        Container(
                          height: 2,
                          width: 140,
                          decoration: const BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                Colors.transparent,
                                kGold,
                                Colors.transparent,
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Journey Through Cosmic Wisdom',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'COSMIC GATEWAY',
                          style: Theme.of(context).textTheme.titleMedium
                              ?.copyWith(
                                letterSpacing: 4,
                                fontWeight: FontWeight.w700,
                              ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  _DailyCard(
                    onViewSkyMap: () => widget.navigate(AppScreen.skyMap),
                  ),
                  const SizedBox(height: 16),
                  _QuickCard(
                    icon: Icons.compass_calibration,
                    title: 'SCIENTIST MODE',
                    subtitle: 'Yantra Design & Validation',
                    onTap: () => widget.navigate(AppScreen.scientist),
                  ),
                  const SizedBox(height: 12),
                  _QuickCard(
                    icon: Icons.temple_hindu,
                    title: 'HERITAGE MODE',
                    subtitle: 'Immersive Tours & History',
                    onTap: () => widget.navigate(AppScreen.heritageExplorer),
                  ),
                  const SizedBox(height: 16),
                  _CulturalCard(
                    onTap: () => widget.navigate(AppScreen.culturalCompass),
                  ),
                  const SizedBox(height: 16),
                  _HomeCommunityCard(
                    onTap: () => widget.navigate(AppScreen.community),
                  ),
                  const SizedBox(height: 16),
                  _AIGuideCard(onTap: () => widget.navigate(AppScreen.aiGuide)),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.95),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.1),
              blurRadius: 12,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: SafeArea(
          child: BottomNavigationBar(
            currentIndex: _bottomIndex,
            onTap: _handleNavTap,
            type: BottomNavigationBarType.fixed,
            selectedItemColor: kDeepNavy,
            unselectedItemColor: Colors.grey,
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.home_outlined),
                label: 'Home',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.compass_calibration_outlined),
                label: 'Scientist',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.temple_hindu_outlined),
                label: 'Heritage',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.people_alt_outlined),
                label: 'Community',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DailyCard extends StatelessWidget {
  const _DailyCard({required this.onViewSkyMap});

  final VoidCallback onViewSkyMap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: Colors.white24),
      ),
      padding: const EdgeInsets.all(20),
      child: Row(
        children: [
          SizedBox(
            width: 120,
            height: 120,
            child: CustomPaint(painter: _MoonPainter()),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'DAILY CELESTIAL VIEW',
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                    letterSpacing: 1.5,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'NOV 12, 2024 • 7:30 PM',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                const SizedBox(height: 12),
                ElevatedButton(
                  onPressed: onViewSkyMap,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: kGold,
                    foregroundColor: kDeepNavy,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24),
                    ),
                  ),
                  child: const Text('EXPLORE SKY MAP'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _QuickCard extends StatelessWidget {
  const _QuickCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.onTap,
  });

  final String title;
  final String subtitle;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.08),
          borderRadius: BorderRadius.circular(24),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        child: Row(
          children: [
            CircleAvatar(
              backgroundColor: kGold,
              child: Icon(icon, color: kDeepNavy),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: Theme.of(
                      context,
                    ).textTheme.bodySmall?.copyWith(color: Colors.white70),
                  ),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: Colors.white70),
          ],
        ),
      ),
    );
  }
}

class _CulturalCard extends StatelessWidget {
  const _CulturalCard({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(28),
      ),
      padding: const EdgeInsets.all(18),
      child: Row(
        children: [
          Container(
            width: 110,
            height: 110,
            decoration: BoxDecoration(
              color: const Color(0xFF4A5A75),
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Icon(Icons.temple_hindu, size: 48, color: kGold),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'CULTURAL COMPASS & PANCHANG',
                  style: Theme.of(
                    context,
                  ).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text(
                  'Today\'s Panchang: Shulla Pasha Dashami',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 12),
                ElevatedButton(
                  onPressed: onTap,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: kGold,
                    foregroundColor: kDeepNavy,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24),
                    ),
                  ),
                  child: const Text('VIEW CULTURAL CALENDAR'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HomeCommunityCard extends StatelessWidget {
  const _HomeCommunityCard({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(28),
      ),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'COMMUNITY SHOWCASE',
            style: Theme.of(
              context,
            ).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          Row(
            children:
                [Colors.blueGrey, Colors.black54, Colors.blueGrey.shade300]
                    .map(
                      (color) => Expanded(
                        child: Container(
                          height: 80,
                          margin: const EdgeInsets.symmetric(horizontal: 4),
                          decoration: BoxDecoration(
                            color: color,
                            borderRadius: BorderRadius.circular(16),
                          ),
                        ),
                      ),
                    )
                    .toList(),
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: onTap,
            style: ElevatedButton.styleFrom(
              backgroundColor: kGold,
              foregroundColor: kDeepNavy,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
            ),
            child: const Text('JOIN THE COMMUNITY'),
          ),
        ],
      ),
    );
  }
}

class _AIGuideCard extends StatelessWidget {
  const _AIGuideCard({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(28),
      ),
      padding: const EdgeInsets.all(18),
      child: Column(
        children: [
          Text(
            'AI OBSERVATION GUIDE',
            style: Theme.of(
              context,
            ).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'Tap for realtime celestial assistance',
            style: Theme.of(context).textTheme.bodySmall,
          ),
          const SizedBox(height: 16),
          GestureDetector(
            onTap: onTap,
            child: Container(
              width: 70,
              height: 70,
              decoration: const BoxDecoration(
                color: kGold,
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.mic, color: kDeepNavy, size: 32),
            ),
          ),
        ],
      ),
    );
  }
}

class _MoonPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = kGold;
    canvas.drawCircle(size.center(Offset.zero), size.width / 2.5, paint);
    paint.color = kDeepNavy;
    canvas.drawCircle(
      size.center(const Offset(10, 0)),
      size.width / 2.5,
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
*/
