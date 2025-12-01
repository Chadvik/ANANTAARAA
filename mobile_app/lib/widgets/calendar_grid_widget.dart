import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/calendar_date_model.dart';
import '../view_models/hindu_calendar_view_model.dart';

class CalendarGridWidget extends StatelessWidget {
  final HinduCalendarViewModel viewModel;
  final List<CalendarDateModel> grid;
  final Function(DateTime) onDateSelected;
  final void Function(CalendarDateModel cell)? onCellDetail;

  const CalendarGridWidget({
    super.key,
    required this.viewModel,
    required this.grid,
    required this.onDateSelected,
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
              onTap: cell.inMonth ? () => onDateSelected(cell.date) : null,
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
              final bool isCompact = constraints.maxHeight < 70;
              return Column(
                mainAxisSize: MainAxisSize.max,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${date.day}',
                        style: TextStyle(
                          fontSize: isCompact ? 16 : 18,
                          fontWeight: FontWeight.bold,
                          fontFamily: 'serif',
                          color: isSelected
                              ? AppColors.deepNavy
                              : (isToday ? AppColors.gold : Colors.white),
                        ),
                      ),
                      if (inMonth && tithiData != null)
                        _MiniBadge(
                          label: tithiData!.number.toString().padLeft(2, '0'),
                          compact: isCompact,
                          isSelected: isSelected,
                        ),
                    ],
                  ),
                  if (inMonth && tithiData != null) ...[
                    const SizedBox(height: 2),
                    if (isCompact)
                      _IndicatorRow(items: [
                        _IndicatorItem('T', accentColor),
                        _IndicatorItem(_abbr(tithiData!.name, 3), accentColor),
                      ])
                    else
                      Text(
                        _shortLabel(tithiData!.name),
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: accentColor,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                  ],
                  if (inMonth && nakshatra != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 2),
                      child: isCompact
                          ? _IndicatorRow(items: [
                              _IndicatorItem(
                                _abbr(
                                    nakshatra!, 2),
                                Colors.white.withOpacity(
                                    isSelected ? 0.7 : 0.6),
                              ),
                            ])
                          : Text(
                              _shortLabel(nakshatra!, limit: 14),
                              style: TextStyle(
                                fontSize: 9,
                                color: isSelected
                                    ? AppColors.deepNavy.withOpacity(0.7)
                                    : Colors.white.withOpacity(0.6),
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                    ),
                  if (inMonth && festival != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 3),
                      child: isCompact
                          ? _IndicatorRow(
                              items: [
                                _IndicatorItem('•', Colors.redAccent),
                                _IndicatorItem(
                                  _shortLabel(festival!, limit: 8),
                                  Colors.redAccent,
                                ),
                              ],
                              dense: true,
                            )
                          : _FestivalBadge(
                              label: _shortLabel(festival!, limit: 20),
                              isSelected: isSelected,
                            ),
                    ),
                  if (inMonth && sunriseLabel != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Row(
                        children: [
                          Icon(
                            Icons.wb_sunny,
                            size: isCompact ? 10 : 12,
                            color: isSelected
                                ? AppColors.deepNavy.withOpacity(0.6)
                                : Colors.white.withOpacity(0.5),
                          ),
                          const SizedBox(width: 4),
                          Expanded(
                            child: Text(
                              isCompact
                                  ? sunriseLabel!
                                  : 'Sunrise ${sunriseLabel!}',
                              style: TextStyle(
                                fontSize: isCompact ? 8 : 9,
                                fontFamily:
                                    isCompact ? null : 'monospace',
                                color: isSelected
                                    ? AppColors.deepNavy.withOpacity(0.7)
                                    : Colors.white.withOpacity(0.55),
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          if (onLongPress != null)
                            Padding(
                              padding: const EdgeInsets.only(left: 2),
                              child: Icon(
                                Icons.info_outline,
                                size: 11,
                                color: isSelected
                                    ? AppColors.deepNavy.withOpacity(0.6)
                                    : Colors.white.withOpacity(0.35),
                              ),
                            ),
                        ],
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

  static String _shortLabel(String value, {int limit = 12}) {
    final cleaned = value.replaceAll('/', ' • ');
    if (cleaned.length <= limit) return cleaned;
    return '${cleaned.substring(0, limit - 1)}…';
  }

  static String _abbr(String value, int limit) {
    if (value.isEmpty) return value;
    final trimmed = value.trim();
    if (trimmed.length <= limit) {
      return trimmed.toUpperCase();
    }
    return trimmed.substring(0, limit).toUpperCase();
  }
}

class _FestivalBadge extends StatelessWidget {
  final String label;
  final bool isSelected;

  const _FestivalBadge({
    required this.label,
    required this.isSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: isSelected
            ? Colors.redAccent.withOpacity(0.15)
            : Colors.redAccent.withOpacity(0.12),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 8.5,
          fontWeight: FontWeight.w600,
          color: isSelected ? AppColors.deepNavy : Colors.redAccent,
        ),
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
    );
  }
}

class _MiniBadge extends StatelessWidget {
  final String label;
  final bool compact;
  final bool isSelected;

  const _MiniBadge({
    required this.label,
    required this.compact,
    required this.isSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: compact ? 4 : 5,
        vertical: compact ? 1 : 2,
      ),
      decoration: BoxDecoration(
        color: isSelected
            ? AppColors.deepNavy.withOpacity(0.12)
            : Colors.white.withOpacity(0.08),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: compact ? 8 : 9,
          fontFamily: 'monospace',
          color: isSelected
              ? AppColors.deepNavy.withOpacity(0.7)
              : Colors.white.withOpacity(0.6),
        ),
      ),
    );
  }
}

class _IndicatorRow extends StatelessWidget {
  final List<_IndicatorItem> items;
  final bool dense;

  const _IndicatorRow({
    required this.items,
    this.dense = false,
  });

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: dense ? 3 : 4,
      runSpacing: 2,
      children: items.map((item) {
        return Container(
          padding: EdgeInsets.symmetric(
            horizontal: dense ? 3 : 4,
            vertical: dense ? 1 : 2,
          ),
          decoration: BoxDecoration(
            color: item.color.withOpacity(0.15),
            borderRadius: BorderRadius.circular(6),
          ),
          child: Text(
            item.text,
            style: TextStyle(
              fontSize: dense ? 7 : 8,
              fontWeight: FontWeight.w600,
              color: item.color,
            ),
          ),
        );
      }).toList(),
    );
  }
}

class _IndicatorItem {
  final String text;
  final Color color;

  const _IndicatorItem(this.text, this.color);
}

