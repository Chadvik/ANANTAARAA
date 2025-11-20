import 'package:flutter/material.dart';

import 'core/app_theme.dart';
import 'screens/ai_observation_guide_screen.dart';
import 'screens/community_screen.dart';
import 'screens/cultural_compass_screen.dart';
import 'screens/heritage_3d_mode_screen.dart';
import 'screens/heritage_explorer_screen.dart';
import 'screens/home_screen.dart';
import 'screens/onboarding_screen.dart';
import 'screens/scientist_mode_screen.dart';
import 'screens/sky_map_screen.dart';

void main() {
  runApp(const AnantaraApp());
}

class AnantaraApp extends StatefulWidget {
  const AnantaraApp({super.key});

  @override
  State<AnantaraApp> createState() => _AnantaraAppState();
}

class _AnantaraAppState extends State<AnantaraApp> {
  AppScreen _current = AppScreen.onboarding;

  void _navigate(AppScreen screen) => setState(() => _current = screen);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Anantaaraa',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      home: AnimatedSwitcher(
        duration: const Duration(milliseconds: 400),
        child: _buildScreen(),
      ),
    );
  }

  Widget _buildScreen() {
    switch (_current) {
      case AppScreen.onboarding:
        return OnboardingScreen(onNavigate: _navigate);
      case AppScreen.home:
        return HomeScreen(navigate: _navigate);
      case AppScreen.scientist:
        return ScientistModeScreen(onBack: () => _navigate(AppScreen.home));
      case AppScreen.heritageExplorer:
        return HeritageExplorerScreen(onBack: () => _navigate(AppScreen.home));
      case AppScreen.heritage3d:
        return Heritage3DModeScreen(onBack: () => _navigate(AppScreen.home));
      case AppScreen.community:
        return CommunityScreen(onNavigate: _navigate);
      case AppScreen.skyMap:
        return SkyMapScreen(onBack: () => _navigate(AppScreen.home));
      case AppScreen.culturalCompass:
        return CulturalCompassScreen(onBack: () => _navigate(AppScreen.home));
      case AppScreen.aiGuide:
        return AIObservationGuideScreen(
          onBack: () => _navigate(AppScreen.home),
          onViewSkyMap: () => _navigate(AppScreen.skyMap),
        );
    }
  }
}