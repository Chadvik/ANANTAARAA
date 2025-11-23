class ApiConstants {
  // Headers
  static const String headerAuthorization = 'Authorization';
  static const String headerPlatform = 'X-Platform';
  static const String headerDeviceType = 'X-Device-Type';
  static const String headerContentType = 'Content-Type';
  static const String headerAccept = 'Accept';
  
  // Header Values
  static const String platformMobile = 'mobile';
  static const String deviceTypeAndroid = 'android';
  static const String deviceTypeIOS = 'ios';
  static const String contentTypeJson = 'application/json';
  
  // Auth Endpoints
  static const String endpointAuthRequestOtp = '/auth/request-otp';
  static const String endpointAuthVerifyOtp = '/auth/verify-otp';
  static const String endpointAuthCompleteProfile = '/auth/complete-profile';
  static const String endpointAuthGuest = '/auth/guest';
  static const String endpointAuthRefresh = '/auth/refresh';
  static const String endpointAuthLogout = '/auth/logout';
  
  // User Endpoints
  static const String endpointUserProfile = '/user/profile';
  static const String endpointUserUpdateProfile = '/user/profile';
  static const String endpointUserUploadPhoto = '/user/photo';
  
  // Community Posts Endpoints
  static const String endpointPosts = '/posts';
  static String endpointPostById(String id) => '/posts/$id';
  static String endpointPostReshare(String id) => '/posts/$id/reshare';
  static String endpointPostLike(String id) => '/posts/$id/like';
  static String endpointPostComments(String id) => '/posts/$id/comments';
  
  // Community Comments Endpoints
  static String endpointCommentById(String id) => '/comments/$id';
  static String endpointCommentLike(String id) => '/comments/$id/like';
  
  // Attachments Endpoints
  static String endpointAttachment(String path) => '/attachments/$path';
  
  // Bearer Token Prefix
  static String bearerToken(String token) => 'Bearer $token';
}

