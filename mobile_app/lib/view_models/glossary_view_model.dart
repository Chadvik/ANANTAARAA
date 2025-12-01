import 'package:flutter/material.dart';

import '../api/api_manager.dart';
import '../models/glossary_term_model.dart';

class GlossaryViewModel extends ChangeNotifier {
  final _repository = ApiManager().glossaryRepository;

  final List<GlossaryTerm> _allTerms = [];
  List<GlossaryTerm> _filteredTerms = [];
  GlossaryTerm? _selectedTerm;
  bool _isLoading = false;
  String? _error;
  String _search = '';
  bool _hasFetched = false;

  List<GlossaryTerm> get filteredTerms => _filteredTerms;
  GlossaryTerm? get selectedTerm => _selectedTerm;
  bool get isLoading => _isLoading;
  String? get error => _error;
  String get search => _search;

  Future<void> initialize() async {
    if (_hasFetched) return;
    await fetchGlossaryTerms();
  }

  Future<void> fetchGlossaryTerms() async {
    try {
      _setLoading(true);
      _error = null;
      final terms = await _repository.fetchGlossaryTerms();
      _allTerms
        ..clear()
        ..addAll(terms);
      _applyFilter();
      if (_filteredTerms.isNotEmpty) {
        _selectedTerm = _filteredTerms.first;
      } else {
        _selectedTerm = null;
      }
      _hasFetched = true;
    } catch (e) {
      _error = e.toString();
    } finally {
      _setLoading(false);
    }
  }

  void refresh() {
    _hasFetched = false;
    fetchGlossaryTerms();
  }

  void updateSearch(String value) {
    _search = value;
    _applyFilter();
  }

  void _applyFilter() {
    if (_search.trim().isEmpty) {
      _filteredTerms = List.unmodifiable(_allTerms);
    } else {
      final lower = _search.trim().toLowerCase();
      _filteredTerms = List.unmodifiable(
        _allTerms.where(
          (term) => term.term.toLowerCase().startsWith(lower),
        ),
      );
    }

    if (_filteredTerms.isNotEmpty) {
      final stillSelected = _filteredTerms.firstWhere(
        (term) => term.id == _selectedTerm?.id,
        orElse: () => _filteredTerms.first,
      );
      _selectedTerm = stillSelected;
    } else {
      _selectedTerm = null;
    }
    notifyListeners();
  }

  void selectTerm(GlossaryTerm term) {
    _selectedTerm = term;
    notifyListeners();
  }

  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }
}


