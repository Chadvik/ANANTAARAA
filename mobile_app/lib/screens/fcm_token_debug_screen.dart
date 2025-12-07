import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../services/fcm_service.dart';

/// Debug screen to display and copy FCM token
/// Useful for testing and development
class FcmTokenDebugScreen extends StatefulWidget {
  const FcmTokenDebugScreen({super.key});

  @override
  State<FcmTokenDebugScreen> createState() => _FcmTokenDebugScreenState();
}

class _FcmTokenDebugScreenState extends State<FcmTokenDebugScreen> {
  final FcmService _fcmService = FcmService();
  String? _token;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadToken();
  }

  Future<void> _loadToken() async {
    setState(() {
      _isLoading = true;
    });

    // Try to get saved token first
    String? savedToken = await _fcmService.getSavedToken();
    
    // If no saved token, get fresh token
    if (savedToken == null) {
      savedToken = await _fcmService.getToken();
    }

    setState(() {
      _token = savedToken;
      _isLoading = false;
    });
  }

  Future<void> _copyToClipboard() async {
    if (_token != null) {
      await Clipboard.setData(ClipboardData(text: _token!));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('FCM Token copied to clipboard!'),
            duration: Duration(seconds: 2),
          ),
        );
      }
    }
  }

  Future<void> _refreshToken() async {
    setState(() {
      _isLoading = true;
    });

    final newToken = await _fcmService.getToken();
    
    setState(() {
      _token = newToken;
      _isLoading = false;
    });

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Token refreshed!'),
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('FCM Token Debug'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _refreshToken,
            tooltip: 'Refresh Token',
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'Your FCM Token:',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey[200],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.grey[300]!),
                    ),
                    child: SelectableText(
                      _token ?? 'No token available',
                      style: const TextStyle(
                        fontFamily: 'monospace',
                        fontSize: 12,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  ElevatedButton.icon(
                    onPressed: _token != null ? _copyToClipboard : null,
                    icon: const Icon(Icons.copy),
                    label: const Text('Copy to Clipboard'),
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton.icon(
                    onPressed: _refreshToken,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Refresh Token'),
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                  ),
                  const SizedBox(height: 32),
                  const Divider(),
                  const SizedBox(height: 16),
                  const Text(
                    'How to use this token:',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    '1. Copy the token above\n'
                    '2. Use it in your backend test script:\n'
                    '   node test-firebase.js <TOKEN>\n'
                    '3. Or use it in Swagger UI to test notifications',
                    style: TextStyle(fontSize: 14),
                  ),
                ],
              ),
            ),
    );
  }
}

