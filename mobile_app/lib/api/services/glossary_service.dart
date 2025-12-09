import 'package:dio/dio.dart';

import '../services/api_client.dart';
import '../config/api_constants.dart';

class GlossaryService {
  final ApiClient _apiClient;

  GlossaryService(this._apiClient);

  Future<Response> getGlossaryTerms({String? search}) async {
    final query = <String, dynamic>{};
    if (search != null && search.trim().isNotEmpty) {
      query['search'] = search.trim();
    }
    return _apiClient.get(
      '/glossary',
      queryParameters: query.isNotEmpty ? query : null,
      options: Options(
        headers: {
          ApiConstants.headerAccept: ApiConstants.contentTypeJson,
        },
      ),
    );
  }
}


