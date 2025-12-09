import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/calendar_date_model.dart';
import '../view_models/hindu_calendar_view_model.dart';

class CalendarGridWidget extends StatelessWidget {
  final HinduCalendarViewModel viewModel;
  final List<CalendarDateModel> grid;
  final Function(DateTime) onDateSelected;
  final void Function(CalendarDateModel cell)? onCellTap;
  final void Function(CalendarDateModel cell)? onCellDetail;

  const CalendarGridWidget({
    super.key,
    required this.viewModel,
    required this.grid,
    required this.onDateSelected,
    this.onCellTap,
    this.onCellDetail,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Weekday headers
        Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: Colors.black.withOpacity(0.2),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white.withOpacity(0.05)),
          ),
          child: Row(
            children: _getWeekdayLabels().map((label) {
              return Expanded(
                child: Center(
                  child: Text(
                    label,
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                      color: AppColors.gold,
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 12),
        // Calendar grid
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 7,
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 0.75,
          ),
          itemCount: grid.length,
          itemBuilder: (context, index) {
            final cell = grid[index];
            return _CalendarDateCell(
              date: cell.date,
              tithiData: cell.tithiData,
              nakshatra: cell.nakshatra,
              sunriseLabel: cell.sunriseDisplay,
              festival: cell.festival,
              isShuklaPaksha: cell.isShuklaPaksha,
              inMonth: cell.inMonth,
              isSelected: _isSameDay(cell.date, viewModel.selectedDate),
              isToday: _isSameDay(cell.date, DateTime.now()),
              onTap: cell.inMonth
                  ? () {
                      onDateSelected(cell.date);
                      onCellTap?.call(cell);
                    }
                  : null,
              onLongPress: cell.inMonth && onCellDetail != null
                  ? () => onCellDetail!(cell)
                  : null,
            );
          },
        ),
      ],
    );
  }

  List<String> _getWeekdayLabels() {
    if (viewModel.language == 'hi') {
      return ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
    }
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  }

  bool _isSameDay(DateTime date1, DateTime date2) {
    return date1.year == date2.year &&
        date1.month == date2.month &&
        date1.day == date2.day;
  }
}

class _CalendarDateCell extends StatelessWidget {
  final DateTime date;
  final TithiData? tithiData;
  final String? nakshatra;
  final String? sunriseLabel;
  final String? festival;
  final bool? isShuklaPaksha;
  final bool inMonth;
  final bool isSelected;
  final bool isToday;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;

  const _CalendarDateCell({
    required this.date,
    this.tithiData,
    this.nakshatra,
    this.sunriseLabel,
    this.festival,
    this.isShuklaPaksha,
    required this.inMonth,
    required this.isSelected,
    required this.isToday,
    this.onTap,
    this.onLongPress,
  });

  @override
  Widget build(BuildContext context) {
    final Color accentColor = isSelected
        ? AppColors.deepNavy
        : (isShuklaPaksha ?? true ? AppColors.gold : Colors.blueGrey.shade200);

    return GestureDetector(
      onTap: onTap,
      onLongPress: onLongPress,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.gold
              : (isToday
                  ? AppColors.gold.withOpacity(0.1)
                  : (inMonth
                      ? Colors.white.withOpacity(0.05)
                      : Colors.transparent)),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected
                ? AppColors.gold
                : (isToday
                    ? AppColors.gold.withOpacity(0.3)
                    : Colors.white.withOpacity(0.05)),
            width: isSelected ? 2 : 1,
          ),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: AppColors.gold.withOpacity(0.3),
                    blurRadius: 20,
                    spreadRadius: 0,
                  ),
                ]
              : null,
        ),
        child: Padding(
          padding: const EdgeInsets.all(8),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final bool showIndicator = inMonth &&
                  (festival != null || tithiData != null || nakshatra != null);
              final Color indicatorColor = festival != null
                  ? Colors.redAccent
                  : (tithiData != null
                      ? accentColor
                      : Colors.white.withOpacity(
                          isSelected ? 0.9 : (isToday ? 0.7 : 0.4),
                        ));
              return Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Text(
                    '${date.day}',
                    style: TextStyle(
                      fontSize: constraints.maxHeight < 60 ? 16 : 20,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'serif',
                      color: isSelected
                          ? AppColors.deepNavy
                          : (isToday ? AppColors.gold : Colors.white),
                    ),
                  ),
                  if (showIndicator)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Container(
                        width: 18,
                        height: 4,
                        decoration: BoxDecoration(
                          color: indicatorColor,
                          borderRadius: BorderRadius.circular(999),
                        ),
                      ),
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

