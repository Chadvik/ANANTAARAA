# API Integration Architecture

This directory contains all API-related code following a clean architecture pattern.

## Directory Structure

```
api/
├── config/              # API configuration
│   ├── api_config.dart      # Base URL, timeouts, constants
│   └── api_constants.dart   # Endpoints, headers, constants
├── exceptions/          # Custom exceptions
│   └── api_exception.dart   # API exception classes
├── models/              # Data models
│   ├── request/             # Request models
│   │   └── auth_request_models.dart
│   └── response/            # Response models
│       └── auth_response_models.dart
├── repositories/        # Business logic layer
│   └── auth_repository.dart
├── services/            # API service layer
│   ├── api_client.dart      # HTTP client wrapper
│   └── auth_service.dart    # Authentication API calls
└── api_manager.dart     # Central API manager (singleton)
```

## Architecture Layers

### 1. Config Layer (`config/`)
- **api_config.dart**: Contains base URL, API version, timeouts, and rate limiting info
- **api_constants.dart**: Contains all endpoint paths, header names, and constants

### 2. Models Layer (`models/`)
- **Request Models**: Data classes for API requests
- **Response Models**: Data classes for API responses with JSON serialization

### 3. Services Layer (`services/`)
- **api_client.dart**: Dio HTTP client wrapper with interceptors
  - Automatic token injection
  - Error handling
  - Request/response logging (debug mode)
  - Platform detection headers
- **auth_service.dart**: Authentication-specific API calls

### 4. Repositories Layer (`repositories/`)
- Business logic layer that converts API responses to app models
- Handles data transformation and validation

### 5. API Manager (`api_manager.dart`)
- Singleton pattern for centralized API access
- Provides access to all services and repositories

## Usage Example

```dart
// Get API manager instance
final apiManager = ApiManager();

// Request OTP
try {
  await apiManager.authRepository.requestOtp('user@example.com');
} on ApiException catch (e) {
  // Handle error
  print(e.message);
}

// Sign In
try {
  final user = await apiManager.authRepository.signIn(
    'user@example.com',
    '123456',
  );
} on AuthenticationException catch (e) {
  // Handle auth error
} on ApiException catch (e) {
  // Handle other errors
}
```

## Error Handling

All API errors are wrapped in custom exceptions:
- `ApiException`: Base exception
- `NetworkException`: Network/connection errors
- `AuthenticationException`: Auth failures (401, 403)
- `ValidationException`: Validation errors (400, 422)
- `RateLimitException`: Rate limit exceeded (429)

## Authentication

JWT tokens are automatically included in requests via the `_AuthInterceptor`.
Set token using:
```dart
apiManager.setAuthToken(token);
```

## Platform Detection

The API client automatically adds platform headers:
- `X-Platform: mobile`
- `X-Device-Type: android` or `ios`

## Rate Limiting

The API is rate-limited to 100 requests per 15 minutes per IP.
Rate limit errors are automatically handled and thrown as `RateLimitException`.

## Adding New Endpoints

1. Add endpoint constant to `api_constants.dart`
2. Create request/response models in `models/`
3. Add service method in appropriate service file
4. Add repository method if business logic needed
5. Update API manager if needed

