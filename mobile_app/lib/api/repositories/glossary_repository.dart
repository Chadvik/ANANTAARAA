import '../services/glossary_service.dart';
import '../models/response/glossary_response_models.dart';
import '../exceptions/api_exception.dart';
import '../../../models/glossary_term_model.dart';

class GlossaryRepository {
  final GlossaryService _service;

  GlossaryRepository(this._service);

  Future<List<GlossaryTerm>> fetchGlossaryTerms({String? search}) async {
    try {
      final response = await _service.getGlossaryTerms(search: search);
      final data = response.data;

      if (data is Map<String, dynamic> && data['data'] is List) {
        final rawList = data['data'] as List;
        return rawList
            .map((item) => GlossaryTermResponse.fromJson(
                  Map<String, dynamic>.from(item as Map),
                ).toGlossaryTerm())
            .toList();
      }

      throw ApiException(
        message: 'Invalid glossary response',
      );
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to load glossary terms: $e',
        originalError: e,
      );
    }
  }
}


