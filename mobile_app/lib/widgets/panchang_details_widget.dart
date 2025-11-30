import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/panchang_model.dart';

class PanchangDetailsWidget extends StatelessWidget {
  final PanchangModel panchang;
  final String language;
  final String? festival;

  const PanchangDetailsWidget({
    super.key,
    required this.panchang,
    required this.language,
    this.festival,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.black.withOpacity(0.2),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Column(
        children: [
          if (festival != null)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: Colors.redAccent.withOpacity(0.12),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.redAccent.withOpacity(0.2)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.local_fire_department,
                      size: 14, color: Colors.redAccent),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      festival!,
                      style: const TextStyle(
                        color: Colors.redAccent,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          _DetailRow(
            label: _getLabel('tithi'),
            value: '${panchang.tithi.name} (${panchang.tithi.number})',
            highlight: true,
            icon: Icons.calendar_today,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('nakshatra'),
            value: panchang.nakshatra.name,
            icon: Icons.star,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('yoga'),
            value: panchang.yoga.name,
            icon: Icons.auto_awesome,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('karana'),
            value: panchang.karana.name,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('moonSign'),
            value: panchang.moonSign,
            icon: Icons.nightlight_round,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('sunSign'),
            value: panchang.sunSign,
            icon: Icons.wb_sunny,
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('samvat'),
            value: '${panchang.year.vikramChaitradiNumber} ${panchang.year.vikramChaitradiYearName}',
          ),
          const Divider(color: Colors.white10, height: 24),
          _DetailRow(
            label: _getLabel('lunarMonth'),
            value: panchang.lunarMonth.lunarMonthName,
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    children: [
                      Text(
                        _getLabel('sunrise'),
                        style: TextStyle(
                          fontSize: 10,
                          color: Colors.white.withOpacity(0.4),
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        panchang.sunrise,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          color: AppColors.copper,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    children: [
                      Text(
                        _getLabel('sunset'),
                        style: TextStyle(
                          fontSize: 10,
                          color: Colors.white.withOpacity(0.4),
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        panchang.sunset,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          color: AppColors.cyan,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  String _getLabel(String key) {
    if (language == 'hi') {
      switch (key) {
        case 'tithi':
          return 'तिथि';
        case 'nakshatra':
          return 'नक्षत्र';
        case 'yoga':
          return 'योग';
        case 'karana':
          return 'करण';
        case 'moonSign':
          return 'चंद्र राशि';
        case 'sunSign':
          return 'सूर्य राशि';
        case 'samvat':
          return 'संवत';
        case 'lunarMonth':
          return 'माह';
        case 'sunrise':
          return 'सूर्योदय';
        case 'sunset':
          return 'सूर्यास्त';
        default:
          return key;
      }
    } else {
      switch (key) {
        case 'tithi':
          return 'Tithi';
        case 'nakshatra':
          return 'Nakshatra';
        case 'yoga':
          return 'Yoga';
        case 'karana':
          return 'Karana';
        case 'moonSign':
          return 'Chandra Rashi';
        case 'sunSign':
          return 'Surya Rashi';
        case 'samvat':
          return 'Samvat';
        case 'lunarMonth':
          return 'Lunar Month';
        case 'sunrise':
          return 'Sunrise';
        case 'sunset':
          return 'Sunset';
        default:
          return key;
      }
    }
  }
}

class _DetailRow extends StatelessWidget {
  final String label;
  final String value;
  final bool highlight;
  final IconData? icon;

  const _DetailRow({
    required this.label,
    required this.value,
    this.highlight = false,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        if (icon != null) ...[
          Icon(
            icon,
            size: 14,
            color: Colors.white.withOpacity(0.4),
          ),
          const SizedBox(width: 8),
        ],
        Expanded(
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: Colors.white.withOpacity(0.6),
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
        Text(
          value,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            color: highlight ? AppColors.gold : Colors.white,
          ),
          textAlign: TextAlign.right,
        ),
      ],
    );
  }
}

