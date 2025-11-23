import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:pdfx/pdfx.dart';
import 'package:open_filex/open_filex.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:provider/provider.dart';
import 'package:http/http.dart' as http;
import 'dart:io';
import 'package:path_provider/path_provider.dart';
import '../core/app_theme.dart';
import '../view_models/app_view_model.dart';
import '../api/config/api_config.dart';

class PdfPreviewWidget extends StatefulWidget {
  final String pdfPath;
  final String? fileName;
  final bool isCompact;

  const PdfPreviewWidget({
    super.key,
    required this.pdfPath,
    this.fileName,
    this.isCompact = false,
  });

  @override
  State<PdfPreviewWidget> createState() => _PdfPreviewWidgetState();
}

class _PdfPreviewWidgetState extends State<PdfPreviewWidget> {
  PdfControllerPinch? _pdfController;
  int _totalPages = 0;
  bool _isLoading = true;
  bool _hasError = false;
  bool _isDocumentReady = false;

  @override
  void initState() {
    super.initState();
    _loadPdf();
  }

  bool get _isUrl => widget.pdfPath.startsWith('http://') || widget.pdfPath.startsWith('https://');
  bool get _isRelativePath => !_isUrl && (widget.pdfPath.startsWith('/') || widget.pdfPath.contains('/uploads/'));

  Future<void> _loadPdf() async {
    try {
      debugPrint('📄 Loading PDF from: ${widget.pdfPath}');
      Uint8List pdfBytes;
      
      if (_isRelativePath || (_isUrl && widget.pdfPath.contains(ApiConfig.baseUrl))) {
        // Use attachment API for relative paths or API URLs
        final viewModel = Provider.of<AppViewModel>(context, listen: false);
        
        // Extract the relative path from URL if it's a full API URL
        String attachmentPath = widget.pdfPath;
        if (_isUrl && widget.pdfPath.contains(ApiConfig.baseUrl)) {
          try {
            final uri = Uri.parse(widget.pdfPath);
            attachmentPath = uri.path;
          } catch (e) {
            // If parsing fails, try to extract path manually
            final urlMatch = RegExp(r'https?://[^/]+(.+)').firstMatch(widget.pdfPath);
            if (urlMatch != null) {
              attachmentPath = urlMatch.group(1)!;
            }
          }
        }
        
        debugPrint('📥 Fetching PDF from attachment API: $attachmentPath');
        // Get PDF bytes from attachment API
        final bytes = await viewModel.getAttachment(attachmentPath);
        pdfBytes = Uint8List.fromList(bytes);
        debugPrint('✅ PDF bytes received: ${pdfBytes.length} bytes');
      } else if (_isUrl) {
        // For external URLs (not from our API), use direct HTTP
        final response = await http.get(Uri.parse(widget.pdfPath));
        if (response.statusCode == 200) {
          pdfBytes = response.bodyBytes;
        } else {
          throw Exception('Failed to load PDF: ${response.statusCode}');
        }
      } else {
        // Load PDF from local file
        final file = File(widget.pdfPath);
        if (await file.exists()) {
          pdfBytes = await file.readAsBytes();
        } else {
          throw Exception('PDF file not found: ${widget.pdfPath}');
        }
      }
      
      if (!mounted) return;
      
      debugPrint('📖 Opening PDF document...');
      // Open the PDF document first
      final pdfDoc = await PdfDocument.openData(pdfBytes);
      debugPrint('✅ PDF document opened');
      
      if (!mounted) {
        return;
      }
      
      // Get page count from the document
      try {
        _totalPages = pdfDoc.pagesCount;
        debugPrint('📄 PDF has $_totalPages pages');
      } catch (e) {
        debugPrint('⚠️ Error getting page count: $e');
        _totalPages = 0;
      }
      
      // Create controller with the opened document
      _pdfController = PdfControllerPinch(
        document: Future.value(pdfDoc),
      );
      
      debugPrint('✅ PDF controller created');
      
      // Wait for the document to be ready
      await Future.delayed(const Duration(milliseconds: 300));
      
      // Verify the controller is ready
      if (_pdfController != null) {
        try {
          // Try to access pagesCount to ensure document is loaded
          final pages = _pdfController!.pagesCount;
          debugPrint('✅ PDF controller ready with $pages pages');
          _isDocumentReady = true;
        } catch (e) {
          debugPrint('⚠️ PDF controller not fully ready yet: $e');
          // Wait a bit more
          await Future.delayed(const Duration(milliseconds: 500));
          _isDocumentReady = true;
        }
      }
      
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
        debugPrint('✅ PDF preview ready');
      }
    } catch (e, stackTrace) {
      debugPrint('❌ PDF loading error: $e');
      debugPrint('Stack trace: $stackTrace');
      if (mounted) {
        setState(() {
          _hasError = true;
          _isLoading = false;
        });
      }
      _pdfController?.dispose();
      _pdfController = null;
    }
  }

  Future<void> _openInExternalApp() async {
    try {
      if (_isRelativePath || (_isUrl && widget.pdfPath.contains(ApiConfig.baseUrl))) {
        // Use attachment API to download PDF, then open it
        final viewModel = Provider.of<AppViewModel>(context, listen: false);
        
        // Extract the relative path from URL if it's a full API URL
        String attachmentPath = widget.pdfPath;
        if (_isUrl && widget.pdfPath.contains(ApiConfig.baseUrl)) {
          try {
            final uri = Uri.parse(widget.pdfPath);
            attachmentPath = uri.path;
          } catch (e) {
            final urlMatch = RegExp(r'https?://[^/]+(.+)').firstMatch(widget.pdfPath);
            if (urlMatch != null) {
              attachmentPath = urlMatch.group(1)!;
            }
          }
        }
        
        // Show loading indicator
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Downloading PDF...'),
              duration: Duration(seconds: 1),
            ),
          );
        }
        
        // Get PDF bytes from attachment API
        final bytes = await viewModel.getAttachment(attachmentPath);
        
        // Save to temporary file
        final tempDir = await getTemporaryDirectory();
        final fileName = widget.fileName ?? 'document.pdf';
        final file = File('${tempDir.path}/$fileName');
        await file.writeAsBytes(bytes);
        
        // Open the file
        final result = await OpenFilex.open(file.path);
        if (result.type != ResultType.done) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Could not open file: ${result.message}'),
                backgroundColor: Colors.red,
              ),
            );
          }
        }
      } else if (_isUrl) {
        // For external URLs, open in browser
        final uri = Uri.parse(widget.pdfPath);
        if (await canLaunchUrl(uri)) {
          await launchUrl(uri, mode: LaunchMode.externalApplication);
        } else {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Could not open PDF URL'),
                backgroundColor: Colors.red,
              ),
            );
          }
        }
      } else {
        // Open local file
        final result = await OpenFilex.open(widget.pdfPath);
        if (result.type != ResultType.done) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Could not open file: ${result.message}'),
                backgroundColor: Colors.red,
              ),
            );
          }
        }
      }
    } catch (e) {
      debugPrint('Error opening PDF: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error opening file: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _pdfController?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.3),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.glassBorder.withOpacity(0.5),
            width: 1.5,
          ),
        ),
        child: Center(
          child: CircularProgressIndicator(
            valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
          ),
        ),
      );
    }

    if (_hasError) {
      return _buildErrorView();
    }

    return GestureDetector(
      onTap: _openInExternalApp,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.3),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.glassBorder.withOpacity(0.5),
            width: 1.5,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // PDF Preview - First Page
            Container(
              height: widget.isCompact ? 150 : 200,
              width: double.infinity,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: Colors.white.withOpacity(0.2),
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.1),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: _pdfController != null && !_isLoading && _isDocumentReady
                    ? PdfViewPinch(
                        controller: _pdfController!,
                        scrollDirection: Axis.horizontal,
                        padding: 0,
                      )
                    : Container(
                        color: Colors.white,
                        child: Center(
                          child: CircularProgressIndicator(
                            valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                          ),
                        ),
                      ),
              ),
            ),
            const SizedBox(height: 12),
            // File info and open button
            Row(
              children: [
                // File icon
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                    color: Colors.red.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: Colors.red.withOpacity(0.3),
                      width: 1,
                    ),
                  ),
                  child: Icon(
                    Icons.picture_as_pdf,
                    color: Colors.red,
                    size: 28,
                  ),
                ),
                const SizedBox(width: 16),
                // File info
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.fileName ?? 'Document.pdf',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                          height: 1.3,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Text(
                            'PDF',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.6),
                              fontSize: 13,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                          if (_totalPages > 0) ...[
                            Text(
                              ' • ',
                              style: TextStyle(
                                color: Colors.white.withOpacity(0.4),
                                fontSize: 13,
                              ),
                            ),
                            Text(
                              'Page 1',
                              style: TextStyle(
                                color: Colors.white.withOpacity(0.6),
                                fontSize: 13,
                              ),
                            ),
                            if (_totalPages > 1) ...[
                              Text(
                                ' +${_totalPages - 1}',
                                style: TextStyle(
                                  color: AppColors.cyan,
                                  fontSize: 13,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ],
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                // Open button
                GestureDetector(
                  onTap: _openInExternalApp,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.cyan.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: AppColors.cyan,
                        width: 1.5,
                      ),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.open_in_new,
                          color: AppColors.cyan,
                          size: 20,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Open',
                          style: TextStyle(
                            color: AppColors.cyan,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorView() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.midNavy.withOpacity(0.3),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppColors.glassBorder.withOpacity(0.5),
          width: 1.5,
        ),
      ),
      child: Row(
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: Colors.red.withOpacity(0.2),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: Colors.red.withOpacity(0.3),
                width: 1,
              ),
            ),
            child: Icon(
              Icons.picture_as_pdf,
              color: Colors.red,
              size: 28,
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.fileName ?? 'Document.pdf',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  'PDF • Error loading preview',
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.6),
                    fontSize: 13,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          GestureDetector(
            onTap: _openInExternalApp,
            child: Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.cyan.withOpacity(0.2),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: AppColors.cyan,
                  width: 1.5,
                ),
              ),
              child: Column(
                children: [
                  Icon(
                    Icons.open_in_new,
                    color: AppColors.cyan,
                    size: 20,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Open',
                    style: TextStyle(
                      color: AppColors.cyan,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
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

