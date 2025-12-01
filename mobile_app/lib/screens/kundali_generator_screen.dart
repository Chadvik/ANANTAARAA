import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../core/app_theme.dart';
import '../models/kundali_models.dart';
import '../view_models/kundali_view_model.dart';
import '../widgets/glass_card.dart';
import 'planetary_motion_screen.dart';

class KundaliGeneratorScreen extends StatelessWidget {
  final VoidCallback onBack;

  const KundaliGeneratorScreen({super.key, required this.onBack});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => KundaliViewModel(),
      child: _KundaliGeneratorView(onBack: onBack),
    );
  }
}

class _KundaliGeneratorView extends StatefulWidget {
  final VoidCallback onBack;

  const _KundaliGeneratorView({required this.onBack});

  @override
  State<_KundaliGeneratorView> createState() => _KundaliGeneratorViewState();
}

class _KundaliGeneratorViewState extends State<_KundaliGeneratorView> {
  late final TextEditingController _latController;
  late final TextEditingController _lonController;

  @override
  void initState() {
    super.initState();
    final vm = Provider.of<KundaliViewModel>(context, listen: false);
    _latController = TextEditingController(text: vm.latitude)
      ..addListener(() => vm.updateLatitude(_latController.text));
    _lonController = TextEditingController(text: vm.longitude)
      ..addListener(() => vm.updateLongitude(_lonController.text));
  }

  @override
  void dispose() {
    _latController.dispose();
    _lonController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Color(0xFF050A18),
            AppColors.deepNavy,
          ],
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Consumer<KundaliViewModel>(
          builder: (context, viewModel, _) {
            return Column(
              children: [
                _buildHeader(viewModel),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildInputCard(context, viewModel),
                        const SizedBox(height: 20),
                        if (viewModel.error != null)
                          _ErrorBanner(message: viewModel.error!),
                        const SizedBox(height: 12),
                        _buildActions(context, viewModel),
                        const SizedBox(height: 24),
                        if (viewModel.isGenerating && viewModel.result == null)
                          _LoadingState(step: viewModel.loadingStep),
                        if (viewModel.result != null)
                          _ResultsSection(result: viewModel.result!),
                      ],
                    ),
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _buildHeader(KundaliViewModel viewModel) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 16),
      child: Row(
        children: [
          IconButton(
            onPressed: widget.onBack,
            icon: const Icon(Icons.arrow_back_ios_new, color: AppColors.gold),
          ),
          const SizedBox(width: 8),
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Kundali Generator',
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                    fontFamily: 'serif',
                  ),
                ),
                SizedBox(height: 2),
                Text(
                  'Vedic Astrology Engine',
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.white70,
                    letterSpacing: 1.2,
                  ),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.gold.withOpacity(0.15),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppColors.gold.withOpacity(0.3)),
            ),
            child: Row(
              children: const [
                Icon(Icons.auto_awesome, size: 16, color: AppColors.gold),
                SizedBox(width: 4),
                Text(
                  'Prokerala API',
                  style: TextStyle(
                    fontSize: 11,
                    color: AppColors.gold,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInputCard(BuildContext context, KundaliViewModel viewModel) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Birth Details',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: AppColors.gold.withOpacity(0.9),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(child: _DateField(value: viewModel.formattedDate, onTap: () => _selectDate(context, viewModel))),
              const SizedBox(width: 12),
              Expanded(child: _DateField(value: viewModel.formattedTime, icon: Icons.schedule, onTap: () => _selectTime(context, viewModel))),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: _TextInput(
                  label: 'Latitude',
                  controller: _latController,
                  icon: Icons.explore,
                  keyboardType: TextInputType.numberWithOptions(decimal: true, signed: true),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _TextInput(
                  label: 'Longitude',
                  controller: _lonController,
                  icon: Icons.explore_outlined,
                  keyboardType: TextInputType.numberWithOptions(decimal: true, signed: true),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Tip: Use decimal degrees (e.g. 23.1765, 75.7885).',
            style: TextStyle(
              fontSize: 11,
              color: Colors.white.withOpacity(0.6),
            ),
          )
        ],
      ),
    );
  }

  Widget _buildActions(BuildContext context, KundaliViewModel viewModel) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: 48,
          child: OutlinedButton.icon(
            onPressed: viewModel.isGenerating
                ? null
                : () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => PlanetaryMotionScreen(
                          onBack: () => Navigator.of(context).pop(),
                        ),
                      ),
                    );
                  },
            style: OutlinedButton.styleFrom(
              side: BorderSide(color: Colors.white.withOpacity(0.2)),
              foregroundColor: Colors.white70,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            ),
            icon: const Icon(Icons.travel_explore, color: AppColors.gold),
            label: const Text('See Planetary Motion'),
          ),
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 54,
          child: ElevatedButton.icon(
            onPressed: viewModel.isGenerating ? null : viewModel.generateKundali,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFA855F7),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
            ),
            icon: Icon(
              viewModel.isGenerating ? Icons.hourglass_top : Icons.play_arrow_rounded,
            ),
            label: Text(viewModel.isGenerating ? 'Calculating...' : 'Generate Kundali'),
          ),
        ),
        if (viewModel.loadingStep.isNotEmpty)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(
              viewModel.loadingStep,
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.gold.withOpacity(0.9), fontSize: 12),
            ),
          ),
      ],
    );
  }

  Future<void> _selectDate(BuildContext context, KundaliViewModel viewModel) async {
    final date = await showDatePicker(
      context: context,
      firstDate: DateTime(1900),
      lastDate: DateTime.now(),
      initialDate: viewModel.selectedDate,
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.dark(
              primary: AppColors.gold,
              onPrimary: AppColors.deepNavy,
              surface: AppColors.deepNavy,
              onSurface: Colors.white,
            ),
          ),
          child: child!,
        );
      },
    );
    if (date != null) {
      viewModel.updateDate(date);
    }
  }

  Future<void> _selectTime(BuildContext context, KundaliViewModel viewModel) async {
    final time = await showTimePicker(
      context: context,
      initialTime: viewModel.selectedTime,
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.dark(
              primary: AppColors.gold,
              onPrimary: AppColors.deepNavy,
              surface: AppColors.deepNavy,
              onSurface: Colors.white,
            ),
          ),
          child: child!,
        );
      },
    );
    if (time != null) {
      viewModel.updateTime(time);
    }
  }
}

class _DateField extends StatelessWidget {
  final String value;
  final IconData icon;
  final VoidCallback onTap;

  const _DateField({
    required this.value,
    required this.onTap,
    this.icon = Icons.calendar_today,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          color: Colors.white.withOpacity(0.05),
          border: Border.all(color: Colors.white.withOpacity(0.1)),
        ),
        child: Row(
          children: [
            Icon(icon, color: AppColors.gold, size: 18),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                value,
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const Icon(Icons.keyboard_arrow_down, color: Colors.white54, size: 18),
          ],
        ),
      ),
    );
  }
}

class _TextInput extends StatelessWidget {
  final String label;
  final IconData icon;
  final TextEditingController controller;
  final TextInputType keyboardType;

  const _TextInput({
    required this.label,
    required this.controller,
    required this.icon,
    this.keyboardType = TextInputType.text,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.white.withOpacity(0.6),
          ),
        ),
        const SizedBox(height: 6),
        Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(16),
            color: Colors.white.withOpacity(0.05),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: TextField(
            controller: controller,
            keyboardType: keyboardType,
            style: const TextStyle(color: Colors.white),
            decoration: InputDecoration(
              prefixIcon: Icon(icon, color: AppColors.gold, size: 18),
              border: InputBorder.none,
            ),
          ),
        ),
      ],
    );
  }
}

class _LoadingState extends StatelessWidget {
  final String step;

  const _LoadingState({required this.step});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        const Center(
          child: CircularProgressIndicator(
            valueColor: AlwaysStoppedAnimation(AppColors.gold),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          step,
          style: const TextStyle(color: Colors.white70),
        ),
      ],
    );
  }
}

class _ResultsSection extends StatelessWidget {
  final KundaliResult result;

  const _ResultsSection({required this.result});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (result.dashas.isNotEmpty) _DashaCard(result: result),
        const SizedBox(height: 16),
        _ChartsRow(result: result),
        const SizedBox(height: 20),
        _PlanetsCard(planets: result.planets),
        const SizedBox(height: 16),
        _PredictionsCard(predictions: result.predictions),
      ],
    );
  }
}

class _DashaCard extends StatelessWidget {
  final KundaliResult result;

  const _DashaCard({required this.result});

  @override
  Widget build(BuildContext context) {
    final active = result.currentDasha;
    if (active == null) {
      return const SizedBox.shrink();
    }
    final dateFormat = DateFormat('d MMM yyyy');
    return GlassCard(
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.gold.withOpacity(0.2),
              borderRadius: BorderRadius.circular(18),
            ),
            child: const Icon(Icons.auto_graph, color: AppColors.gold, size: 32),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Current Mahadasha',
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.7),
                    letterSpacing: 1.2,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  active.name,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                if (active.end != null || active.rawEnd != null)
                  Text(
                    active.end != null
                        ? 'Ends ${dateFormat.format(active.end!)}'
                        : 'Ends ${active.rawEnd}',
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.gold,
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ChartsRow extends StatelessWidget {
  final KundaliResult result;

  const _ChartsRow({required this.result});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _ChartCard(
          title: 'Lagna Chart',
          accent: const Color(0xFFD4A574),
          svg: result.lagnaSvg,
        ),
        const SizedBox(height: 12),
        _ChartCard(
          title: 'Navamsa Chart',
          accent: const Color(0xFFA855F7),
          svg: result.navamsaSvg,
        ),
      ],
    );
  }
}

class _ChartCard extends StatelessWidget {
  final String title;
  final Color accent;
  final String? svg;

  const _ChartCard({
    required this.title,
    required this.accent,
    required this.svg,
  });

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.hexagon_outlined, color: accent, size: 18),
              const SizedBox(width: 8),
              Text(
                title,
                style: TextStyle(
                  color: accent,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.2,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          AspectRatio(
            aspectRatio: 1,
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                color: Colors.white.withOpacity(0.02),
                border: Border.all(color: Colors.white.withOpacity(0.05)),
              ),
              alignment: Alignment.center,
              child: svg != null
                  ? SvgPicture.string(
                      svg!,
                      fit: BoxFit.contain,
                    )
                  : Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: const [
                        Icon(Icons.error_outline, color: Colors.white54),
                        SizedBox(height: 8),
                        Text('Chart unavailable', style: TextStyle(color: Colors.white54)),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlanetsCard extends StatelessWidget {
  final List<KundaliPlanet> planets;

  const _PlanetsCard({required this.planets});

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Planetary Positions',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          ...planets.map(
            (planet) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  Expanded(
                    flex: 2,
                    child: Text(
                      planet.name,
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                  Expanded(
                    flex: 2,
                    child: Text(
                      planet.rashiName,
                      style: const TextStyle(color: Colors.white70),
                    ),
                  ),
                  Expanded(
                    child: Text(
                      planet.isRetrograde ? 'Retro' : 'Direct',
                      style: TextStyle(
                        color: planet.isRetrograde ? Colors.redAccent : Colors.greenAccent,
                        fontSize: 12,
                      ),
                    ),
                  ),
                  Text(
                    '${planet.degree?.toStringAsFixed(2) ?? '--'}°',
                    style: const TextStyle(
                      fontFamily: 'monospace',
                      color: AppColors.cyan,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PredictionsCard extends StatelessWidget {
  final List<KundaliPrediction> predictions;

  const _PredictionsCard({required this.predictions});

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Interpretations',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          ...predictions.map(
            (p) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.brightness_4, color: AppColors.gold, size: 18),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          p.title,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          p.description,
                          style: const TextStyle(color: Colors.white70),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ErrorBanner extends StatelessWidget {
  final String message;

  const _ErrorBanner({required this.message});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.red.withOpacity(0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.redAccent.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          const Icon(Icons.error_outline, color: Colors.redAccent),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              message,
              style: const TextStyle(color: Colors.white70),
            ),
          ),
        ],
      ),
    );
  }
}


