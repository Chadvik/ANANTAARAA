import 'package:flutter/material.dart';

// --- THEME CONSTANTS ---
class AppColors {
  static const Color deepNavy = Color(0xFF2D3E5F);
  static const Color midNavy = Color(0xFF3D4E6F);
  static const Color gold = Color(0xFFD4A574);
  static const Color copper = Color(0xFFC4956F);
  static const Color white = Color(0xFFFFFFFF);
  static const Color glass = Color.fromRGBO(255, 255, 255, 0.08);
  static const Color glassBorder = Color.fromRGBO(212, 165, 116, 0.2);
  static const Color cyan = Color(0xFF06B6D4);
}

enum AppScreen {
  auth,
  onboarding,
  home,
  community,
  arvr,
  classroom,
  compare,
  profile,
  docs,
  hinduCalendar,
  panorama,
  fcmToken,
  glossary,
  kundali,
  // Legacy screens - kept for compatibility but not used
  scientist,
  heritageExplorer,
  heritage3d,
  skyMap,
  culturalCompass,
  aiGuide,
}

ThemeData buildAppTheme() {
  return ThemeData(
    brightness: Brightness.dark,
    scaffoldBackgroundColor: AppColors.deepNavy,
    colorScheme: ColorScheme.fromSeed(
      seedColor: AppColors.gold,
      primary: AppColors.gold,
      secondary: AppColors.copper,
      brightness: Brightness.dark,
    ),
    useMaterial3: true,
    textTheme: Typography.whiteMountainView.copyWith(
      displayLarge: const TextStyle(
        fontFamily: 'serif',
        fontWeight: FontWeight.bold,
      ),
    ),
  );
}
