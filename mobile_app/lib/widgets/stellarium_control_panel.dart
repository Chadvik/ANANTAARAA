import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../view_models/stellarium_view_model.dart';

class StellariumControlPanel extends StatelessWidget {
  const StellariumControlPanel({
    super.key,
    required this.viewModel,
    required this.latitudeController,
    required this.longitudeController,
    required this.onRequestDateTime,
    required this.onUseGps,
    required this.onRefreshSky,
  });

  final StellariumViewModel viewModel;
  final TextEditingController latitudeController;
  final TextEditingController longitudeController;
  final Future<void> Function() onRequestDateTime;
  final Future<void> Function() onUseGps;
  final VoidCallback onRefreshSky;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 320,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.deepNavy.withOpacity(0.92),
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: Colors.white.withOpacity(0.07)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.35),
            blurRadius: 30,
            offset: const Offset(0, 16),
          ),
        ],
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.auto_awesome, color: AppColors.gold, size: 20),
                const SizedBox(width: 8),
                Text(
                  'Stellar Controls',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            _SectionLabel(title: 'Observer Coordinates'),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _GlassField(
                    label: 'Latitude',
                    controller: latitudeController,
                    hintText: viewModel.latitudeLabel,
                    onSubmitted: (value) {
                      final parsed = double.tryParse(value);
                      if (parsed != null) {
                        viewModel.setLatitude(parsed);
                      }
                    },
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _GlassField(
                    label: 'Longitude',
                    controller: longitudeController,
                    hintText: viewModel.longitudeLabel,
                    onSubmitted: (value) {
                      final parsed = double.tryParse(value);
                      if (parsed != null) {
                        viewModel.setLongitude(parsed);
                      }
                    },
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: viewModel.isLocating
                    ? null
                    : () {
                        onUseGps();
                      },
                icon: viewModel.isLocating
                    ? const SizedBox(
                        width: 14,
                        height: 14,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          valueColor: AlwaysStoppedAnimation(AppColors.gold),
                        ),
                      )
                    : const Icon(Icons.my_location, size: 16),
                label: Text(
                  viewModel.isLocating ? 'Locking GPS...' : 'Use Current GPS',
                ),
              ),
            ),
            const SizedBox(height: 20),
            _SectionLabel(title: 'Projection & Time'),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.06),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.white.withOpacity(0.08)),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: viewModel.projection,
                  isExpanded: true,
                  items: viewModel.projectionModes
                      .map(
                        (mode) => DropdownMenuItem(
                          value: mode,
                          child: Text(
                            mode.toUpperCase(),
                            style: const TextStyle(letterSpacing: 1.1),
                          ),
                        ),
                      )
                      .toList(),
                  onChanged: (value) {
                    if (value != null) {
                      viewModel.setProjection(value);
                    }
                  },
                ),
              ),
            ),
            const SizedBox(height: 12),
            ElevatedButton.icon(
              onPressed: onRequestDateTime,
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.white.withOpacity(0.08),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              icon: const Icon(Icons.calendar_today, size: 16),
              label: Text(viewModel.clockLabel),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Enable Live Mode'),
              subtitle: const Text('Sync to device clock every second'),
              value: viewModel.liveMode,
              onChanged: viewModel.toggleLiveMode,
            ),
            const SizedBox(height: 20),
            _SectionLabel(title: 'Overlays'),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _OverlayChip(
                  label: 'Constellations',
                  value: viewModel.showConstellations,
                  onChanged: (value) =>
                      viewModel.setOverlay(constellations: value),
                ),
                _OverlayChip(
                  label: 'Names',
                  value: viewModel.showConstellationLabels,
                  onChanged: (value) => viewModel.setOverlay(labels: value),
                ),
                _OverlayChip(
                  label: 'Star Labels',
                  value: viewModel.showStarLabels,
                  onChanged: (value) => viewModel.setOverlay(starLabels: value),
                ),
                _OverlayChip(
                  label: 'Milky Way',
                  value: viewModel.showGalaxy,
                  onChanged: (value) => viewModel.setOverlay(galaxy: value),
                ),
                _OverlayChip(
                  label: 'Orbits',
                  value: viewModel.showOrbits,
                  onChanged: (value) => viewModel.setOverlay(orbits: value),
                ),
                _OverlayChip(
                  label: 'Meteors',
                  value: viewModel.showMeteorShowers,
                  onChanged: (value) => viewModel.setOverlay(meteor: value),
                ),
                _OverlayChip(
                  label: 'Eq Grid',
                  value: viewModel.showEquatorialGrid,
                  onChanged: (value) => viewModel.setOverlay(equatorial: value),
                ),
                _OverlayChip(
                  label: 'Az Grid',
                  value: viewModel.showAzimuthalGrid,
                  onChanged: (value) => viewModel.setOverlay(azimuthal: value),
                ),
                _OverlayChip(
                  label: 'Cardinal',
                  value: viewModel.showCardinalPoints,
                  onChanged: (value) => viewModel.setOverlay(cardinal: value),
                ),
                _OverlayChip(
                  label: 'Free View',
                  value: viewModel.freeView,
                  onChanged: (value) => viewModel.setFreeView(value),
                ),
              ],
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.gold,
                  foregroundColor: AppColors.deepNavy,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
                onPressed: onRefreshSky,
                icon: const Icon(Icons.refresh),
                label: const Text(
                  'Update Sky',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _GlassField extends StatelessWidget {
  const _GlassField({
    required this.label,
    required this.controller,
    required this.hintText,
    required this.onSubmitted,
  });

  final String label;
  final TextEditingController controller;
  final String hintText;
  final ValueChanged<String> onSubmitted;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                letterSpacing: 1.1,
                color: Colors.white70,
              ),
        ),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          keyboardType: const TextInputType.numberWithOptions(
            decimal: true,
            signed: true,
          ),
          decoration: InputDecoration(
            hintText: hintText,
            filled: true,
            fillColor: Colors.white.withOpacity(0.05),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: Colors.white.withOpacity(0.08)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: Colors.white.withOpacity(0.08)),
            ),
          ),
          onSubmitted: onSubmitted,
        ),
      ],
    );
  }
}

class _OverlayChip extends StatelessWidget {
  const _OverlayChip({
    required this.label,
    required this.value,
    required this.onChanged,
  });

  final String label;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    return FilterChip(
      label: Text(label),
      selected: value,
      onSelected: (selected) => onChanged(selected),
      selectedColor: AppColors.gold.withOpacity(0.2),
      checkmarkColor: AppColors.gold,
      backgroundColor: Colors.white.withOpacity(0.05),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
        side: BorderSide(
          color: value ? AppColors.gold.withOpacity(0.4) : Colors.white.withOpacity(0.05),
        ),
      ),
    );
  }
}

class _SectionLabel extends StatelessWidget {
  const _SectionLabel({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Text(
      title.toUpperCase(),
      style: Theme.of(context).textTheme.labelSmall?.copyWith(
            letterSpacing: 1.8,
            color: Colors.white54,
          ),
    );
  }
}

