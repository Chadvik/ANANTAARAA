import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class HeritageExplorerScreen extends StatefulWidget {
  const HeritageExplorerScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  State<HeritageExplorerScreen> createState() => _HeritageExplorerScreenState();
}

class _HeritageExplorerScreenState extends State<HeritageExplorerScreen> {
  final List<_Monument> _monuments = [
    const _Monument(
      id: 'delhi',
      name: 'Jantar Mantar, Delhi',
      location: 'New Delhi, India',
      description:
          'Built in 1724 by Maharaja Jai Singh II, this observatory features 13 architectural astronomy instruments.',
      funFact:
          'The Samrat Yantra here can measure time to an accuracy of 2 seconds!',
      year: '1724',
    ),
    const _Monument(
      id: 'ujjain',
      name: 'Ujjain Observatory',
      location: 'Ujjain, Madhya Pradesh',
      description:
          'Located on the Tropic of Cancer, this ancient site has been a center of astronomical study for millennia.',
      funFact:
          'Ujjain was considered the Greenwich of ancient India for longitude calculations.',
      year: 'Ancient (rebuilt 1725)',
    ),
    const _Monument(
      id: 'jaipur',
      name: 'Jaipur Jantar Mantar',
      location: 'Jaipur, Rajasthan',
      description:
          "The largest and best-preserved of Jai Singh's observatories, now a UNESCO World Heritage Site.",
      funFact:
          "Contains the world's largest stone sundial, standing 27 meters high!",
      year: '1734',
    ),
  ];

  late _Monument _selected;

  @override
  void initState() {
    super.initState();
    _selected = _monuments.first;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          color: kGold,
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, color: Colors.white),
                  ),
                  const SizedBox(width: 8),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'HERITAGE EXPLORER MODE',
                        style: Theme.of(context).textTheme.titleMedium
                            ?.copyWith(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.5,
                            ),
                      ),
                      Text(
                        'Immersive Tours',
                        style: Theme.of(
                          context,
                        ).textTheme.bodySmall?.copyWith(color: Colors.white70),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 16),
              _monumentGrid(),
              const SizedBox(height: 16),
              Text(
                'Virtual Tours',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  color: Colors.white,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 12,
                runSpacing: 12,
                children: _monuments
                    .map(
                      (m) => _TourChip(
                        title: m.name,
                        onTap: () =>
                            _showToast(context, '${m.name} tour loading...'),
                      ),
                    )
                    .toList(),
              ),
              const SizedBox(height: 20),
              _ArOverlayCard(
                onInfo: () {
                  _showInfoSheet(context, _selected);
                },
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: () => _showInfoSheet(context, _selected),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: kDeepNavy,
                  minimumSize: const Size.fromHeight(54),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(32),
                  ),
                ),
                child: const Text('START FULL VIRTUAL TOUR'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _monumentGrid() {
    return Container(
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(28),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        children: _monuments.map((m) {
          final selected = m == _selected;
          return GestureDetector(
            onTap: () => setState(() => _selected = m),
            child: Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: selected ? Colors.white : Colors.white.withOpacity(0.1),
                borderRadius: BorderRadius.circular(20),
                border: selected ? Border.all(color: kGold, width: 2) : null,
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    backgroundColor: selected ? kGold : kGold.withOpacity(0.3),
                    child: const Icon(Icons.temple_hindu, color: kDeepNavy),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          m.name,
                          style: TextStyle(
                            color: selected ? kDeepNavy : Colors.white,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          m.location,
                          style: TextStyle(
                            color: selected
                                ? kDeepNavy.withOpacity(0.7)
                                : Colors.white70,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}

class _Monument {
  const _Monument({
    required this.id,
    required this.name,
    required this.location,
    required this.description,
    required this.funFact,
    required this.year,
  });

  final String id;
  final String name;
  final String location;
  final String description;
  final String funFact;
  final String year;
}

class _TourChip extends StatelessWidget {
  const _TourChip({required this.title, required this.onTap});

  final String title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(24),
        ),
        child: Text(
          title,
          style: const TextStyle(color: kDeepNavy, fontWeight: FontWeight.w600),
        ),
      ),
    );
  }
}

class _ArOverlayCard extends StatelessWidget {
  const _ArOverlayCard({required this.onInfo});

  final VoidCallback onInfo;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(28),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Immersive AR Overlay',
                style: Theme.of(
                  context,
                ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
              ),
              IconButton(
                onPressed: onInfo,
                icon: const Icon(Icons.info_outline, color: Colors.white),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            height: 200,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: kGold, width: 2),
              image: const DecorationImage(
                image: NetworkImage(
                  'https://images.unsplash.com/photo-1692518346378-a0ca43d75311?auto=format&fit=crop&w=800&q=80',
                ),
                fit: BoxFit.cover,
              ),
            ),
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () => _showToast(context, 'AR scanner activated!'),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: kDeepNavy,
              minimumSize: const Size.fromHeight(52),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
            ),
            child: const Text('AR SCAN'),
          ),
        ],
      ),
    );
  }
}

void _showInfoSheet(BuildContext context, _Monument monument) {
  showModalBottomSheet(
    context: context,
    backgroundColor: kDeepNavy,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
    ),
    builder: (context) {
      return Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(monument.name, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(
              monument.location,
              style: const TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 12),
            Text(monument.description),
            const SizedBox(height: 12),
            Text('Fun Fact', style: Theme.of(context).textTheme.titleMedium),
            Text(monument.funFact),
          ],
        ),
      );
    },
  );
}

void _showToast(BuildContext context, String message) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
  );
}
