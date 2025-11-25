import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/calendar_date_model.dart';
import '../view_models/hindu_calendar_view_model.dart';

class CalendarGridWidget extends StatelessWidget {
  final HinduCalendarViewModel viewModel;
  final List<CalendarDateModel> grid;
  final Function(DateTime) onDateSelected;

  const CalendarGridWidget({
    super.key,
    required this.viewModel,
    required this.grid,
    required this.onDateSelected,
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
            childAspectRatio: 1.0,
          ),
          itemCount: grid.length,
          itemBuilder: (context, index) {
            final cell = grid[index];
            return _CalendarDateCell(
              date: cell.date,
              tithiData: cell.tithiData,
              inMonth: cell.inMonth,
              isSelected: _isSameDay(cell.date, viewModel.selectedDate),
              isToday: _isSameDay(cell.date, DateTime.now()),
              onTap: cell.inMonth ? () => onDateSelected(cell.date) : null,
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
  final bool inMonth;
  final bool isSelected;
  final bool isToday;
  final VoidCallback? onTap;

  const _CalendarDateCell({
    required this.date,
    this.tithiData,
    required this.inMonth,
    required this.isSelected,
    required this.isToday,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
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
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.all(6),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '${date.day}',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'serif',
                      color: isSelected
                          ? AppColors.deepNavy
                          : (isToday ? AppColors.gold : Colors.white),
                    ),
                  ),
                  if (inMonth && tithiData != null)
                    Text(
                      '${tithiData!.number}',
                      style: TextStyle(
                        fontSize: 8,
                        fontFamily: 'monospace',
                        color: isSelected
                            ? AppColors.deepNavy.withOpacity(0.6)
                            : Colors.white.withOpacity(0.3),
                      ),
                    ),
                ],
              ),
            ),
            if (inMonth && tithiData != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(6, 0, 6, 6),
                child: Text(
                  tithiData!.name,
                  style: TextStyle(
                    fontSize: 8,
                    fontWeight: FontWeight.w500,
                    color: isSelected
                        ? AppColors.deepNavy.withOpacity(0.9)
                        : AppColors.gold.withOpacity(0.9),
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
          ],
        ),
      ),
    );
  }
}

