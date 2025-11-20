import 'dart:math';

import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../widgets/animated_star_field.dart';
import '../widgets/gold_logo.dart';

class OnboardingScreen extends StatelessWidget {
  const OnboardingScreen({super.key, required this.onNavigate});

  final void Function(AppScreen) onNavigate;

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
            const Positioned.fill(child: AnimatedStarField(starCount: 40)),
            SafeArea(
              child: Center(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(24),
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(32),
                      border: Border.all(color: kGold.withOpacity(0.2)),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.3),
                          blurRadius: 40,
                          offset: const Offset(0, 20),
                        ),
                      ],
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const SizedBox(height: 12),
                          const GoldLogo(size: 90),
                          const SizedBox(height: 18),
                          Text(
                            'ANANTAARAA',
                            style: Theme.of(context).textTheme.headlineSmall
                                ?.copyWith(
                                  color: kGold,
                                  letterSpacing: 6,
                                  fontWeight: FontWeight.bold,
                                ),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            height: 2,
                            width: MediaQuery.of(context).size.width * 0.4,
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
                          const SizedBox(height: 20),
                          Text(
                            'JOURNEY THROUGH\nCOSMIC WISDOM',
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.titleLarge
                                ?.copyWith(
                                  fontWeight: FontWeight.w600,
                                  letterSpacing: 2,
                                ),
                          ),
                          const SizedBox(height: 12),
                          Text(
                            "Unlocking Bharat's Astronomical Heritage with Modern Technology",
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.bodyMedium
                                ?.copyWith(color: Colors.white70, height: 1.5),
                          ),
                          const SizedBox(height: 32),
                          Text(
                            'CHOOSE YOUR JOURNEY',
                            style: Theme.of(context).textTheme.titleSmall
                                ?.copyWith(
                                  letterSpacing: 1.5,
                                  color: Colors.white70,
                                  fontWeight: FontWeight.bold,
                                ),
                          ),
                          const SizedBox(height: 20),
                          Row(
                            children: [
                              Expanded(
                                child: _ModeCard(
                                  title: 'HERITAGE\nEXPLORER\nMODE',
                                  subtitle:
                                      'Immerse in virtual tours, historical insights & cultural contexts',
                                  accent: Colors.white.withOpacity(0.1),
                                  buttonLabel: 'EXPLORE',
                                  onPressed: () =>
                                      onNavigate(AppScreen.heritageExplorer),
                                ),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: _ModeCard(
                                  title: 'SCIENTIST\nMODE',
                                  subtitle:
                                      'Generate yantra designs, validate builds & predict celestial events',
                                  accent: kGold,
                                  buttonLabel: 'INNOVATE',
                                  onPressed: () =>
                                      onNavigate(AppScreen.scientist),
                                  darkText: true,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 24),
                          TextButton(
                            onPressed: () => onNavigate(AppScreen.home),
                            child: const Text(
                              'Skip for now',
                              style: TextStyle(
                                color: Colors.white70,
                                fontSize: 16,
                              ),
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Powered by Ancient Wisdom & Modern Innovation',
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: Colors.white38,
                                  letterSpacing: 2,
                                ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
            const Positioned(
              top: 80,
              left: 60,
              child: _FloatingGlyph(clockwise: true),
            ),
            const Positioned(bottom: 120, right: 60, child: _FloatingCircle()),
          ],
        ),
      ),
    );
  }
}

class _ModeCard extends StatelessWidget {
  const _ModeCard({
    required this.title,
    required this.subtitle,
    required this.onPressed,
    required this.buttonLabel,
    required this.accent,
    this.darkText = false,
  });

  final String title;
  final String subtitle;
  final VoidCallback onPressed;
  final String buttonLabel;
  final Color accent;
  final bool darkText;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        color: accent,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: Theme.of(context).textTheme.titleSmall?.copyWith(
              color: darkText ? kDeepNavy : Colors.white,
              letterSpacing: 1.5,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            subtitle,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: darkText ? kDeepNavy.withOpacity(0.7) : Colors.white70,
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: onPressed,
            style: ElevatedButton.styleFrom(
              backgroundColor: darkText ? kDeepNavy : kGold,
              foregroundColor: darkText ? kGold : kDeepNavy,
              minimumSize: const Size(double.infinity, 40),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
            ),
            child: Text(buttonLabel),
          ),
        ],
      ),
    );
  }
}

class _FloatingGlyph extends StatelessWidget {
  const _FloatingGlyph({this.clockwise = true});

  final bool clockwise;

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(seconds: 12),
      curve: Curves.linear,
      builder: (context, value, child) {
        return Transform.translate(
          offset: Offset(0, sin(value * pi * 2) * 10),
          child: Transform.rotate(
            angle: (clockwise ? 1 : -1) * value * pi * 2,
            child: child,
          ),
        );
      },
      child: const Icon(Icons.star, size: 56, color: Colors.white24),
    );
  }
}

class _FloatingCircle extends StatelessWidget {
  const _FloatingCircle();

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(seconds: 10),
      builder: (context, value, child) {
        return Transform.translate(
          offset: Offset(0, cos(value * pi * 2) * 12),
          child: child,
        );
      },
      child: Container(
        width: 60,
        height: 60,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white24, width: 2),
        ),
      ),
    );
  }
}
