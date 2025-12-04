class ApiConfig {
  // Base URL - Update this with your actual API base URL
  static const String baseUrl = 'https://localhost:7000';
  
  // API Version
  static const String apiVersion = 'v1';
  
  // Full API Base URL
  static String get apiBaseUrl => '$baseUrl/api/$apiVersion';
  
  // Timeouts
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  static const Duration sendTimeout = Duration(seconds: 30);
  
  // Rate Limiting Info
  static const int rateLimitWindowMinutes = 15;
  static const int maxRequestsPerWindow = 100;
  
  // OTP Expiration
  static const int otpExpirationMinutes = 10;
}

