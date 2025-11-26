import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/celestial_object.dart';

class StellariumService {
  static const String _defaultKey = 'REPLACE_WITH_GEMINI_KEY';
  static const String _modelUrl =
      'https://generativelanguage.googleapis.com/v1beta/models/'
      'gemini-2.5-flash-preview-09-2025:generateContent';

  final String _apiKey;

  StellariumService({String? apiKey})
      : _apiKey = apiKey ??
            const String.fromEnvironment(
              'GEMINI_API_KEY',
              defaultValue: _defaultKey,
            );

  bool get _hasValidKey =>
      _apiKey.isNotEmpty &&
      !_apiKey.toLowerCase().contains('replace') &&
      _apiKey != _defaultKey;

  Future<String> analyzeObject(CelestialObject object) async {
    final prompt =
        'I am observing the ${object.type} "${object.name}" in the constellation '
        '${object.constellation}. Apparent magnitude ${object.magnitude}, '
        'coordinates RA ${object.rightAscension}, Dec ${object.declination}. '
        'Share a poetic yet scientific insight or story under 80 words. '
        'Mix heritage, mythology, and astronomy.';
    return _callGemini(prompt);
  }

  Future<String> askAstronomer(String prompt) async {
    return _callGemini(
      prompt,
      systemInstruction:
          'You are Anantaaraa\'s resident astronomer. Keep replies concise, '
          'warm, and focused on observational astronomy.',
    );
  }

  Future<String> _callGemini(
    String prompt, {
    String? systemInstruction,
  }) async {
    if (!_hasValidKey) {
      return 'AI co-pilot offline. Add a valid Gemini API key to enable live responses.';
    }

    try {
      final uri = Uri.parse('$_modelUrl?key=$_apiKey');
      final body = <String, dynamic>{
        'contents': [
          {
            'parts': [
              {'text': prompt},
            ],
          },
        ],
      };

      if (systemInstruction != null && systemInstruction.isNotEmpty) {
        body['systemInstruction'] = {
          'parts': [
            {'text': systemInstruction},
          ],
        };
      }

      final response = await http.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(body),
      );

      if (response.statusCode != 200) {
        return 'Signal lost (HTTP ${response.statusCode}). Try again.';
      }

      final data = jsonDecode(response.body) as Map<String, dynamic>;
      final candidates = data['candidates'] as List<dynamic>?;
      final candidate = candidates?.isNotEmpty == true ? candidates!.first : null;
      final content = (candidate as Map?)?['content'] as Map<String, dynamic>?;
      final parts = content?['parts'] as List<dynamic>?;
      final text = parts?.isNotEmpty == true ? parts!.first['text'] as String? : null;

      return text?.trim().isNotEmpty == true
          ? text!.trim()
          : 'No telemetry returned from Gemini.';
    } catch (error) {
      return 'Telemetry error: ${error.toString()}';
    }
  }
}

