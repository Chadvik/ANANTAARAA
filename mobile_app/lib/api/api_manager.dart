import 'services/api_client.dart';
import 'services/auth_service.dart';
import 'services/community_service.dart';
import 'services/glossary_service.dart';
import 'services/kundali_service.dart';
import 'repositories/auth_repository.dart';
import 'repositories/community_repository.dart';
import 'repositories/glossary_repository.dart';
import 'repositories/kundali_repository.dart';

/// Central API Manager - Singleton pattern
/// Provides access to all API services and repositories
class ApiManager {
  static ApiManager? _instance;
  late ApiClient _apiClient;
  late AuthService _authService;
  late AuthRepository _authRepository;
  late CommunityService _communityService;
  late CommunityRepository _communityRepository;
  late GlossaryService _glossaryService;
  late GlossaryRepository _glossaryRepository;
  late KundaliService _kundaliService;
  late KundaliRepository _kundaliRepository;

  ApiManager._internal() {
    _apiClient = ApiClient();
    _authService = AuthService(_apiClient);
    _authRepository = AuthRepository(_authService);
    _communityService = CommunityService(_apiClient);
    _communityRepository = CommunityRepository(_communityService);
    _glossaryService = GlossaryService(_apiClient);
    _glossaryRepository = GlossaryRepository(_glossaryService);
    _kundaliService = KundaliService();
    _kundaliRepository = KundaliRepository(_kundaliService);
  }

  factory ApiManager() {
    _instance ??= ApiManager._internal();
    return _instance!;
  }

  // Getters
  ApiClient get apiClient => _apiClient;
  AuthService get authService => _authService;
  AuthRepository get authRepository => _authRepository;
  CommunityService get communityService => _communityService;
  CommunityRepository get communityRepository => _communityRepository;
  GlossaryService get glossaryService => _glossaryService;
  GlossaryRepository get glossaryRepository => _glossaryRepository;
  KundaliService get kundaliService => _kundaliService;
  KundaliRepository get kundaliRepository => _kundaliRepository;

  /// Set authentication token
  void setAuthToken(String? token) {
    _apiClient.setAuthToken(token);
  }

  /// Clear authentication token
  void clearAuthToken() {
    _apiClient.setAuthToken(null);
  }
}

