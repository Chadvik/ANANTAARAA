# Anantara API Integration Documentation

## Overview

This document describes the complete API integration for the Anantara Flutter mobile application. All authentication endpoints are integrated and ready for use.

## API Base Configuration

**Base URL**: Configured in `lib/api/config/api_config.dart`
- Default: `https://api.anantaaraa.com`
- API Version: `v1`
- Full Base URL: `https://api.anantaaraa.com/api/v1`

**Update Base URL**: Edit `lib/api/config/api_config.dart`:
```dart
static const String baseUrl = 'https://your-api-domain.com';
```

## Authentication Flow

### 3-Step OTP Authentication

The authentication follows a 3-step flow:

1. **Request OTP** → Get `session_id`
2. **Verify OTP** → Get `is_new_user` flag and `auth_token` (if existing user)
3. **Complete Profile** → Create account and get `auth_token` (for new users)

---

## API Endpoints

### 1. POST `/auth/request-otp`

**Purpose**: Request OTP for phone number or email (Step 1)

**Request Body**:
```json
{
  "contact_value": "+919201910701"  // Phone in E.164 format
}
```
OR
```json
{
  "contact_value": "user@example.com"  // Email
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "OTP sent to +919201910701",
  "data": {
    "session_id": "session_1234567890_abc123"
  }
}
```

**Error Responses**:
- `400`: Invalid contact value or phone number format
- `500`: Twilio service error or SMS sending failed

**Implementation**:
- File: `lib/api/services/auth_service.dart` → `requestOtp()`
- File: `lib/api/repositories/auth_repository.dart` → `requestOtp()`
- File: `lib/view_models/sign_in_view_model.dart` → `requestOtp()`
- File: `lib/view_models/sign_up_view_model.dart` → `requestOtp()`

**Usage**:
```dart
final apiManager = ApiManager();
final sessionId = await apiManager.authRepository.requestOtp('+919201910701');
```

---

### 2. POST `/auth/verify-otp`

**Purpose**: Verify OTP code (Step 2)

**Request Body**:
```json
{
  "session_id": "session_1234567890_abc123",
  "otp_code": "123456"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "is_new_user": true,           // true = new user, false = existing user
    "auth_token": "string",         // Only if is_new_user = false
    "user_id": "string"            // Only if is_new_user = false
  }
}
```

**Flow Logic**:
- If `is_new_user = true`: Proceed to Step 3 (complete-profile)
- If `is_new_user = false`: Login complete, use `auth_token`

**Error Responses**:
- `400`: Invalid OTP or expired session

**Implementation**:
- File: `lib/api/services/auth_service.dart` → `verifyOtp()`
- File: `lib/api/repositories/auth_repository.dart` → `verifyOtp()`
- Returns: `VerifyOtpResult` with `isNewUser`, `sessionId`, `user`, `authToken`

**Usage**:
```dart
final result = await apiManager.authRepository.verifyOtp(sessionId, '123456');
if (result.isNewUser) {
  // Proceed to profile setup
} else {
  // Login complete
  final user = result.user;
  final token = result.authToken;
}
```

---

### 3. POST `/auth/complete-profile`

**Purpose**: Complete profile for new users (Step 3)

**Request Body**:
```json
{
  "session_id": "session_1234567890_abc123",
  "name": "John Doe",
  "username": "johndoe",
  "profile_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."  // Optional
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Profile created successfully",
  "data": {
    "auth_token": "string",
    "user_id": "string",
    "profile_url": "string"
  }
}
```

**Error Responses**:
- `400`: Validation error, username taken, or invalid session

**Implementation**:
- File: `lib/api/services/auth_service.dart` → `completeProfile()`
- File: `lib/api/repositories/auth_repository.dart` → `completeProfile()`
- File: `lib/api/utils/image_utils.dart` → Converts image to base64
- File: `lib/view_models/sign_up_view_model.dart` → `completeProfile()`

**Profile Image**:
- Automatically converted to base64 format
- Validates image size (max 5MB)
- Format: `data:image/jpeg;base64,...`

**Usage**:
```dart
final user = await apiManager.authRepository.completeProfile(
  sessionId: sessionId,
  name: 'John Doe',
  username: 'johndoe',
  profileImagePath: '/path/to/image.jpg',  // Optional
);
```

---

## Phone Number Formatting

The API requires phone numbers in **E.164 format** (e.g., `+919201910701`).

**Automatic Formatting**:
- Implemented in `lib/api/utils/validation_utils.dart`
- Default country code: `+91` (India)
- Can be customized in `formatPhoneToE164()`

**Supported Formats**:
1. ✅ **Recommended**: `+919201910701` (E.164 with country code)
2. ✅ **Alternative**: `9201910701` (auto-detected as Indian number)
3. ✅ **Alternative**: `9201910701` with separate `country_code` field (not used in current implementation)

**Email Support**:
- Standard email format: `user@example.com`
- Validated using regex pattern

---

## Error Handling

All API errors are wrapped in custom exception classes:

### Exception Types

1. **`ApiException`** - Base exception
   - Generic API errors
   - Status codes: 500, etc.

2. **`NetworkException`** - Network/connection errors
   - Connection timeouts
   - Network unavailable
   - Request cancelled

3. **`AuthenticationException`** - Authentication failures
   - Status codes: 401, 403
   - Invalid credentials
   - Token expired

4. **`ValidationException`** - Validation errors
   - Status codes: 400, 422
   - Invalid input data
   - Missing required fields

5. **`RateLimitException`** - Rate limiting
   - Status code: 429
   - Too many requests

### Error Response Format

All errors follow this structure:
```json
{
  "success": false,
  "message": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/endpoint",
  "method": "GET"
}
```

---

## Token Management

### JWT Token Storage

**Automatic Token Injection**:
- Tokens are automatically added to `Authorization: Bearer <token>` header
- Managed by `_AuthInterceptor` in `api_client.dart`

**Token Storage**:
- Stored in `SessionService` (local storage)
- Stored in `ApiClient` (in-memory)
- Restored on app startup

**Token Lifecycle**:
1. **Login/Sign Up**: Token received from API → Stored in both places
2. **App Restart**: Token loaded from `SessionService` → Restored to `ApiClient`
3. **Logout**: Token cleared from both places

---

## Platform Detection

The API automatically detects the request source:

**Headers Added Automatically**:
- `X-Platform: mobile`
- `X-Device-Type: android` or `ios`

**Implementation**:
- File: `lib/api/services/api_client.dart`
- File: `lib/api/utils/device_utils.dart`

---

## Rate Limiting

**Limits**:
- Window: 15 minutes
- Max Requests: 100 per window per IP

**Handling**:
- `RateLimitException` thrown when limit exceeded
- Error message: "Too many requests. Please try again later."

---

## Integration Status

### ✅ Completed

- [x] API configuration and constants
- [x] Request/Response models
- [x] API client with interceptors
- [x] Auth service implementation
- [x] Auth repository with business logic
- [x] Sign In flow (2 steps)
- [x] Sign Up flow (3 steps)
- [x] Guest login
- [x] Error handling
- [x] Token management
- [x] Session persistence
- [x] Image to base64 conversion
- [x] Phone number formatting
- [x] Input validation

### 📝 Files Modified/Created

**API Layer**:
- `lib/api/config/api_config.dart`
- `lib/api/config/api_constants.dart`
- `lib/api/exceptions/api_exception.dart`
- `lib/api/models/request/auth_request_models.dart`
- `lib/api/models/response/auth_response_models.dart`
- `lib/api/services/api_client.dart`
- `lib/api/services/auth_service.dart`
- `lib/api/repositories/auth_repository.dart`
- `lib/api/utils/device_utils.dart`
- `lib/api/utils/validation_utils.dart`
- `lib/api/utils/image_utils.dart`
- `lib/api/api_manager.dart`

**View Models**:
- `lib/view_models/sign_in_view_model.dart` - Updated to use API
- `lib/view_models/sign_up_view_model.dart` - Updated to use API
- `lib/view_models/app_view_model.dart` - Updated for token management

**Services**:
- `lib/services/session_service.dart` - Updated for token storage

**Screens**:
- `lib/screens/sign_in_screen.dart` - Integrated with API
- `lib/screens/sign_up_screen.dart` - Integrated with API
- `lib/screens/auth_screen.dart` - Updated function signatures

---

## Testing

### Test Scenarios

1. **Sign In Flow**:
   - Request OTP with phone/email
   - Verify OTP (existing user)
   - Should receive `auth_token` and login complete

2. **Sign Up Flow**:
   - Request OTP with phone/email
   - Verify OTP (new user)
   - Complete profile with name, username, optional image
   - Should receive `auth_token` and account created

3. **Error Handling**:
   - Invalid phone number format
   - Invalid OTP
   - Expired session
   - Network errors

4. **Token Management**:
   - Token stored on login
   - Token restored on app restart
   - Token cleared on logout

---

## Next Steps

1. **Update Base URL**: Change in `api_config.dart` to your actual API URL
2. **Test Endpoints**: Test with your backend API
3. **Error Messages**: Customize error messages for better UX
4. **Token Refresh**: Implement token refresh logic if needed
5. **Additional Endpoints**: Follow the same pattern for other API endpoints

---

## Code Examples

### Complete Sign In Flow

```dart
// Step 1: Request OTP
final sessionId = await apiManager.authRepository.requestOtp('+919201910701');

// Step 2: Verify OTP
final result = await apiManager.authRepository.verifyOtp(sessionId, '123456');

if (!result.isNewUser && result.user != null) {
  // Login successful
  final user = result.user!;
  final token = result.authToken!;
  
  // Save session
  await SessionService.saveSession(user, authToken: token);
  ApiManager().setAuthToken(token);
}
```

### Complete Sign Up Flow

```dart
// Step 1: Request OTP
final sessionId = await apiManager.authRepository.requestOtp('user@example.com');

// Step 2: Verify OTP
final result = await apiManager.authRepository.verifyOtp(sessionId, '123456');

if (result.isNewUser) {
  // Step 3: Complete Profile
  final user = await apiManager.authRepository.completeProfile(
    sessionId: sessionId,
    name: 'John Doe',
    username: 'johndoe',
    profileImagePath: '/path/to/image.jpg',  // Optional
  );
  
  // Get token from API client
  final token = ApiManager().apiClient.authToken;
  
  // Save session
  await SessionService.saveSession(user, authToken: token);
}
```

---

## Support

For API-related issues or questions, refer to:
- `lib/api/README.md` - Architecture documentation
- `API_INTEGRATION.md` - Integration guide
- This file - API endpoint documentation

