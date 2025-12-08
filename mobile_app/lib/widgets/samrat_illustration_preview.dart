import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../core/app_theme.dart';
import '../view_models/yantra_detail_view_model.dart';

/// Inline Samrat preview WebView that loads the standalone HTML asset.
class SamratIllustrationPreview extends StatefulWidget {
  final YantraDetailViewModel viewModel;

  const SamratIllustrationPreview({super.key, required this.viewModel});

  @override
  State<SamratIllustrationPreview> createState() => _SamratIllustrationPreviewState();
}

class _SamratIllustrationPreviewState extends State<SamratIllustrationPreview> {
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _init();
  }

  void _init() {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(AppColors.deepNavy)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (_) {
            setState(() => _isLoading = false);
            _injectParams();
          },
        ),
      )
      ..loadFlutterAsset('assets/samrat_yantra_standalone.html');
  }

  void _injectParams() {
    final script = '''
      window.postMessage({
        type: 'updateParams',
        solarTime: ${widget.viewModel.solarTime},
        declination: ${widget.viewModel.declination},
        isPlaying: ${widget.viewModel.isPlaying}
      }, '*');
    ''';
    _controller.runJavaScript(script);
  }

  @override
  void didUpdateWidget(covariant SamratIllustrationPreview oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.viewModel.solarTime != oldWidget.viewModel.solarTime ||
        widget.viewModel.declination != oldWidget.viewModel.declination ||
        widget.viewModel.isPlaying != oldWidget.viewModel.isPlaying) {
      _injectParams();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        WebViewWidget(controller: _controller),
        if (_isLoading)
          const Positioned.fill(
            child: ColoredBox(
              color: Colors.black12,
              child: Center(
                child: CircularProgressIndicator(color: AppColors.gold),
              ),
            ),
          ),
      ],
    );
  }
}

