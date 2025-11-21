import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../widgets/gold_logo.dart';
import '../widgets/star_field.dart';

class OnboardingScreen extends StatelessWidget {
  final Function(AppMode) onNavigate;

  const OnboardingScreen({super.key, required this.onNavigate});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topRight,
            end: Alignment.bottomLeft,
            colors: [
              AppColors.deepNavy,
              AppColors.midNavy,
              AppColors.deepNavy,
            ],
          ),
        ),
        child: Stack(
          children: [
            const StarField(),
            Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const SizedBox(height: 40),
                    Container(
                      constraints: const BoxConstraints(maxWidth: 400),
                      padding: const EdgeInsets.all(32),
                      decoration: BoxDecoration(
                        color: AppColors.glass,
                        borderRadius: BorderRadius.circular(32),
                        border: Border.all(color: AppColors.glassBorder),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.3),
                            blurRadius: 40,
                            offset: const Offset(0, 20),
                          ),
                        ],
                      ),
                      child: Column(
                        children: [
                          const SizedBox(height: 20),
                          const GoldLogo(size: 90),
                          const SizedBox(height: 24),
                          const Text(
                            'ANANTAARAA',
                            style: TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 3.2,
                              color: AppColors.gold,
                              fontFamily: 'serif',
                            ),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            width: 128,
                            height: 2,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  Colors.transparent,
                                  AppColors.gold,
                                  Colors.transparent,
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(height: 24),
                          const Text(
                            'JOURNEY THROUGH\nCOSMIC WISDOM',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                              letterSpacing: 4,
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(height: 12),
                          const Text(
                            "Unlocking Bharat's Astronomical Heritage with Modern Technology",
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 14,
                              color: Colors.white70,
                              height: 1.5,
                              fontWeight: FontWeight.w300,
                            ),
                          ),
                          const SizedBox(height: 32),
                          Text(
                            'CHOOSE YOUR JOURNEY',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 2.4,
                              color: Colors.white.withOpacity(0.4),
                            ),
                          ),
                          const SizedBox(height: 16),
                          _buildModeButton(
                            context,
                            'HERITAGE EXPLORER',
                            'AR Tours, Stories & Culture',
                            Icons.explore,
                            AppMode.heritage,
                            true,
                          ),
                          const SizedBox(height: 12),
                          _buildModeButton(
                            context,
                            'SCIENTIST MODE',
                            'Simulations & Blueprints',
                            Icons.science,
                            AppMode.scientist,
                            false,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildModeButton(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    AppMode mode,
    bool isPrimary,
  ) {
    return GestureDetector(
      onTap: () => onNavigate(mode),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isPrimary ? AppColors.gold : Colors.transparent,
          borderRadius: BorderRadius.circular(16),
          border: isPrimary
              ? null
              : Border.all(color: AppColors.gold.withOpacity(0.3)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                      color: isPrimary ? AppColors.deepNavy : AppColors.gold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 10,
                      color: isPrimary
                          ? AppColors.deepNavy.withOpacity(0.8)
                          : Colors.white70,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              icon,
              size: 20,
              color: isPrimary ? AppColors.deepNavy : AppColors.gold,
            ),
          ],
        ),
      ),
    );
  }
}
