import 'package:flutter/material.dart';
import '../view_models/yantra_detail_view_model.dart';
import 'samrat_illustration_fullscreen.dart';

/// Full-screen 3D simulation view for Samrat Yantra
/// This is now a wrapper that uses the WebView-based implementation
class SamratSimulatorFullscreen extends StatelessWidget {
  final YantraDetailViewModel viewModel;
  
  const SamratSimulatorFullscreen({
    super.key,
    required this.viewModel,
  });

  @override
  Widget build(BuildContext context) {
    // Use the new WebView-based fullscreen screen
    return SamratIllustrationFullscreen(viewModel: viewModel);
  }
}

