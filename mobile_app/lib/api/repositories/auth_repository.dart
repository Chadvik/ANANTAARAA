import '../exceptions/api_exception.dart';
import '../models/request/auth_request_models.dart';
import '../services/auth_service.dart';
import '../utils/validation_utils.dart';
import '../utils/image_utils.dart';
import '../../models/user_model.dart';

class AuthRepository {
  final AuthService _authService;

  AuthRepository(this._authService);

  /// Request OTP (Step 1)
  /// Returns session_id for subsequent steps
  Future<String> requestOtp(String contactValue) async {
    try {
      final request = RequestOtpRequest(contactValue: contactValue);
      final response = await _authService.requestOtp(request);
      return response.sessionId;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to request OTP: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Verify OTP (Step 2)
  /// Returns:
  /// - If is_new_user = true: session_id for Step 3
  /// - If is_new_user = false: UserModel with auth_token (login complete)
  /// 
  /// Request body includes:
  /// - session_id: The session ID from Step 1 (request-otp)
  /// - otp_code: The 6-digit OTP code
  Future<VerifyOtpResult> verifyOtp(String sessionId, String otpCode) async {
    try {
      // Validate session_id
      if (sessionId.isEmpty) {
        throw ValidationException(
          message: 'Session ID is required.',
        );
      }

      // Validate OTP format
      if (!ValidationUtils.isValidOtp(otpCode)) {
        throw ValidationException(
          message: 'OTP must be 6 digits.',
        );
      }

      // Create request with session_id and otp_code in request body
      final request = VerifyOtpRequest(
        sessionId: sessionId,
        otpCode: otpCode,
      );

      final response = await _authService.verifyOtp(request);

      if (response.isNewUser) {
        // New user - return session_id for profile completion
        return VerifyOtpResult(
          isNewUser: true,
          sessionId: sessionId,
          user: null,
          authToken: null,
        );
      } else {
        // Existing user - login complete
        if (response.authToken == null || response.userId == null) {
          throw AuthenticationException(
            message: 'Authentication token not received.',
          );
        }

        // Create user model from response
        // Note: API doesn't return full user data here, so we create a minimal user
        final user = UserModel(
          uid: response.userId!,
          name: '', // Will be fetched from profile endpoint if needed
          username: '', // Will be fetched from profile endpoint if needed
          email: null,
          isAnonymous: false,
        );

        return VerifyOtpResult(
          isNewUser: false,
          sessionId: null,
          user: user,
          authToken: response.authToken!,
        );
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to verify OTP: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Complete Profile (Step 3)
  /// Final step for new users
  Future<UserModel> completeProfile({
    required String sessionId,
    required String name,
    required String username,
    String? profileImagePath,
  }) async {
    try {
      if (name.isEmpty || username.isEmpty) {
        throw ValidationException(
          message: 'Name and username are required.',
        );
      }

      // Convert image to base64 if provided
      String? profileImageBase64;
      if (profileImagePath != null) {
        // Validate image size (max 5MB)
        final isValidSize = await ImageUtils.validateImageSize(profileImagePath);
        if (!isValidSize) {
          throw ValidationException(
            message: 'Image size must be less than 5MB.',
          );
        }

        profileImageBase64 = await ImageUtils.imageToBase64(profileImagePath);
        if (profileImageBase64 == null) {
          throw ValidationException(
            message: 'Failed to process image.',
          );
        }
      }

      final request = CompleteProfileRequest(
        sessionId: sessionId,
        name: name,
        username: username,
        profileImage: profileImageBase64,
      );

      final response = await _authService.completeProfile(request);

      // Create user model from response
      final user = UserModel(
        uid: response.userId,
        name: name,
        username: username,
        email: null, // Will be set from contact_value if needed
        isAnonymous: false,
        profilePic: response.profileUrl,
      );

      return user;
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to complete profile: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Sign in as guest
  /// Creates a guest user locally without API call to bypass authentication
  Future<UserModel> signInAsGuest() async {
    try {
      // Generate a unique guest user ID using timestamp
      final timestamp = DateTime.now().millisecondsSinceEpoch;
      final guestId = 'guest_$timestamp';
      
      // Create guest user model locally (no API call needed)
      final user = UserModel(
        uid: guestId,
        name: 'Guest User',
        username: 'guest_${timestamp.toString().substring(0, 8)}',
        email: null,
        isAnonymous: true,
        profilePic: null,
      );

      return user;
    } catch (e) {
      throw ApiException(
        message: 'Failed to sign in as guest: ${e.toString()}',
        originalError: e,
      );
    }
  }
}

/// Result from verify OTP step
class VerifyOtpResult {
  final bool isNewUser;
  final String? sessionId; // For new users (Step 3)
  final UserModel? user; // For existing users (login complete)
  final String? authToken; // For existing users

  VerifyOtpResult({
    required this.isNewUser,
    this.sessionId,
    this.user,
    this.authToken,
  });
}
