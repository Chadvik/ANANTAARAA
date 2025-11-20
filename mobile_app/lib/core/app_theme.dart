import 'package:flutter/material.dart';

const Color kDeepNavy = Color(0xFF2D3E5F);
const Color kMidNavy = Color(0xFF3D4E6F);
const Color kGold = Color(0xFFD4A574);
const Color kCopper = Color(0xFFC4956F);

enum AppScreen {
  onboarding,
  home,
  scientist,
  heritageExplorer,
  heritage3d,
  community,
  skyMap,
  culturalCompass,
  aiGuide,
}

ThemeData buildAppTheme() {
  return ThemeData(
    brightness: Brightness.dark,
    scaffoldBackgroundColor: kDeepNavy,
    colorScheme: ColorScheme.fromSeed(
      seedColor: kGold,
      primary: kGold,
      secondary: kCopper,
      brightness: Brightness.dark,
    ),
    useMaterial3: true,
    textTheme: Typography.whiteMountainView,
  );
}
