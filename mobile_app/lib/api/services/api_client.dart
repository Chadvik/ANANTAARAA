import 'dart:io';
import 'dart:convert';
import 'package:dio/dio.dart';
import '../config/api_config.dart';
import '../config/api_constants.dart';
import '../exceptions/api_exception.dart';

class ApiClient {
  late Dio _dio;
  String? _authToken;

  ApiClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConfig.apiBaseUrl,
        connectTimeout: ApiConfig.connectTimeout,
        receiveTimeout: ApiConfig.receiveTimeout,
        sendTimeout: ApiConfig.sendTimeout,
        headers: {
          ApiConstants.headerContentType: ApiConstants.contentTypeJson,
          ApiConstants.headerAccept: ApiConstants.contentTypeJson,
          ApiConstants.headerPlatform: ApiConstants.platformMobile,
          ApiConstants.headerDeviceType: _getDeviceType(),
        },
      ),
    );

    // Add interceptors
    _dio.interceptors.add(_AuthInterceptor(this));
    _dio.interceptors.add(_ErrorInterceptor());
    _dio.interceptors.add(_ApiLoggerInterceptor()); // Custom logger
  }

  String _getDeviceType() {
    if (Platform.isAndroid) {
      return ApiConstants.deviceTypeAndroid;
    } else if (Platform.isIOS) {
      return ApiConstants.deviceTypeIOS;
    }
    return ApiConstants.deviceTypeAndroid; // Default
  }

  void setAuthToken(String? token) {
    _authToken = token;
  }

  String? get authToken => _authToken;

  Future<Response> get(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.get(
        path,
        queryParameters: queryParameters,
        options: options,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  Future<Response> post(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.post(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  Future<Response> put(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.put(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  Future<Response> delete(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.delete(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Post with multipart/form-data for file uploads
  Future<Response> postMultipart(
    String path, {
    required FormData formData,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      // Dio automatically sets Content-Type for FormData, but we can override if needed
      final requestOptions = options ?? Options();
      requestOptions.headers ??= {};
      // Remove Content-Type header to let Dio set it automatically with boundary
      requestOptions.headers!.remove(ApiConstants.headerContentType);
      
      return await _dio.post(
        path,
        data: formData,
        queryParameters: queryParameters,
        options: requestOptions,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Put with multipart/form-data for file uploads
  Future<Response> putMultipart(
    String path, {
    required FormData formData,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      // Dio automatically sets Content-Type for FormData, but we can override if needed
      final requestOptions = options ?? Options();
      requestOptions.headers ??= {};
      // Remove Content-Type header to let Dio set it automatically with boundary
      requestOptions.headers!.remove(ApiConstants.headerContentType);
      
      return await _dio.put(
        path,
        data: formData,
        queryParameters: queryParameters,
        options: requestOptions,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Download file (for attachments)
  Future<Response> downloadFile(
    String path, {
    String? savePath,
    ProgressCallback? onReceiveProgress,
    Options? options,
  }) async {
    try {
      return await _dio.get(
        path,
        options: options ??
            Options(
              responseType: ResponseType.bytes,
              followRedirects: false,
              validateStatus: (status) {
                return status! < 500;
              },
            ),
        onReceiveProgress: onReceiveProgress,
      );
    } catch (e) {
      throw _handleError(e);
    }
  }

  ApiException _handleError(dynamic error) {
    if (error is DioException) {
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
          return NetworkException(
            message: 'Connection timeout. Please check your internet connection.',
            originalError: error,
          );

        case DioExceptionType.badResponse:
          final statusCode = error.response?.statusCode;
          final data = error.response?.data;

          // Handle rate limiting
          if (statusCode == 429) {
            return RateLimitException(
              message: data?['message'] ?? 'Too many requests. Please try again later.',
              statusCode: statusCode,
              path: error.requestOptions.path,
              method: error.requestOptions.method,
            );
          }

          // Handle authentication errors
          if (statusCode == 401 || statusCode == 403) {
            return AuthenticationException(
              message: data?['message'] ?? 'Authentication failed.',
              statusCode: statusCode,
              path: error.requestOptions.path,
              method: error.requestOptions.method,
            );
          }

          // Handle validation errors
          if (statusCode == 400 || statusCode == 422) {
            return ValidationException(
              message: data?['message'] ?? 'Invalid request data.',
              statusCode: statusCode,
              path: error.requestOptions.path,
              method: error.requestOptions.method,
            );
          }

          return ApiException(
            message: data?['message'] ?? 'An error occurred.',
            statusCode: statusCode,
            path: error.requestOptions.path,
            method: error.requestOptions.method,
            originalError: error,
          );

        case DioExceptionType.cancel:
          return NetworkException(
            message: 'Request was cancelled.',
            originalError: error,
          );

        case DioExceptionType.unknown:
        default:
          return NetworkException(
            message: 'Network error. Please check your internet connection.',
            originalError: error,
          );
      }
    }

    return NetworkException(
      message: 'An unexpected error occurred.',
      originalError: error,
    );
  }
}

// Interceptor to add auth token to requests
class _AuthInterceptor extends Interceptor {
  final ApiClient _client;

  _AuthInterceptor(this._client);

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    if (_client._authToken != null) {
      options.headers[ApiConstants.headerAuthorization] =
          ApiConstants.bearerToken(_client._authToken!);
    }
    handler.next(options);
  }
}

// Interceptor to handle errors globally
class _ErrorInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Additional error handling can be added here
    handler.next(err);
  }
}

// Custom API Logger Interceptor
class _ApiLoggerInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    print('\n${'=' * 80}');
    print('📤 API REQUEST');
    print('${'=' * 80}');
    print('Method: ${options.method}');
    print('URL: ${options.baseUrl}${options.path}');
    
    // Print headers (excluding sensitive data)
    if (options.headers.isNotEmpty) {
      print('\nHeaders:');
      options.headers.forEach((key, value) {
        if (key.toLowerCase() == 'authorization') {
          final tokenStr = value.toString();
          if (tokenStr.length > 10) {
            print('  $key: Bearer ***${tokenStr.substring(tokenStr.length - 10)}');
          } else {
            print('  $key: Bearer ***');
          }
        } else {
          print('  $key: $value');
        }
      });
    }
    
    // Print query parameters
    if (options.queryParameters.isNotEmpty) {
      print('\nQuery Parameters:');
      options.queryParameters.forEach((key, value) {
        print('  $key: $value');
      });
    }
    
    // Print request body
    if (options.data != null) {
      print('\nRequest Body:');
      try {
        if (options.data is Map || options.data is List) {
          final jsonString = const JsonEncoder.withIndent('  ').convert(options.data);
          print(jsonString);
        } else if (options.data is FormData) {
          print('  FormData with ${(options.data as FormData).fields.length} fields');
          (options.data as FormData).fields.forEach((field) {
            print('    ${field.key}: ${field.value}');
          });
        } else {
          print('  ${options.data}');
        }
      } catch (e) {
        print('  ${options.data}');
      }
    }
    
    print('${'=' * 80}\n');
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    print('\n${'=' * 80}');
    print('📥 API RESPONSE');
    print('${'=' * 80}');
    print('Status Code: ${response.statusCode}');
    print('Status Message: ${response.statusMessage ?? 'N/A'}');
    print('URL: ${response.requestOptions.baseUrl}${response.requestOptions.path}');
    
    // Print response headers
    if (response.headers.map.isNotEmpty) {
      print('\nResponse Headers:');
      response.headers.map.forEach((key, values) {
        print('  $key: ${values.join(', ')}');
      });
    }
    
    // Print response body
    if (response.data != null) {
      print('\nResponse Body:');
      try {
        if (response.data is Map || response.data is List) {
          final jsonString = const JsonEncoder.withIndent('  ').convert(response.data);
          print(jsonString);
        } else if (response.data is String) {
          // Try to parse as JSON for pretty printing
          try {
            final jsonData = jsonDecode(response.data);
            final jsonString = const JsonEncoder.withIndent('  ').convert(jsonData);
            print(jsonString);
          } catch (e) {
            print('  ${response.data}');
          }
        } else {
          print('  ${response.data}');
        }
      } catch (e) {
        print('  ${response.data}');
      }
    }
    
    print('${'=' * 80}\n');
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    print('\n${'=' * 80}');
    print('❌ API ERROR');
    print('${'=' * 80}');
    print('Method: ${err.requestOptions.method}');
    print('URL: ${err.requestOptions.baseUrl}${err.requestOptions.path}');
    print('Error Type: ${err.type}');
    
    if (err.response != null) {
      print('Status Code: ${err.response?.statusCode}');
      print('Status Message: ${err.response?.statusMessage ?? 'N/A'}');
      
      // Print error response body
      if (err.response?.data != null) {
        print('\nError Response Body:');
        try {
          if (err.response!.data is Map || err.response!.data is List) {
            final jsonString = const JsonEncoder.withIndent('  ').convert(err.response!.data);
            print(jsonString);
          } else if (err.response!.data is String) {
            try {
              final jsonData = jsonDecode(err.response!.data);
              final jsonString = const JsonEncoder.withIndent('  ').convert(jsonData);
              print(jsonString);
            } catch (e) {
              print('  ${err.response!.data}');
            }
          } else {
            print('  ${err.response!.data}');
          }
        } catch (e) {
          print('  ${err.response!.data}');
        }
      }
    } else {
      print('Error Message: ${err.message}');
    }
    
    print('${'=' * 80}\n');
    handler.next(err);
  }
}

