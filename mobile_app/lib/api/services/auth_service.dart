import '../config/api_constants.dart';
import '../exceptions/api_exception.dart';
import '../models/request/auth_request_models.dart';
import '../models/response/auth_response_models.dart';
import '../services/api_client.dart';

class AuthService {
  final ApiClient _apiClient;

  AuthService(this._apiClient);

  /// Request OTP (Step 1)
  /// Sends OTP to phone (via SMS) or email (logged to console)
  Future<RequestOtpResponse> requestOtp(RequestOtpRequest request) async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointAuthRequestOtp,
        data: request.toJson(),
      );

      final apiResponse = ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        (data) => data as Map<String, dynamic>,
      );

      if (!apiResponse.success) {
        throw ApiException(
          message: apiResponse.message ?? 'Failed to send OTP.',
          path: ApiConstants.endpointAuthRequestOtp,
          method: 'POST',
        );
      }

      return RequestOtpResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to request OTP: ${e.toString()}',
        path: ApiConstants.endpointAuthRequestOtp,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Verify OTP (Step 2)
  /// Returns is_new_user flag:
  /// - true: User doesn't exist, proceed to Step 3 (complete-profile)
  /// - false: User exists, login complete with auth_token
  Future<VerifyOtpResponse> verifyOtp(VerifyOtpRequest request) async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointAuthVerifyOtp,
        data: request.toJson(),
      );

      final apiResponse = ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        (data) => data as Map<String, dynamic>,
      );

      if (!apiResponse.success) {
        throw AuthenticationException(
          message: apiResponse.message ?? 'OTP verification failed.',
          path: ApiConstants.endpointAuthVerifyOtp,
          method: 'POST',
        );
      }

      final verifyResponse = VerifyOtpResponse.fromJson(response.data);

      // If user exists (not new), store token
      if (!verifyResponse.isNewUser && verifyResponse.authToken != null) {
        _apiClient.setAuthToken(verifyResponse.authToken!);
      }

      return verifyResponse;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to verify OTP: ${e.toString()}',
        path: ApiConstants.endpointAuthVerifyOtp,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Complete Profile (Step 3)
  /// Final step for new users after OTP verification
  /// Creates user account and returns auth_token
  Future<CompleteProfileResponse> completeProfile(CompleteProfileRequest request) async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointAuthCompleteProfile,
        data: request.toJson(),
      );

      final apiResponse = ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        (data) => data as Map<String, dynamic>,
      );

      if (!apiResponse.success) {
        throw ValidationException(
          message: apiResponse.message ?? 'Profile creation failed.',
          path: ApiConstants.endpointAuthCompleteProfile,
          method: 'POST',
        );
      }

      final profileResponse = CompleteProfileResponse.fromJson(response.data);

      // Store token in API client
      _apiClient.setAuthToken(profileResponse.authToken);

      return profileResponse;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to complete profile: ${e.toString()}',
        path: ApiConstants.endpointAuthCompleteProfile,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Sign in as guest
  Future<CompleteProfileResponse> signInAsGuest() async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointAuthGuest,
      );

      final apiResponse = ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        (data) => data as Map<String, dynamic>,
      );

      if (!apiResponse.success) {
        throw ApiException(
          message: apiResponse.message ?? 'Failed to sign in as guest.',
          path: ApiConstants.endpointAuthGuest,
          method: 'POST',
        );
      }

      final guestResponse = CompleteProfileResponse.fromJson(response.data);

      // Store token in API client
      _apiClient.setAuthToken(guestResponse.authToken);

      return guestResponse;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to sign in as guest: ${e.toString()}',
        path: ApiConstants.endpointAuthGuest,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Refresh authentication token
  Future<CompleteProfileResponse> refreshToken(String refreshToken) async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointAuthRefresh,
        data: {'refreshToken': refreshToken},
      );

      final apiResponse = ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        (data) => data as Map<String, dynamic>,
      );

      if (!apiResponse.success) {
        throw AuthenticationException(
          message: apiResponse.message ?? 'Token refresh failed.',
          path: ApiConstants.endpointAuthRefresh,
          method: 'POST',
        );
      }

      final refreshResponse = CompleteProfileResponse.fromJson(response.data);

      // Store new token in API client
      _apiClient.setAuthToken(refreshResponse.authToken);

      return refreshResponse;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to refresh token: ${e.toString()}',
        path: ApiConstants.endpointAuthRefresh,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Logout
  Future<void> logout() async {
    try {
      await _apiClient.post(ApiConstants.endpointAuthLogout);

      // Clear token
      _apiClient.setAuthToken(null);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to logout: ${e.toString()}',
        path: ApiConstants.endpointAuthLogout,
        method: 'POST',
        originalError: e,
      );
    }
  }
}
