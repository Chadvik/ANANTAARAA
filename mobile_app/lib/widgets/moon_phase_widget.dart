import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../services/astronomical_calculator.dart';

/// Moon phase visualization widget
/// Uses WebView to display the 3D moon phase animation from the web app
class MoonPhaseWidget extends StatefulWidget {
  final MoonPhaseInfo phaseInfo;
  final double size;

  const MoonPhaseWidget({
    super.key,
    required this.phaseInfo,
    this.size = 200,
  });

  @override
  State<MoonPhaseWidget> createState() => _MoonPhaseWidgetState();
}

class _MoonPhaseWidgetState extends State<MoonPhaseWidget> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _initializeWebView();
  }

  void _initializeWebView() {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.transparent)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() => _isLoading = false);
            _updateMoonPhase();
          },
        ),
      )
      ..loadFlutterAsset('assets/moon_phase_widget.html');
  }

  void _updateMoonPhase() {
    final script = '''
      window.postMessage({
        type: 'updateMoonPhase',
        phaseAngle: ${widget.phaseInfo.phaseAngle},
        illumination: ${widget.phaseInfo.illuminationFraction},
        label: '${widget.phaseInfo.label.replaceAll("'", "\\'")}'
      }, '*');
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(covariant MoonPhaseWidget oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.phaseInfo.phaseAngle != oldWidget.phaseInfo.phaseAngle ||
        widget.phaseInfo.illuminationFraction != oldWidget.phaseInfo.illuminationFraction ||
        widget.phaseInfo.label != oldWidget.phaseInfo.label) {
      _updateMoonPhase();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: widget.size,
      width: double.infinity,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Colors.black.withOpacity(0.2),
            Colors.transparent,
          ],
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(24),
        child: Stack(
          children: [
            // WebView with 3D moon animation
            WebViewWidget(controller: _controller),
            // Loading indicator
            if (_isLoading)
              const Positioned.fill(
                child: ColoredBox(
                  color: Colors.black12,
                  child: Center(
                    child: CircularProgressIndicator(
                      color: Color(0xFF06B6D4),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

