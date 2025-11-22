import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../core/app_theme.dart';
import '../view_models/yantra_detail_view_model.dart';
import 'package:provider/provider.dart';

/// Fullscreen Shanku Yantra Interactive Illustration
/// Loads the legacy HTML canvas visualization or React 3D illustration
class ShankuIllustrationFullscreen extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const ShankuIllustrationFullscreen({
    super.key,
    required this.viewModel,
  });

  @override
  State<ShankuIllustrationFullscreen> createState() => _ShankuIllustrationFullscreenState();
}

class _ShankuIllustrationFullscreenState extends State<ShankuIllustrationFullscreen> {
  late final WebViewController _controller;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _initializeWebView();
  }

  void _initializeWebView() {
    // Load the standalone HTML file from Flutter assets
    // This contains the complete Three.js illustration embedded
    
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (String url) {
            setState(() {
              _isLoading = true;
              _error = null;
            });
          },
          onPageFinished: (String url) {
            setState(() {
              _isLoading = false;
            });
            // Inject parameters after the page loads
            _injectParameters();
          },
          onWebResourceError: (WebResourceError error) {
            setState(() {
              _isLoading = false;
              _error = 'Failed to load illustration: ${error.description}';
            });
          },
        ),
      )
      ..loadFlutterAsset('assets/shanku_illustration.html');
  }
  
  void _injectParameters() {
    // Inject parameters via postMessage to the embedded HTML
    final script = '''
      (function() {
        window.postMessage({
          type: 'updateParams',
          latitude: ${widget.viewModel.latitude},
          longitude: ${widget.viewModel.longitude},
          dayOfYear: ${widget.viewModel.dayOfYear},
          timeOfDay: ${widget.viewModel.timeOfDay}
        }, '*');
      })();
    ''';
    // Wait a bit for the page to fully initialize
    Future.delayed(const Duration(milliseconds: 500), () {
      _controller.runJavaScript(script);
    });
  }


  void _updateWebViewParams() {
    final script = '''
      window.postMessage({
        type: 'updateParams',
        latitude: ${widget.viewModel.latitude},
        longitude: ${widget.viewModel.longitude},
        dayOfYear: ${widget.viewModel.dayOfYear},
        timeOfDay: ${widget.viewModel.timeOfDay}
      }, '*');
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(ShankuIllustrationFullscreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.viewModel.latitude != oldWidget.viewModel.latitude ||
        widget.viewModel.longitude != oldWidget.viewModel.longitude ||
        widget.viewModel.dayOfYear != oldWidget.viewModel.dayOfYear ||
        widget.viewModel.timeOfDay != oldWidget.viewModel.timeOfDay) {
      _updateWebViewParams();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      appBar: AppBar(
        backgroundColor: AppColors.deepNavy,
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: const Text(
          'Shanku Yantra Interactive',
          style: TextStyle(color: Colors.white),
        ),
        actions: [
          IconButton(
            icon: Icon(
              widget.viewModel.isPlaying ? Icons.pause : Icons.play_arrow,
              color: AppColors.gold,
            ),
            onPressed: () {
              widget.viewModel.togglePlaying();
              // Send play/pause command to HTML
              final script = '''
                (function() {
                  const btn = document.getElementById('play-btn');
                  if (btn) btn.click();
                })();
              ''';
              _controller.runJavaScript(script);
            },
          ),
        ],
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            Container(
              color: AppColors.deepNavy,
              child: const Center(
                child: CircularProgressIndicator(
                  color: AppColors.gold,
                ),
              ),
            ),
          if (_error != null)
            Container(
              color: AppColors.deepNavy,
              padding: const EdgeInsets.all(24),
              child: Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.error_outline,
                      size: 64,
                      color: AppColors.gold,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Failed to load illustration',
                      style: TextStyle(
                        fontSize: 18,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _error!,
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.white.withOpacity(0.7),
                      ),
                      textAlign: TextAlign.center,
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

