# API Integration Guide

## Overview

The Flutter app now has a complete API integration architecture following best practices. All API-related code is organized in the `lib/api/` directory.

## Architecture

```
lib/api/
├── config/                    # Configuration files
│   ├── api_config.dart        # Base URL, timeouts, constants
│   └── api_constants.dart     # Endpoints, headers
├── exceptions/                # Custom exceptions
│   └── api_exception.dart     # API exception classes
├── models/                    # Data models
│   ├── request/              # Request models
│   │   └── auth_request_models.dart
│   └── response/             # Response models
│       └── auth_response_models.dart
├── repositories/              # Business logic layer
│   └── auth_repository.dart
├── services/                  # API service layer
│   ├── api_client.dart        # HTTP client (Dio)
│   └── auth_service.dart      # Auth API calls
├── utils/                     # Utility functions
│   ├── device_utils.dart      # Device detection
│   └── validation_utils.dart # Input validation
├── api_manager.dart           # Central API manager
└── README.md                  # API documentation
```

## Key Features

### 1. **Automatic Platform Detection**
- Automatically adds `X-Platform: mobile` header
- Detects device type (`android` or `ios`) via `X-Device-Type` header

### 2. **JWT Token Management**
- Tokens are automatically included in requests via interceptors
- Token is stored in ApiClient and added to Authorization header

### 3. **Error Handling**
- Custom exception classes for different error types
- Network errors, authentication errors, validation errors, rate limiting
- Consistent error format matching API response structure

### 4. **Request/Response Models**
- Type-safe request models with JSON serialization
- Response models with JSON deserialization
- Automatic phone number formatting to E.164 format

### 5. **Validation**
- Email validation
- Phone number validation
- OTP format validation (6 digits)
- Input sanitization

## Usage

### Initialize API Manager

```dart
import 'package:anantara/api/api_manager.dart';

final apiManager = ApiManager();
```

### Request OTP

```dart
try {
  await apiManager.authRepository.requestOtp('user@example.com');
  // OTP sent successfully
} on ApiException catch (e) {
  // Handle error
  print('Error: ${e.message}');
}
```

### Sign In

```dart
try {
  final user = await apiManager.authRepository.signIn(
    'user@example.com',
    '123456', // OTP
  );
  // User signed in successfully
} on AuthenticationException catch (e) {
  // Handle auth error
} on ValidationException catch (e) {
  // Handle validation error
} on ApiException catch (e) {
  // Handle other errors
}
```

### Sign Up

```dart
try {
  final user = await apiManager.authRepository.signUp(
    phoneOrEmail: 'user@example.com',
    otp: '123456',
    name: 'John Doe',
    username: 'johndoe',
    profilePic: '/path/to/image.jpg', // Optional
  );
  // User signed up successfully
} on ApiException catch (e) {
  // Handle error
}
```

### Sign In as Guest

```dart
try {
  final user = await apiManager.authRepository.signInAsGuest();
  // Guest user created
} on ApiException catch (e) {
  // Handle error
}
```

## Configuration

### Update Base URL

Edit `lib/api/config/api_config.dart`:

```dart
static const String baseUrl = 'https://your-api-domain.com';
```

### API Endpoints

All endpoints are defined in `lib/api/config/api_constants.dart`:

- `/auth/request-otp` - Request OTP
- `/auth/signin` - Sign in with OTP
- `/auth/signup` - Sign up with OTP and profile
- `/auth/guest` - Sign in as guest
- `/auth/refresh` - Refresh token
- `/auth/logout` - Logout

## Error Types

### NetworkException
- Connection timeouts
- Network unavailable
- Request cancelled

### AuthenticationException
- Invalid credentials
- Token expired
- Unauthorized access (401, 403)

### ValidationException
- Invalid input data
- Missing required fields (400, 422)

### RateLimitException
- Too many requests (429)
- Rate limit exceeded

## Next Steps

1. **Update Base URL**: Change `api_config.dart` with your actual API URL
2. **Integrate with ViewModels**: Update SignInViewModel and SignUpViewModel to use ApiManager
3. **Token Storage**: Store JWT tokens in SessionService for persistence
4. **Error Handling**: Add user-friendly error messages in UI
5. **Add More Endpoints**: Follow the same pattern for other API endpoints

## Testing

The API integration is ready for testing. You can:

1. Test with mock API responses
2. Use a local development server
3. Test error handling with invalid inputs
4. Test network error scenarios

## Notes

- Phone numbers are automatically formatted to E.164 format (+91 prefix for India by default)
- Email validation uses regex pattern
- OTP must be exactly 6 digits
- All API calls are async and should be wrapped in try-catch
- Tokens are automatically managed by the API client

