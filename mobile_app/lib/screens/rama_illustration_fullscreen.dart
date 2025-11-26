import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../core/app_theme.dart';
import '../view_models/yantra_detail_view_model.dart';

/// Fullscreen Rama Yantra Interactive Illustration
/// Loads the standalone HTML file with Three.js visualization
class RamaIllustrationFullscreen extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const RamaIllustrationFullscreen({
    super.key,
    required this.viewModel,
  });

  @override
  State<RamaIllustrationFullscreen> createState() => _RamaIllustrationFullscreenState();
}

class _RamaIllustrationFullscreenState extends State<RamaIllustrationFullscreen> {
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
      ..loadFlutterAsset('assets/rama_samrat_yantra.html');
  }
  
  void _injectParameters() {
    // Inject parameters via postMessage to the embedded HTML
    // Rama Yantra uses sunPath (0-180) which controls the sun's position
    final sunPath = widget.viewModel.sunPath;
    
    final script = '''
      (function() {
        if (typeof CONFIG !== 'undefined') {
          CONFIG.sunPath = $sunPath;
          if (typeof updateSun === 'function') {
            updateSun();
          }
        }
      })();
    ''';
    // Wait a bit for the page to fully initialize
    Future.delayed(const Duration(milliseconds: 500), () {
      _controller.runJavaScript(script);
    });
  }

  void _updateWebViewParams() {
    final sunPath = widget.viewModel.sunPath;
    final script = '''
      (function() {
        if (typeof CONFIG !== 'undefined') {
          CONFIG.sunPath = $sunPath;
          if (typeof updateSun === 'function') {
            updateSun();
          }
        }
      })();
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(RamaIllustrationFullscreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.viewModel.sunPath != oldWidget.viewModel.sunPath) {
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
          'Rama Yantra Interactive',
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

