class ValidationUtils {
  /// Check if input is a valid email
  static bool isEmail(String input) {
    final emailRegex = RegExp(
      r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
    );
    return emailRegex.hasMatch(input);
  }

  /// Check if input is a valid phone number
  static bool isPhoneNumber(String input) {
    // Remove all non-digit characters except +
    final cleaned = input.replaceAll(RegExp(r'[^\d+]'), '');
    // Check if it starts with + and has 10-15 digits
    return cleaned.startsWith('+') && 
           cleaned.length >= 11 && 
           cleaned.length <= 16;
  }

  /// Format phone number to E.164 format
  static String formatPhoneToE164(String phone, {String defaultCountryCode = '+91'}) {
    // Remove all non-digit characters
    final cleaned = phone.replaceAll(RegExp(r'[^\d]'), '');
    
    // If already in E.164 format, return as is
    if (phone.startsWith('+')) {
      return phone;
    }
    
    // Add default country code if not present
    return '$defaultCountryCode$cleaned';
  }

  /// Validate OTP format (6 digits)
  static bool isValidOtp(String otp) {
    return otp.length == 6 && RegExp(r'^\d{6}$').hasMatch(otp);
  }
}

