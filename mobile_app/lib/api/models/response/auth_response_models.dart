/// Base API Response wrapper
class ApiResponse<T> {
  final bool success;
  final T? data;
  final String? message;
  final DateTime? timestamp;
  final String? path;
  final String? method;

  ApiResponse({
    required this.success,
    this.data,
    this.message,
    this.timestamp,
    this.path,
    this.method,
  });

  factory ApiResponse.fromJson(
    Map<String, dynamic> json,
    T Function(dynamic)? fromJsonT,
  ) {
    return ApiResponse(
      success: json['success'] ?? false,
      data: json['data'] != null && fromJsonT != null
          ? fromJsonT(json['data'])
          : json['data'] as T?,
      message: json['message'],
      timestamp: json['timestamp'] != null
          ? DateTime.parse(json['timestamp'])
          : null,
      path: json['path'],
      method: json['method'],
    );
  }
}

/// Response from /auth/request-otp
class RequestOtpResponse {
  final bool success;
  final String message;
  final String sessionId;

  RequestOtpResponse({
    required this.success,
    required this.message,
    required this.sessionId,
  });

  factory RequestOtpResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return RequestOtpResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      sessionId: data['session_id'] ?? '',
    );
  }
}

/// Response from /auth/verify-otp
class VerifyOtpResponse {
  final bool success;
  final String message;
  final bool isNewUser;
  final String? authToken;
  final String? userId;

  VerifyOtpResponse({
    required this.success,
    required this.message,
    required this.isNewUser,
    this.authToken,
    this.userId,
  });

  factory VerifyOtpResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return VerifyOtpResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      isNewUser: data['is_new_user'] ?? false,
      authToken: data['auth_token'],
      userId: data['user_id'],
    );
  }
}

/// Response from /auth/complete-profile
class CompleteProfileResponse {
  final bool success;
  final String message;
  final String authToken;
  final String userId;
  final String? profileUrl;

  CompleteProfileResponse({
    required this.success,
    required this.message,
    required this.authToken,
    required this.userId,
    this.profileUrl,
  });

  factory CompleteProfileResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return CompleteProfileResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      authToken: data['auth_token'] ?? '',
      userId: data['user_id'] ?? '',
      profileUrl: data['profile_url'],
    );
  }
}

/// User data structure (used when user info is returned)
class UserData {
  final String uid;
  final String name;
  final String username;
  final String? email;
  final String? phone;
  final String? profilePic;
  final bool isAnonymous;

  UserData({
    required this.uid,
    required this.name,
    required this.username,
    this.email,
    this.phone,
    this.profilePic,
    this.isAnonymous = false,
  });

  factory UserData.fromJson(Map<String, dynamic> json) {
    return UserData(
      uid: json['uid'] ?? json['user_id'] ?? '',
      name: json['name'] ?? '',
      username: json['username'] ?? '',
      email: json['email'],
      phone: json['phone'],
      profilePic: json['profilePic'] ?? json['profile_url'],
      isAnonymous: json['isAnonymous'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'uid': uid,
      'name': name,
      'username': username,
      'email': email,
      'phone': phone,
      'profilePic': profilePic,
      'isAnonymous': isAnonymous,
    };
  }
}
