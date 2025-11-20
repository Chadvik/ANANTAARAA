import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class CulturalCompassScreen extends StatelessWidget {
  const CulturalCompassScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  Widget build(BuildContext context) {
    final events = [
      ('Solar Eclipse Viewing', 'Jantar Mantar, Jaipur', '(Oct 29 PM)', true),
      ('Local Bali Puja', '', '(Tomorrow)', false),
      ('Diwali Festival', 'Local Temple of Lights', '(Nov 12)', false),
    ];

    return Scaffold(
      body: SafeArea(
        child: Container(
          color: kGold,
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: onBack,
                    icon: const Icon(Icons.arrow_back, color: Colors.white),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Cultural Compass',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Container(
                decoration: BoxDecoration(
                  color: kDeepNavy,
                  borderRadius: BorderRadius.circular(32),
                ),
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    Text(
                      "Today's Panchang",
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _panchangRow('Tithi', 'Shulla Paska Dashami'),
                    _panchangRow('Nakshatra', 'Ashles Nakshes'),
                    _panchangRow('Yoga', 'Ahrsaman'),
                    _panchangRow('Sunrise', '06:23 AM'),
                    _panchangRow('Sunset', '06:40 PM'),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(28),
                ),
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Upcoming Cultural Events',
                      style: Theme.of(
                        context,
                      ).textTheme.titleMedium?.copyWith(color: kDeepNavy),
                    ),
                    const SizedBox(height: 12),
                    ...events.map(_eventTile),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: () =>
                    _showToast(context, 'Full calendar coming soon!'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: kDeepNavy,
                  minimumSize: const Size.fromHeight(54),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(32),
                  ),
                ),
                child: const Text('VIEW FULL PANCHANG CALENDAR'),
              ),
              const SizedBox(height: 12),
              OutlinedButton(
                onPressed: () =>
                    _showToast(context, 'Alerts customization coming soon!'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: kDeepNavy,
                  side: const BorderSide(color: kDeepNavy),
                  minimumSize: const Size.fromHeight(54),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(32),
                  ),
                ),
                child: const Text('CUSTOMIZE ALERTS'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _panchangRow(String label, String value) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(color: Colors.white70)),
            Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
          ],
        ),
        const Divider(color: Colors.white24),
      ],
    );
  }

  Widget _eventTile((String, String, String, bool) data) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFFF8F3ED),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  data.$1,
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                if (data.$2.isNotEmpty)
                  Text(data.$2, style: const TextStyle(color: Colors.black54)),
                Text(data.$3, style: const TextStyle(color: Colors.black45)),
              ],
            ),
          ),
          Icon(
            data.$4 ? Icons.check_circle : Icons.location_on,
            color: Colors.black38,
          ),
        ],
      ),
    );
  }
}

void _showToast(BuildContext context, String message) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
  );
}
