import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../core/app_theme.dart';
import '../view_models/hindu_calendar_view_model.dart';
import '../widgets/calendar_grid_widget.dart';
import '../widgets/panchang_details_widget.dart';
import '../widgets/moon_phase_widget.dart';
import '../widgets/live_clock_widget.dart';
import '../widgets/glass_card.dart';

class HinduCalendarScreen extends StatelessWidget {
  const HinduCalendarScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => HinduCalendarViewModel(),
      child: Scaffold(
        backgroundColor: AppColors.deepNavy,
        body: SafeArea(
          child: Consumer<HinduCalendarViewModel>(
            builder: (context, viewModel, _) {
              return SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Header
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Hindu Panchang',
                              style: TextStyle(
                                fontSize: 28,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'serif',
                                color: Colors.white,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Vedic Calendar & Moon Phases',
                              style: TextStyle(
                                fontSize: 12,
                                color: Colors.white.withOpacity(0.6),
                              ),
                            ),
                          ],
                        ),
                        Row(
                          children: [
                            // Language toggle
                            IconButton(
                              icon: const Icon(Icons.language, color: AppColors.gold),
                              onPressed: viewModel.toggleLanguage,
                              tooltip: viewModel.language == 'en' ? 'Switch to Hindi' : 'Switch to English',
                            ),
                            // Location badge
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: AppColors.gold.withOpacity(0.1),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(color: AppColors.gold.withOpacity(0.2)),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(Icons.location_on, size: 14, color: AppColors.gold),
                                  const SizedBox(width: 4),
                                  Text(
                                    'Ujjain',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.gold,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Moon Phase Visualization
                    MoonPhaseWidget(
                      phaseAngle: viewModel.phaseAngle,
                      phaseLabel: viewModel.phaseLabel,
                      size: 280,
                    ),
                    const SizedBox(height: 24),

                    // Selected Date Display
                    GlassCard(
                      backgroundColor: Colors.white.withOpacity(0.05),
                      child: Column(
                        children: [
                          Text(
                            '${viewModel.selectedDate.day}',
                            style: const TextStyle(
                              fontSize: 64,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'serif',
                              color: Colors.white,
                            ),
                          ),
                          Text(
                            DateFormat('MMMM yyyy', viewModel.language == 'hi' ? 'hi_IN' : 'en_US')
                                .format(viewModel.selectedDate),
                            style: TextStyle(
                              fontSize: 16,
                              color: Colors.white.withOpacity(0.6),
                              letterSpacing: 1.2,
                            ),
                          ),
                          if (viewModel.panchang != null) ...[
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                              decoration: BoxDecoration(
                                color: AppColors.gold.withOpacity(0.1),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(color: AppColors.gold.withOpacity(0.2)),
                              ),
                              child: Text(
                                viewModel.panchang!.tithi.paksha,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.gold,
                                  letterSpacing: 1.2,
                                ),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Panchang Details
                    if (viewModel.isLoading)
                      const Center(
                        child: Padding(
                          padding: EdgeInsets.all(32.0),
                          child: CircularProgressIndicator(
                            valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                          ),
                        ),
                      )
                    else if (viewModel.panchang != null)
                      PanchangDetailsWidget(
                        panchang: viewModel.panchang!,
                        language: viewModel.language,
                      )
                    else
                      Container(
                        padding: const EdgeInsets.all(32),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.05),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Center(
                          child: Text(
                            'Error loading panchang data',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.6),
                            ),
                          ),
                        ),
                      ),
                    const SizedBox(height: 24),

                    // Live Clock & Ayanamsa
                    LiveClockWidget(
                      currentTime: viewModel.currentTime,
                      ayanamsa: viewModel.panchang?.ayanamsa ?? 24.11,
                    ),
                    const SizedBox(height: 24),

                    // Calendar Grid
                    GlassCard(
                      backgroundColor: Colors.white.withOpacity(0.05),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Month Navigation
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    _getMonthName(viewModel.viewMonth, viewModel.language),
                                    style: const TextStyle(
                                      fontSize: 24,
                                      fontWeight: FontWeight.bold,
                                      fontFamily: 'serif',
                                      color: Colors.white,
                                    ),
                                  ),
                                  Text(
                                    '${viewModel.viewYear}',
                                    style: TextStyle(
                                      fontSize: 16,
                                      color: Colors.white.withOpacity(0.4),
                                    ),
                                  ),
                                ],
                              ),
                              Row(
                                children: [
                                  IconButton(
                                    icon: const Icon(Icons.chevron_left, color: AppColors.gold),
                                    onPressed: viewModel.previousMonth,
                                  ),
                                  IconButton(
                                    icon: const Icon(Icons.chevron_right, color: AppColors.gold),
                                    onPressed: viewModel.nextMonth,
                                  ),
                                ],
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          CalendarGridWidget(
                            viewModel: viewModel,
                            grid: viewModel.monthGrid,
                            onDateSelected: viewModel.selectDate,
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              const Icon(Icons.info_outline, size: 14, color: Colors.white30),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Detailed Panchangam is fetched from astronomical API.',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: Colors.white.withOpacity(0.3),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 32),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  String _getMonthName(int month, String language) {
    if (language == 'hi') {
      const months = [
        'जनवरी',
        'फरवरी',
        'मार्च',
        'अप्रैल',
        'मई',
        'जून',
        'जुलाई',
        'अगस्त',
        'सितंबर',
        'अक्टूबर',
        'नवंबर',
        'दिसंबर'
      ];
      return months[month - 1];
    } else {
      return DateFormat('MMMM').format(DateTime(2024, month, 1));
    }
  }
}

