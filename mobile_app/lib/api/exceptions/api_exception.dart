class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final String? path;
  final String? method;
  final DateTime timestamp;
  final dynamic originalError;

  ApiException({
    required this.message,
    this.statusCode,
    this.path,
    this.method,
    DateTime? timestamp,
    this.originalError,
  }) : timestamp = timestamp ?? DateTime.now();

  @override
  String toString() {
    return 'ApiException: $message (Status: $statusCode, Path: $path, Method: $method)';
  }
}

class NetworkException extends ApiException {
  NetworkException({
    required String message,
    dynamic originalError,
  }) : super(
          message: message,
          originalError: originalError,
        );
}

class AuthenticationException extends ApiException {
  AuthenticationException({
    required String message,
    int? statusCode,
    String? path,
    String? method,
  }) : super(
          message: message,
          statusCode: statusCode,
          path: path,
          method: method,
        );
}

class ValidationException extends ApiException {
  ValidationException({
    required String message,
    int? statusCode,
    String? path,
    String? method,
  }) : super(
          message: message,
          statusCode: statusCode,
          path: path,
          method: method,
        );
}

class RateLimitException extends ApiException {
  RateLimitException({
    required String message,
    int? statusCode,
    String? path,
    String? method,
  }) : super(
          message: message,
          statusCode: statusCode,
          path: path,
          method: method,
        );
}

