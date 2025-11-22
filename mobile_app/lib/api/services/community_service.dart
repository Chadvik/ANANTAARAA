import 'dart:io';
import 'package:dio/dio.dart';
import '../config/api_constants.dart';
import '../exceptions/api_exception.dart';
import '../models/request/community_request_models.dart';
import '../models/response/community_response_models.dart';
import '../services/api_client.dart';

class CommunityService {
  final ApiClient _apiClient;

  CommunityService(this._apiClient);

  /// Get all posts with pagination
  Future<GetPostsResponse> getPosts({
    int page = 1,
    int limit = 20,
    String? userId, // For checking like status
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      
      if (userId != null) {
        queryParams['user_id'] = userId;
      }

      final response = await _apiClient.get(
        ApiConstants.endpointPosts,
        queryParameters: queryParams,
      );

      return GetPostsResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch posts: ${e.toString()}',
        path: ApiConstants.endpointPosts,
        method: 'GET',
        originalError: e,
      );
    }
  }

  /// Get a single post by ID
  Future<GetPostResponse> getPost(String postId) async {
    try {
      final response = await _apiClient.get(
        ApiConstants.endpointPostById(postId),
      );

      return GetPostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch post: ${e.toString()}',
        path: ApiConstants.endpointPostById(postId),
        method: 'GET',
        originalError: e,
      );
    }
  }

  /// Create a new post
  Future<CreatePostResponse> createPost(CreatePostRequest request) async {
    try {
      if (!request.isValid()) {
        throw ValidationException(
          message: 'Either text or at least one file is required.',
        );
      }

      // Build FormData for multipart/form-data
      final formData = FormData();

      // Add user_id
      formData.fields.add(MapEntry('user_id', request.userId));

      // Add text if provided
      if (request.text != null && request.text!.isNotEmpty) {
        formData.fields.add(MapEntry('text', request.text!));
      }

      // Add photos
      if (request.photoPaths != null && request.photoPaths!.isNotEmpty) {
        for (final path in request.photoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'photo',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add videos
      if (request.videoPaths != null && request.videoPaths!.isNotEmpty) {
        for (final path in request.videoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'video',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add audio files
      if (request.audioPaths != null && request.audioPaths!.isNotEmpty) {
        for (final path in request.audioPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'audio',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add documents
      if (request.documentPaths != null && request.documentPaths!.isNotEmpty) {
        for (final path in request.documentPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'document',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add PDFs
      if (request.pdfPaths != null && request.pdfPaths!.isNotEmpty) {
        for (final path in request.pdfPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'pdf',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      final response = await _apiClient.postMultipart(
        ApiConstants.endpointPosts,
        formData: formData,
      );

      return CreatePostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to create post: ${e.toString()}',
        path: ApiConstants.endpointPosts,
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Update a post
  Future<UpdatePostResponse> updatePost(
    String postId,
    UpdatePostRequest request,
  ) async {
    try {
      // Build FormData for multipart/form-data
      final formData = FormData();

      // Add user_id
      formData.fields.add(MapEntry('user_id', request.userId));

      // Add text if provided
      if (request.text != null && request.text!.isNotEmpty) {
        formData.fields.add(MapEntry('text', request.text!));
      }

      // Add photos
      if (request.photoPaths != null && request.photoPaths!.isNotEmpty) {
        for (final path in request.photoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'photo',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add videos
      if (request.videoPaths != null && request.videoPaths!.isNotEmpty) {
        for (final path in request.videoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'video',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add audio files
      if (request.audioPaths != null && request.audioPaths!.isNotEmpty) {
        for (final path in request.audioPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'audio',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add documents
      if (request.documentPaths != null && request.documentPaths!.isNotEmpty) {
        for (final path in request.documentPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'document',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add PDFs
      if (request.pdfPaths != null && request.pdfPaths!.isNotEmpty) {
        for (final path in request.pdfPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'pdf',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      final response = await _apiClient.putMultipart(
        ApiConstants.endpointPostById(postId),
        formData: formData,
      );

      return UpdatePostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to update post: ${e.toString()}',
        path: ApiConstants.endpointPostById(postId),
        method: 'PUT',
        originalError: e,
      );
    }
  }

  /// Delete a post
  Future<DeletePostResponse> deletePost(
    String postId,
    DeletePostRequest request,
  ) async {
    try {
      final response = await _apiClient.delete(
        ApiConstants.endpointPostById(postId),
        data: request.toJson(),
      );

      return DeletePostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to delete post: ${e.toString()}',
        path: ApiConstants.endpointPostById(postId),
        method: 'DELETE',
        originalError: e,
      );
    }
  }

  /// Like or unlike a post
  Future<LikePostResponse> likePost(
    String postId,
    LikePostRequest request,
  ) async {
    try {
      final response = await _apiClient.post(
        ApiConstants.endpointPostLike(postId),
        data: request.toJson(),
      );

      return LikePostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to like/unlike post: ${e.toString()}',
        path: ApiConstants.endpointPostLike(postId),
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Reshare a post
  Future<ResharePostResponse> resharePost(
    String postId,
    ResharePostRequest request,
  ) async {
    try {
      if (!request.isValid()) {
        throw ValidationException(
          message: 'Either text, reshareText, or at least one file is required.',
        );
      }

      // Build FormData for multipart/form-data
      final formData = FormData();

      // Add user_id
      formData.fields.add(MapEntry('user_id', request.userId));

      // Add reshareText if provided
      if (request.reshareText != null && request.reshareText!.isNotEmpty) {
        formData.fields.add(MapEntry('reshareText', request.reshareText!));
      }

      // Add text if provided
      if (request.text != null && request.text!.isNotEmpty) {
        formData.fields.add(MapEntry('text', request.text!));
      }

      // Add photos
      if (request.photoPaths != null && request.photoPaths!.isNotEmpty) {
        for (final path in request.photoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'photo',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add videos
      if (request.videoPaths != null && request.videoPaths!.isNotEmpty) {
        for (final path in request.videoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'video',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add audio files
      if (request.audioPaths != null && request.audioPaths!.isNotEmpty) {
        for (final path in request.audioPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'audio',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add documents
      if (request.documentPaths != null && request.documentPaths!.isNotEmpty) {
        for (final path in request.documentPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'document',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add PDFs
      if (request.pdfPaths != null && request.pdfPaths!.isNotEmpty) {
        for (final path in request.pdfPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'pdf',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      final response = await _apiClient.postMultipart(
        ApiConstants.endpointPostReshare(postId),
        formData: formData,
      );

      return ResharePostResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to reshare post: ${e.toString()}',
        path: ApiConstants.endpointPostReshare(postId),
        method: 'POST',
        originalError: e,
      );
    }
  }

  /// Get comments for a post
  Future<GetCommentsResponse> getComments(
    String postId, {
    int page = 1,
    int limit = 20,
    String? userId, // For checking like status
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      
      if (userId != null) {
        queryParams['user_id'] = userId;
      }

      final response = await _apiClient.get(
        ApiConstants.endpointPostComments(postId),
        queryParameters: queryParams,
      );

      return GetCommentsResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch comments: ${e.toString()}',
        path: ApiConstants.endpointPostComments(postId),
        method: 'GET',
        originalError: e,
      );
    }
  }

  /// Add a comment to a post
  Future<AddCommentResponse> addComment(
    String postId,
    AddCommentRequest request,
  ) async {
    try {
      if (!request.isValid()) {
        throw ValidationException(
          message: 'Either text or at least one file is required.',
        );
      }

      // Build FormData for multipart/form-data
      final formData = FormData();

      // Add user_id
      formData.fields.add(MapEntry('user_id', request.userId));

      // Add text if provided
      if (request.text != null && request.text!.isNotEmpty) {
        formData.fields.add(MapEntry('text', request.text!));
      }

      // Add photos
      if (request.photoPaths != null && request.photoPaths!.isNotEmpty) {
        for (final path in request.photoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'photo',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add videos
      if (request.videoPaths != null && request.videoPaths!.isNotEmpty) {
        for (final path in request.videoPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'video',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add audio files
      if (request.audioPaths != null && request.audioPaths!.isNotEmpty) {
        for (final path in request.audioPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'audio',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add documents
      if (request.documentPaths != null && request.documentPaths!.isNotEmpty) {
        for (final path in request.documentPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'document',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      // Add PDFs
      if (request.pdfPaths != null && request.pdfPaths!.isNotEmpty) {
        for (final path in request.pdfPaths!) {
          final file = File(path);
          if (await file.exists()) {
            formData.files.add(MapEntry(
              'pdf',
              await MultipartFile.fromFile(
                path,
                filename: path.split('/').last,
              ),
            ));
          }
        }
      }

      final response = await _apiClient.postMultipart(
        ApiConstants.endpointPostComments(postId),
        formData: formData,
      );

      return AddCommentResponse.fromJson(response.data);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to add comment: ${e.toString()}',
        path: ApiConstants.endpointPostComments(postId),
        method: 'POST',
        originalError: e,
      );
    }
  }
}

