import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../core/app_theme.dart';
import '../view_models/stellarium_view_model.dart';
import '../widgets/stellarium_chat_panel.dart';
import '../widgets/stellarium_control_panel.dart';
import '../widgets/stellarium_info_card.dart';

class StellariumScreen extends StatefulWidget {
  const StellariumScreen({super.key, required this.onBack});

  final VoidCallback onBack;

  @override
  State<StellariumScreen> createState() => _StellariumScreenState();
}

class _StellariumScreenState extends State<StellariumScreen> {
  late final StellariumViewModel _viewModel;
  late final WebViewController _webViewController;
  late final TextEditingController _latController;
  late final TextEditingController _lonController;
  late final TextEditingController _chatController;

  @override
  void initState() {
    super.initState();
    _viewModel = StellariumViewModel();
    _viewModel.registerSkySync(_syncSkyConfiguration);
    _viewModel.addListener(_handleViewModelUpdate);

    _latController = TextEditingController(text: _viewModel.latitudeLabel);
    _lonController = TextEditingController(text: _viewModel.longitudeLabel);
    _chatController = TextEditingController();

    _webViewController = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.transparent)
      ..addJavaScriptChannel(
        'StellariumBridge',
        onMessageReceived: _handleJavascriptMessage,
      )
      ..loadFlutterAsset('assets/stellarium/stellarium_view.html');
  }

  void _handleViewModelUpdate() {
    final lat = _viewModel.latitudeLabel;
    if (_latController.text != lat && !_viewModel.isLocating) {
      _latController.value = TextEditingValue(
        text: lat,
        selection: TextSelection.collapsed(offset: lat.length),
      );
    }
    final lon = _viewModel.longitudeLabel;
    if (_lonController.text != lon && !_viewModel.isLocating) {
      _lonController.value = TextEditingValue(
        text: lon,
        selection: TextSelection.collapsed(offset: lon.length),
      );
    }
  }

  Future<void> _handleJavascriptMessage(JavaScriptMessage message) async {
    try {
      final Map<String, dynamic> data = jsonDecode(message.message);
      switch (data['type']) {
        case 'ready':
          _viewModel.setSkyReady();
          break;
        case 'objectSelected':
          final rawPayload = data['payload'];
          if (rawPayload is Map) {
            final payload = Map<String, dynamic>.from(rawPayload);
            _viewModel.handleObjectSelection(payload);
          }
          break;
        case 'objectCleared':
          _viewModel.clearSelection();
          break;
        case 'skyError':
          final msg = data['message']?.toString() ?? 'Unknown error';
          _viewModel.showStatus(msg);
          break;
        default:
          break;
      }
    } catch (error) {
      debugPrint('Stellarium bridge error: $error');
    }
  }

  void _syncSkyConfiguration() {
    final payload = jsonEncode(_viewModel.skyConfig);
    _webViewController.runJavaScript('window.updateStellarium($payload);');
  }

  Future<void> _pickObservationDateTime() async {
    final now = DateTime.now();
    final pickedDate = await showDatePicker(
      context: context,
      firstDate: DateTime(now.year - 3),
      lastDate: DateTime(now.year + 3),
      initialDate: _viewModel.observationTime,
    );
    if (pickedDate == null) return;

    final pickedTime = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.fromDateTime(_viewModel.observationTime),
    );
    if (pickedTime == null) return;

    final combined = DateTime(
      pickedDate.year,
      pickedDate.month,
      pickedDate.day,
      pickedTime.hour,
      pickedTime.minute,
    );
    _viewModel.setObservationTime(combined);
  }

  void _sendChatMessage() {
    final text = _chatController.text.trim();
    if (text.isEmpty) return;
    _chatController.clear();
    _viewModel.sendChatMessage(text);
  }

  @override
  void dispose() {
    _viewModel.removeListener(_handleViewModelUpdate);
    _viewModel.dispose();
    _latController.dispose();
    _lonController.dispose();
    _chatController.dispose();
    super.dispose();
  }

  void _showControlPanel(BuildContext context, StellariumViewModel vm) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: Colors.black.withOpacity(0.6),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.85,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        builder: (context, scrollController) => Container(
          decoration: BoxDecoration(
            color: AppColors.deepNavy,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.5),
                blurRadius: 30,
                offset: const Offset(0, -10),
              ),
            ],
          ),
          child: Column(
            children: [
              Container(
                margin: const EdgeInsets.only(top: 12, bottom: 8),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.3),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  controller: scrollController,
                  padding: const EdgeInsets.all(20),
                  child: StellariumControlPanel(
                    viewModel: vm,
                    latitudeController: _latController,
                    longitudeController: _lonController,
                    onRequestDateTime: _pickObservationDateTime,
                    onUseGps: vm.useCurrentLocation,
                    onRefreshSky: () {
                      _syncSkyConfiguration();
                      Navigator.of(context).pop();
                    },
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showInfoCard(BuildContext context, StellariumViewModel vm) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: Colors.black.withOpacity(0.6),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        minChildSize: 0.4,
        maxChildSize: 0.9,
        builder: (context, scrollController) => Container(
          decoration: BoxDecoration(
            color: AppColors.deepNavy,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.5),
                blurRadius: 30,
                offset: const Offset(0, -10),
              ),
            ],
          ),
          child: Column(
            children: [
              Container(
                margin: const EdgeInsets.only(top: 12, bottom: 8),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.3),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  controller: scrollController,
                  padding: const EdgeInsets.all(20),
                  child: StellariumInfoCard(
                    object: vm.selectedObject,
                    analysis: vm.analysis,
                    isAnalyzing: vm.isAnalyzing,
                    onAnalyze: vm.analyzeSelection,
                    onClose: () {
                      vm.clearSelection();
                      Navigator.of(context).pop();
                    },
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider<StellariumViewModel>.value(
      value: _viewModel,
      child: Consumer<StellariumViewModel>(
        builder: (context, vm, _) {
          return Scaffold(
            backgroundColor: AppColors.deepNavy,
            body: SafeArea(
              child: Stack(
                children: [
                  Positioned.fill(
                    child: Container(
                      margin: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(36),
                        border: Border.all(color: Colors.white.withOpacity(0.05)),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.45),
                            blurRadius: 45,
                            offset: const Offset(0, 30),
                          ),
                        ],
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(36),
                        child: WebViewWidget(controller: _webViewController),
                      ),
                    ),
                  ),
                  _HudTopBar(
                    clockLabel: vm.clockLabel,
                    onBack: widget.onBack,
                    status: vm.statusBanner,
                    onDismissStatus: vm.dismissStatus,
                  ),
                  // Floating Action Buttons
                  Positioned(
                    right: 16,
                    bottom: 16,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        // Chat Panel
                        if (vm.isChatOpen)
                          Container(
                            margin: const EdgeInsets.only(bottom: 16),
                            constraints: const BoxConstraints(
                              maxHeight: 500,
                              maxWidth: 360,
                            ),
                            child: StellariumChatPanel(
                              messages: vm.chatMessages,
                              controller: _chatController,
                              isSending: vm.isSendingMessage,
                              onSend: _sendChatMessage,
                              onClose: vm.toggleChatPanel,
                            ),
                          ),
                        // FAB Menu
                        if (!vm.isChatOpen) ...[
                          // Info Card FAB (only show if object is selected)
                          if (vm.selectedObject != null)
                            _FloatingActionButton(
                              heroTag: 'infoFab',
                              icon: Icons.info_outline,
                              label: 'Object Info',
                              onPressed: () => _showInfoCard(context, vm),
                              backgroundColor: Colors.blue.withOpacity(0.9),
                            ),
                          const SizedBox(height: 12),
                          // Controls FAB
                          _FloatingActionButton(
                            heroTag: 'controlsFab',
                            icon: Icons.tune,
                            label: 'Controls',
                            onPressed: () => _showControlPanel(context, vm),
                            backgroundColor: AppColors.gold,
                          ),
                          const SizedBox(height: 12),
                          // Chat FAB
                          _FloatingActionButton(
                            heroTag: 'chatFab',
                            icon: Icons.message,
                            label: 'AI Co-Pilot',
                            onPressed: vm.toggleChatPanel,
                            backgroundColor: Colors.purple.withOpacity(0.9),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _FloatingActionButton extends StatelessWidget {
  const _FloatingActionButton({
    required this.heroTag,
    required this.icon,
    required this.label,
    required this.onPressed,
    required this.backgroundColor,
  });

  final String heroTag;
  final IconData icon;
  final String label;
  final VoidCallback onPressed;
  final Color backgroundColor;

  @override
  Widget build(BuildContext context) {
    return FloatingActionButton.extended(
      heroTag: heroTag,
      backgroundColor: backgroundColor,
      foregroundColor: Colors.white,
      elevation: 8,
      onPressed: onPressed,
      icon: Icon(icon, size: 20),
      label: Text(
        label,
        style: const TextStyle(
          fontWeight: FontWeight.w600,
          fontSize: 13,
        ),
      ),
    );
  }
}

class _HudTopBar extends StatelessWidget {
  const _HudTopBar({
    required this.clockLabel,
    required this.onBack,
    required this.status,
    required this.onDismissStatus,
  });

  final String clockLabel;
  final VoidCallback onBack;
  final String? status;
  final VoidCallback onDismissStatus;

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: 16,
      left: 24,
      right: 24,
      child: Column(
        children: [
          Row(
            children: [
              IconButton.filled(
                onPressed: onBack,
                style: IconButton.styleFrom(
                  backgroundColor: Colors.black.withOpacity(0.5),
                ),
                icon: const Icon(Icons.arrow_back),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: Colors.black.withOpacity(0.45),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(color: Colors.white.withOpacity(0.08)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.schedule, size: 16),
                    const SizedBox(width: 8),
                    Text(
                      clockLabel,
                      style: const TextStyle(letterSpacing: 1.1),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (status != null) ...[
            const SizedBox(height: 12),
            Material(
              color: Colors.deepOrange.withOpacity(0.15),
              borderRadius: BorderRadius.circular(16),
              child: ListTile(
                dense: true,
                title: Text(
                  status!,
                  style: const TextStyle(color: Colors.white, fontSize: 13),
                ),
                trailing: IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  onPressed: onDismissStatus,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

