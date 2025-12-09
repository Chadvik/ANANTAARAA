import 'package:dio/dio.dart';

import '../config/kundali_config.dart';

/// Dedicated service for interacting with the backend Kundali endpoints.
///
/// Uses its own Dio instance so we can hit `/api/token` and `/api/v2/astrology`
/// routes that sit alongside the `/api/v1` space used in the shared ApiClient.
class KundaliService {
  late final Dio _dio;

  KundaliService() {
    _dio = Dio(
      BaseOptions(
        baseUrl: 'https://api.prokerala.com',
        connectTimeout: const Duration(seconds: 30),
        receiveTimeout: const Duration(seconds: 30),
        sendTimeout: const Duration(seconds: 30),
      ),
    );
  }

  Future<String> fetchAccessToken() async {
    final params = {
      'grant_type': 'client_credentials',
      'client_id': KundaliConfig.clientId,
      'client_secret': KundaliConfig.clientSecret,
    };

    final response = await _dio.post(
      '/token',
      data: params,
      options: Options(
        contentType: Headers.formUrlEncodedContentType,
        headers: {'Accept': 'application/json'},
      ),
    );

    final data = response.data;
    if (data is Map && data['access_token'] is String) {
      return data['access_token'] as String;
    }
    throw Exception('Kundali token response missing access_token');
  }

  Future<dynamic> fetchAstrologyData({
    required String endpoint,
    required Map<String, String> queryParameters,
    required String bearerToken,
    bool expectText = false,
  }) async {
    final response = await _dio.get(
      '/v2/astrology/$endpoint',
      queryParameters: queryParameters,
      options: Options(
        responseType: expectText ? ResponseType.plain : ResponseType.json,
        headers: {'Authorization': 'Bearer $bearerToken'},
      ),
    );
    return response.data;
  }
}


