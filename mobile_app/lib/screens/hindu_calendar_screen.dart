import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../core/app_theme.dart';
import '../models/calendar_date_model.dart';
import '../view_models/hindu_calendar_view_model.dart';
import '../widgets/calendar_day_detail_sheet.dart';
import '../widgets/calendar_grid_widget.dart';
import '../widgets/glass_card.dart';
import '../widgets/live_clock_widget.dart';
import '../widgets/moon_phase_widget.dart';
import '../widgets/panchang_details_widget.dart';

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
            builder: (context, vm, _) {
              return SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 48),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _HeaderBar(viewModel: vm),
                    const SizedBox(height: 20),
                    _LocationControls(viewModel: vm),
                    const SizedBox(height: 24),
                    MoonPhaseWidget(
                      phaseInfo: vm.moonPhaseInfo,
                      size: 280,
                    ),
                    const SizedBox(height: 24),
                    _SelectedDatePanel(viewModel: vm),
                    const SizedBox(height: 24),
                    if (vm.isLoading)
                      const Center(
                        child: Padding(
                          padding: EdgeInsets.all(32),
                          child: CircularProgressIndicator(
                            valueColor: AlwaysStoppedAnimation<Color>(
                              AppColors.gold,
                            ),
                          ),
                        ),
                      )
                    else if (vm.panchang != null)
                      PanchangDetailsWidget(
                        panchang: vm.panchang!,
                        language: vm.language,
                        festival: vm.activeFestival,
                      )
                    else
                      const _InfoCard(
                        icon: Icons.error_outline,
                        message: 'Unable to load Panchang data.',
                      ),
                    const SizedBox(height: 24),
                    LiveClockWidget(
                      currentTime: vm.currentTime,
                      ayanamsa: vm.panchang?.ayanamsa ?? 24.11,
                    ),
                    const SizedBox(height: 24),
                    _CalendarSection(viewModel: vm),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

class _HeaderBar extends StatelessWidget {
  final HinduCalendarViewModel viewModel;

  const _HeaderBar({required this.viewModel});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Hindu Panchang',
              style: TextStyle(
                fontSize: 30,
                fontWeight: FontWeight.bold,
                fontFamily: 'serif',
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              'Dynamic Vedic Almanac',
              style: TextStyle(
                fontSize: 13,
                color: Colors.white.withOpacity(0.7),
              ),
            ),
          ],
        ),
        Column(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.08),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.white.withOpacity(0.08)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.location_on,
                      size: 14, color: AppColors.gold),
                  const SizedBox(width: 4),
                  Text(
                    viewModel.location.label,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
            IconButton(
              icon: const Icon(Icons.language, color: AppColors.gold),
              onPressed: viewModel.toggleLanguage,
              tooltip: viewModel.language == 'en'
                  ? 'Switch to Hindi'
                  : 'Switch to English',
            ),
          ],
        ),
      ],
    );
  }
}

class _LocationControls extends StatelessWidget {
  final HinduCalendarViewModel viewModel;

  const _LocationControls({required this.viewModel});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: ElevatedButton(
                onPressed: viewModel.isLocating ? null : viewModel.locateMe,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.gold.withOpacity(0.12),
                  foregroundColor: AppColors.gold,
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                    side: BorderSide(
                      color: AppColors.gold.withOpacity(0.3),
                    ),
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      viewModel.isLocating
                          ? Icons.sync
                          : Icons.my_location_outlined,
                      size: 16,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      viewModel.isLocating ? 'Detecting...' : 'Use my location',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            OutlinedButton(
              onPressed: viewModel.toggleSearch,
              style: OutlinedButton.styleFrom(
                foregroundColor: Colors.white,
                side: const BorderSide(color: Colors.white24),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(18),
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(viewModel.showSearch ? Icons.close : Icons.search,
                      size: 16),
                  const SizedBox(width: 6),
                  Text(
                    viewModel.showSearch ? 'Close' : 'Search city',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                ],
              ),
            ),
          ],
        ),
        if (viewModel.showSearch) ...[
          const SizedBox(height: 12),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.black.withOpacity(0.35),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.white.withOpacity(0.05)),
            ),
            child: Column(
              children: [
                TextField(
                  autofocus: true,
                  onChanged: viewModel.updateSearchQuery,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Search for a city...',
                    hintStyle:
                        TextStyle(color: Colors.white.withOpacity(0.5)),
                    prefixIcon:
                        const Icon(Icons.search, color: AppColors.gold),
                    filled: true,
                    fillColor: Colors.white.withOpacity(0.05),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(20),
                      borderSide: BorderSide.none,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                if (viewModel.suggestions.isEmpty &&
                    viewModel.searchQuery.length < 3)
                  Text(
                    'Type at least 3 characters to explore worldwide cities.',
                    style: TextStyle(
                      color: Colors.white.withOpacity(0.6),
                      fontSize: 12,
                    ),
                  ),
                if (viewModel.suggestions.isNotEmpty)
                  Column(
                    children: viewModel.suggestions.map((suggestion) {
                      return ListTile(
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.pin_drop_outlined,
                            color: AppColors.gold, size: 18),
                        title: Text(
                          suggestion.title,
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        subtitle: Text(
                          suggestion.subtitle,
                          style: TextStyle(
                            color: Colors.white.withOpacity(0.6),
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        onTap: () => viewModel.selectCity(suggestion),
                      );
                    }).toList(),
                  ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

class _SelectedDatePanel extends StatelessWidget {
  final HinduCalendarViewModel viewModel;

  const _SelectedDatePanel({required this.viewModel});

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      backgroundColor: Colors.white.withOpacity(0.05),
      child: Column(
        children: [
          Text(
            '${viewModel.selectedDate.day}',
            style: const TextStyle(
              fontSize: 70,
              fontWeight: FontWeight.bold,
              fontFamily: 'serif',
              color: Colors.white,
            ),
          ),
          Text(
            DateFormat('MMMM yyyy',
                    viewModel.language == 'hi' ? 'hi_IN' : 'en_US')
                .format(viewModel.selectedDate),
            style: TextStyle(
              fontSize: 16,
              color: Colors.white.withOpacity(0.7),
              letterSpacing: 1.2,
            ),
          ),
          if (viewModel.panchang != null) ...[
            const SizedBox(height: 12),
            Container(
              padding:
                  const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: AppColors.gold.withOpacity(0.12),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppColors.gold.withOpacity(0.3)),
              ),
              child: Text(
                viewModel.panchang!.tithi.paksha,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  color: AppColors.gold,
                  letterSpacing: 1.2,
                ),
              ),
            ),
            if (viewModel.activeFestival != null) ...[
              const SizedBox(height: 8),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                decoration: BoxDecoration(
                  color: Colors.redAccent.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  viewModel.activeFestival!,
                  style: const TextStyle(
                    color: Colors.redAccent,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ],
        ],
      ),
    );
  }
}

class _CalendarSection extends StatelessWidget {
  final HinduCalendarViewModel viewModel;

  const _CalendarSection({required this.viewModel});

  @override
  Widget build(BuildContext context) {
    final monthLabel = DateFormat(
      'MMMM',
      viewModel.language == 'hi' ? 'hi_IN' : 'en_US',
    ).format(DateTime(viewModel.viewYear, viewModel.viewMonth, 1));

    return GlassCard(
      backgroundColor: Colors.white.withOpacity(0.05),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    monthLabel,
                    style: const TextStyle(
                      fontSize: 26,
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
                    icon:
                        const Icon(Icons.chevron_left, color: AppColors.gold),
                    onPressed: viewModel.previousMonth,
                  ),
                  IconButton(
                    icon:
                        const Icon(Icons.chevron_right, color: AppColors.gold),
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
            onCellTap: (cell) => _showDayPopup(context, viewModel, cell),
            onCellDetail: (cell) => _openDayDetails(context, cell),
          ),
          const SizedBox(height: 16),
          const _InfoCard(
            icon: Icons.info_outline,
            message:
                'Panchang data is generated locally via astronomy math—no internet required for browsing.',
          ),
        ],
      ),
    );
  }

  void _openDayDetails(BuildContext context, CalendarDateModel cell) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.deepNavy,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (_) => CalendarDayDetailSheet(
        cell: cell,
        locationLabel: viewModel.location.label,
        onSelectDate: () {
          Navigator.of(context).pop();
          viewModel.selectDate(cell.date);
        },
      ),
    );
  }

  void _showDayPopup(
    BuildContext context,
    HinduCalendarViewModel viewModel,
    CalendarDateModel cell,
  ) {
    showDialog(
      context: context,
      barrierDismissible: true,
      barrierColor: Colors.black.withOpacity(0.7),
      builder: (_) => Dialog(
        backgroundColor: AppColors.deepNavy,
        insetPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(28),
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxHeight: 520),
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
            child: CalendarDayDetailContent(
              cell: cell,
              locationLabel: viewModel.location.label,
              onSelectDate: () {
                Navigator.of(context).pop();
                viewModel.selectDate(cell.date);
              },
              showHandle: false,
            ),
          ),
        ),
      ),
    );
  }
}

class _InfoCard extends StatelessWidget {
  final IconData icon;
  final String message;

  const _InfoCard({
    required this.icon,
    required this.message,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.03),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Row(
        children: [
          Icon(icon, size: 16, color: Colors.white54),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              message,
              style: TextStyle(
                color: Colors.white.withOpacity(0.6),
                fontSize: 12,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
