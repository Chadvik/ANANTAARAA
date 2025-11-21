import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../widgets/gold_logo.dart';

class LoadingScreen extends StatelessWidget {
  final AppMode mode;

  const LoadingScreen({super.key, required this.mode});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Stack(
              alignment: Alignment.center,
              children: [
                SizedBox(
                  width: 64,
                  height: 64,
                  child: CircularProgressIndicator(
                    strokeWidth: 4,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      AppColors.gold.withOpacity(0.3),
                    ),
                    backgroundColor: AppColors.gold,
                  ),
                ),
                const GoldLogo(size: 24),
              ],
            ),
            const SizedBox(height: 16),
            Text(
              'Initializing ${mode == AppMode.heritage ? 'Explorer' : 'Lab'}...',
              style: TextStyle(
                color: AppColors.gold,
                fontSize: 12,
                fontWeight: FontWeight.bold,
                letterSpacing: 2,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

