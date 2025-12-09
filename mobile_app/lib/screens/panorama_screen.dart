import 'dart:io' show Platform;

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../core/app_theme.dart';

/// Fullscreen panorama experience rendered via WebView.
/// Loads the panorama hosted by the backend (`/panorama/index.html`).
class PanoramaScreen extends StatefulWidget {
  final VoidCallback onBack;
  final ValueChanged<bool>? onFullscreenChanged;

  const PanoramaScreen({
    super.key,
    required this.onBack,
    this.onFullscreenChanged,
  });

  @override
  State<PanoramaScreen> createState() => _PanoramaScreenState();
}

class _PanoramaScreenState extends State<PanoramaScreen> {
  static const String _envPanoramaBaseUrl = String.fromEnvironment(
    'PANORAMA_BASE_URL',
  );
  static const String _devTunnelBaseUrl =
      'https://qkhgtfns-7000.inc1.devtunnels.ms';

  late final WebViewController _controller;
  late final String _panoramaBaseUrl;
  late Uri _currentPanoramaUri;
  bool _isLoading = true;
  String? _error;
  bool _isFullscreen = false;

  @override
  void initState() {
    super.initState();
    _panoramaBaseUrl = _resolveBaseUrl();
    _initializeWebView();
  }

  String _resolveBaseUrl() {
    if (_envPanoramaBaseUrl.isNotEmpty) {
      return _envPanoramaBaseUrl;
    }

    if (_devTunnelBaseUrl.isNotEmpty) {
      return _devTunnelBaseUrl;
    }

    if (kIsWeb) {
      return 'http://localhost:7000';
    }

    if (Platform.isAndroid) {
      // Android emulator translates localhost to 10.0.2.2
      return 'http://10.0.2.2:7000';
    }

    return 'http://localhost:7000';
  }

  Uri _buildPanoramaUri() {
    final cacheBuster = DateTime.now().millisecondsSinceEpoch;
    final uri = Uri.parse('$_panoramaBaseUrl/panorama/index.html');
    final existingParams = Map<String, String>.from(uri.queryParameters);
    existingParams['mode'] = 'vr';
    existingParams['ts'] = cacheBuster.toString();
    return uri.replace(queryParameters: existingParams);
  }

  void _initializeWebView() {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (_) {
            setState(() {
              _isLoading = true;
              _error = null;
            });
          },
          onPageFinished: (_) {
            if (mounted) {
              setState(() {
                _isLoading = false;
              });
            }
          },
          onWebResourceError: (WebResourceError error) {
            if (!mounted) return;
            final typeLabel =
                error.errorType?.name ??
                error.errorType?.toString() ??
                'unknown';
            setState(() {
              _isLoading = false;
              _error =
                  'Unable to load panorama ($typeLabel): ${error.description}';
            });
          },
        ),
      )
      ..loadRequest(_currentPanoramaUri = _buildPanoramaUri());
  }

  void _reloadPanorama() {
    setState(() {
      _isLoading = true;
      _error = null;
    });
    _currentPanoramaUri = _buildPanoramaUri();
    _controller.loadRequest(_currentPanoramaUri);
  }

  void _toggleFullscreen() {
    setState(() {
      _isFullscreen = !_isFullscreen;
    });
    
    // Notify parent about fullscreen state change
    widget.onFullscreenChanged?.call(_isFullscreen);
    
    if (_isFullscreen) {
      // Hide system UI for true fullscreen
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    } else {
      // Restore system UI when exiting fullscreen
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    }
  }

  void _exitFullscreen() {
    if (_isFullscreen) {
      setState(() {
        _isFullscreen = false;
      });
      widget.onFullscreenChanged?.call(false);
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    }
  }

  @override
  void dispose() {
    // Restore system UI when disposing
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.deepNavy,
      body: _isFullscreen
          ? Stack(
              children: [
                // Fullscreen WebView - fills entire screen, no SafeArea
                Positioned.fill(
                  child: WebViewWidget(controller: _controller),
                ),
                if (_isLoading) _buildLoadingOverlay(),
                if (_error != null) _buildErrorOverlay(),
                _buildFullscreenBackButton(),
              ],
            )
          : SafeArea(
              child: Column(
                children: [
                  _buildHeader(),
                  _buildConnectionBanner(),
                  Expanded(
                    child: Stack(
                      children: [
                        WebViewWidget(controller: _controller),
                        if (_isLoading) _buildLoadingOverlay(),
                        if (_error != null) _buildErrorOverlay(),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.arrow_back_ios_new, color: Colors.white),
            onPressed: widget.onBack,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: const [
                Text(
                  'Ujjain Observatory',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 2),
                Text(
                  'Immersive Panorama',
                  style: TextStyle(
                    color: Colors.white70,
                    fontSize: 12,
                    letterSpacing: 0.5,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            icon: const Icon(Icons.fullscreen, color: AppColors.gold),
            tooltip: 'Enter fullscreen for VR',
            onPressed: _toggleFullscreen,
          ),
          IconButton(
            icon: const Icon(Icons.refresh, color: AppColors.gold),
            tooltip: 'Reload panorama',
            onPressed: _reloadPanorama,
          ),
        ],
      ),
    );
  }

  Widget _buildConnectionBanner() {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.symmetric(horizontal: 16),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.08)),
      ),
      child: Row(
        children: [
          const Icon(Icons.wifi_tethering, color: AppColors.gold, size: 20),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Connected to panorama server',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  _panoramaBaseUrl,
                  style: const TextStyle(color: Colors.white70, fontSize: 11),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoadingOverlay() {
    return Container(
      color: AppColors.deepNavy.withOpacity(0.7),
      child: const Center(
        child: CircularProgressIndicator(color: AppColors.gold),
      ),
    );
  }

  Widget _buildErrorOverlay() {
    return Container(
      color: AppColors.deepNavy.withOpacity(0.9),
      padding: const EdgeInsets.all(24),
      child: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.wifi_off, color: Colors.white70, size: 48),
            const SizedBox(height: 16),
            Text(
              _error ?? 'Failed to load panorama',
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: _reloadPanorama,
              icon: const Icon(Icons.refresh),
              label: const Text('Try again'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFullscreenBackButton() {
    return Positioned(
      top: MediaQuery.of(context).padding.top + 8,
      left: 8,
      child: Container(
        decoration: BoxDecoration(
          color: Colors.black.withOpacity(0.6),
          shape: BoxShape.circle,
          border: Border.all(
            color: AppColors.gold.withOpacity(0.7),
            width: 2,
          ),
        ),
        child: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppColors.gold),
          tooltip: 'Exit fullscreen',
          onPressed: _exitFullscreen,
          iconSize: 24,
          padding: const EdgeInsets.all(8),
        ),
      ),
    );
  }
}
