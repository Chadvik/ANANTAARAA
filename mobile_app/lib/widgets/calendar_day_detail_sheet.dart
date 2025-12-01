import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../core/app_theme.dart';
import '../models/calendar_date_model.dart';

class CalendarDayDetailSheet extends StatelessWidget {
  final CalendarDateModel cell;
  final String locationLabel;
  final VoidCallback? onSelectDate;

  const CalendarDayDetailSheet({
    super.key,
    required this.cell,
    required this.locationLabel,
    this.onSelectDate,
  });

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
        child: CalendarDayDetailContent(
          cell: cell,
          locationLabel: locationLabel,
          onSelectDate: onSelectDate,
          showHandle: true,
        ),
      ),
    );
  }
}

class CalendarDayDetailContent extends StatelessWidget {
  final CalendarDateModel cell;
  final String locationLabel;
  final VoidCallback? onSelectDate;
  final bool showHandle;

  const CalendarDayDetailContent({
    super.key,
    required this.cell,
    required this.locationLabel,
    this.onSelectDate,
    this.showHandle = false,
  });

  @override
  Widget build(BuildContext context) {
    final dateLabel = DateFormat('EEEE, d MMMM yyyy').format(cell.date);

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (showHandle) ...[
          Center(
            child: Container(
              width: 50,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.2),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 16),
        ],
        Text(
          dateLabel,
          style: const TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          locationLabel,
          style: TextStyle(
            color: Colors.white.withOpacity(0.6),
            fontSize: 12,
          ),
        ),
        const SizedBox(height: 16),
        _DetailCard(
          title: 'Tithi',
          value: cell.tithiData != null
              ? '${cell.tithiData!.number}. ${cell.tithiData!.name}'
              : 'Unavailable',
          icon: Icons.brightness_3,
          chip: cell.isShuklaPaksha == null
              ? null
              : (cell.isShuklaPaksha! ? 'Shukla' : 'Krishna'),
        ),
        const SizedBox(height: 10),
        _DetailCard(
          title: 'Nakshatra',
          value: cell.nakshatra ?? 'Unavailable',
          icon: Icons.auto_awesome,
        ),
        const SizedBox(height: 10),
        _DetailCard(
          title: 'Sunrise',
          value: cell.sunriseDisplay ?? '--:--',
          icon: Icons.wb_sunny,
        ),
        if (cell.festival != null) ...[
          const SizedBox(height: 10),
          _DetailCard(
            title: 'Festival / Event',
            value: cell.festival!,
            icon: Icons.celebration,
            chipColor: Colors.redAccent,
          ),
        ],
        const SizedBox(height: 20),
        if (onSelectDate != null)
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.gold,
                foregroundColor: AppColors.deepNavy,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              onPressed: onSelectDate,
              icon: const Icon(Icons.calendar_today_outlined, size: 16),
              label: const Text(
                'Focus on this day',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ),
      ],
    );
  }
}

class _DetailCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final String? chip;
  final Color? chipColor;

  const _DetailCard({
    required this.title,
    required this.value,
    required this.icon,
    this.chip,
    this.chipColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.04),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: AppColors.gold, size: 18),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title.toUpperCase(),
                  style: TextStyle(
                    fontSize: 10,
                    color: Colors.white.withOpacity(0.45),
                    letterSpacing: 1.1,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 14,
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                if (chip != null) ...[
                  const SizedBox(height: 6),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: (chipColor ?? AppColors.gold).withOpacity(0.18),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: (chipColor ?? AppColors.gold).withOpacity(0.3),
                      ),
                    ),
                    child: Text(
                      chip!,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        color: chipColor ?? AppColors.gold,
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

