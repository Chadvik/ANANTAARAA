import '../../utils/validation_utils.dart';

/// Request OTP (Step 1)
/// Uses contact_value field that accepts phone (E.164 format) or email
class RequestOtpRequest {
  final String contactValue;

  RequestOtpRequest({
    required this.contactValue,
  });

  Map<String, dynamic> toJson() {
    // Format phone number to E.164 if it's a phone number
    if (ValidationUtils.isEmail(contactValue)) {
      return {
        'contact_value': contactValue,
      };
    } else {
      // Format phone to E.164 format
      final formattedPhone = ValidationUtils.formatPhoneToE164(contactValue);
      return {
        'contact_value': formattedPhone,
      };
    }
  }
}

/// Verify OTP (Step 2)
/// Returns is_new_user flag to determine if user exists
/// 
/// Request body must include:
/// - session_id: The session ID received from request-otp endpoint
/// - otp_code: The 6-digit OTP code
class VerifyOtpRequest {
  final String sessionId;
  final String otpCode;

  VerifyOtpRequest({
    required this.sessionId,
    required this.otpCode,
  }) {
    // Validate that session_id is provided
    if (sessionId.isEmpty) {
      throw ArgumentError('session_id cannot be empty');
    }
    // Validate that otp_code is provided
    if (otpCode.isEmpty) {
      throw ArgumentError('otp_code cannot be empty');
    }
  }

  Map<String, dynamic> toJson() {
    return {
      'session_id': sessionId,
      'otp_code': otpCode,
    };
  }
}

/// Complete Profile (Step 3)
/// Final step for new users after OTP verification
class CompleteProfileRequest {
  final String sessionId;
  final String name;
  final String username;
  final String? profileImage; // Base64 encoded image string

  CompleteProfileRequest({
    required this.sessionId,
    required this.name,
    required this.username,
    this.profileImage,
  });

  Map<String, dynamic> toJson() {
    final base = <String, dynamic>{
      'session_id': sessionId,
      'name': name,
      'username': username,
    };

    if (profileImage != null) {
      base['profile_image'] = profileImage!;
    }

    return base;
  }
}
