import '../exceptions/api_exception.dart';
import '../models/request/community_request_models.dart';
import '../services/community_service.dart';
import '../../../models/community_post_model.dart';

class CommunityRepository {
  final CommunityService _communityService;

  CommunityRepository(this._communityService);

  /// Get all posts with pagination
  Future<List<CommunityPost>> getPosts({
    int page = 1,
    int limit = 20,
    String? userId, // For checking like status
  }) async {
    try {
      final response = await _communityService.getPosts(
        page: page,
        limit: limit,
        userId: userId,
      );

      if (!response.success) {
        throw ApiException(
          message: 'Failed to fetch posts.',
        );
      }

      // Convert API posts to app models
      return response.posts.map((post) => post.toCommunityPost()).toList();
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch posts: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Get a single post by ID
  Future<CommunityPost> getPost(String postId) async {
    try {
      final response = await _communityService.getPost(postId);

      if (!response.success) {
        throw ApiException(
          message: 'Failed to fetch post.',
        );
      }

      return response.post.toCommunityPost();
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Create a new post
  Future<CommunityPost> createPost({
    required String userId,
    String? text,
    List<PostMedia>? media,
  }) async {
    try {
      // Separate media by type
      final photoPaths = <String>[];
      final videoPaths = <String>[];
      final documentPaths = <String>[];
      final pdfPaths = <String>[];

      if (media != null) {
        for (final m in media) {
          if (m.type == 'photo') {
            photoPaths.add(m.path);
          } else if (m.type == 'video') {
            videoPaths.add(m.path);
          } else if (m.type == 'document') {
            // Check if it's a PDF
            if (m.name != null && m.name!.toLowerCase().endsWith('.pdf')) {
              pdfPaths.add(m.path);
            } else {
              documentPaths.add(m.path);
            }
          }
        }
      }

      final request = CreatePostRequest(
        userId: userId,
        text: text,
        photoPaths: photoPaths.isNotEmpty ? photoPaths : null,
        videoPaths: videoPaths.isNotEmpty ? videoPaths : null,
        documentPaths: documentPaths.isNotEmpty ? documentPaths : null,
        pdfPaths: pdfPaths.isNotEmpty ? pdfPaths : null,
      );

      final response = await _communityService.createPost(request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to create post.',
        );
      }

      // Fetch the created post to get full details
      return await getPost(response.postId);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to create post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Update a post
  Future<CommunityPost> updatePost({
    required String postId,
    required String userId,
    String? text,
    List<PostMedia>? additionalMedia,
  }) async {
    try {
      // Separate media by type
      final photoPaths = <String>[];
      final videoPaths = <String>[];
      final documentPaths = <String>[];
      final pdfPaths = <String>[];

      if (additionalMedia != null) {
        for (final m in additionalMedia) {
          if (m.type == 'photo') {
            photoPaths.add(m.path);
          } else if (m.type == 'video') {
            videoPaths.add(m.path);
          } else if (m.type == 'document') {
            // Check if it's a PDF
            if (m.name != null && m.name!.toLowerCase().endsWith('.pdf')) {
              pdfPaths.add(m.path);
            } else {
              documentPaths.add(m.path);
            }
          }
        }
      }

      final request = UpdatePostRequest(
        userId: userId,
        text: text,
        photoPaths: photoPaths.isNotEmpty ? photoPaths : null,
        videoPaths: videoPaths.isNotEmpty ? videoPaths : null,
        documentPaths: documentPaths.isNotEmpty ? documentPaths : null,
        pdfPaths: pdfPaths.isNotEmpty ? pdfPaths : null,
      );

      final response = await _communityService.updatePost(postId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to update post.',
        );
      }

      // If post data is returned, use it; otherwise fetch
      if (response.post != null) {
        return response.post!.toCommunityPost();
      } else {
        return await getPost(postId);
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to update post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Delete a post
  Future<void> deletePost({
    required String postId,
    required String userId,
  }) async {
    try {
      final request = DeletePostRequest(userId: userId);
      final response = await _communityService.deletePost(postId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to delete post.',
        );
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to delete post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Like or unlike a post
  Future<Map<String, dynamic>> likePost({
    required String postId,
    required String userId,
  }) async {
    try {
      final request = LikePostRequest(userId: userId);
      final response = await _communityService.likePost(postId, request);

      if (!response.success) {
        throw ApiException(
          message: 'Failed to like/unlike post.',
        );
      }

      return {
        'newLikeCount': response.newLikeCount,
        'isLiked': response.isLiked,
      };
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to like/unlike post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Reshare a post
  Future<CommunityPost> resharePost({
    required String postId,
    required String userId,
    String? reshareText,
    String? text,
    List<PostMedia>? media,
  }) async {
    try {
      // Separate media by type
      final photoPaths = <String>[];
      final videoPaths = <String>[];
      final documentPaths = <String>[];
      final pdfPaths = <String>[];

      if (media != null) {
        for (final m in media) {
          if (m.type == 'photo') {
            photoPaths.add(m.path);
          } else if (m.type == 'video') {
            videoPaths.add(m.path);
          } else if (m.type == 'document') {
            // Check if it's a PDF
            if (m.name != null && m.name!.toLowerCase().endsWith('.pdf')) {
              pdfPaths.add(m.path);
            } else {
              documentPaths.add(m.path);
            }
          }
        }
      }

      final request = ResharePostRequest(
        userId: userId,
        reshareText: reshareText,
        text: text,
        photoPaths: photoPaths.isNotEmpty ? photoPaths : null,
        videoPaths: videoPaths.isNotEmpty ? videoPaths : null,
        documentPaths: documentPaths.isNotEmpty ? documentPaths : null,
        pdfPaths: pdfPaths.isNotEmpty ? pdfPaths : null,
      );

      final response = await _communityService.resharePost(postId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to reshare post.',
        );
      }

      // Fetch the reshared post to get full details
      return await getPost(response.postId);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to reshare post: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Get comments for a post
  Future<List<PostComment>> getComments({
    required String postId,
    int page = 1,
    int limit = 20,
    String? userId, // For checking like status
  }) async {
    try {
      final response = await _communityService.getComments(
        postId,
        page: page,
        limit: limit,
        userId: userId,
      );

      if (!response.success) {
        throw ApiException(
          message: 'Failed to fetch comments.',
        );
      }

      // Convert API comments to app models
      return response.comments.map((comment) => comment.toPostComment()).toList();
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to fetch comments: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Add a comment to a post
  Future<PostComment> addComment({
    required String postId,
    required String userId,
    String? text,
    List<PostMedia>? media,
  }) async {
    try {
      // Separate media by type
      final photoPaths = <String>[];
      final videoPaths = <String>[];
      final documentPaths = <String>[];
      final pdfPaths = <String>[];

      if (media != null) {
        for (final m in media) {
          if (m.type == 'photo') {
            photoPaths.add(m.path);
          } else if (m.type == 'video') {
            videoPaths.add(m.path);
          } else if (m.type == 'document') {
            // Check if it's a PDF
            if (m.name != null && m.name!.toLowerCase().endsWith('.pdf')) {
              pdfPaths.add(m.path);
            } else {
              documentPaths.add(m.path);
            }
          }
        }
      }

      final request = AddCommentRequest(
        userId: userId,
        text: text,
        photoPaths: photoPaths.isNotEmpty ? photoPaths : null,
        videoPaths: videoPaths.isNotEmpty ? videoPaths : null,
        documentPaths: documentPaths.isNotEmpty ? documentPaths : null,
        pdfPaths: pdfPaths.isNotEmpty ? pdfPaths : null,
      );

      final response = await _communityService.addComment(postId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to add comment.',
        );
      }

      // Fetch the created comment to get full details
      // Since API doesn't return full comment, we'll create a basic one
      // In a real scenario, you might want to fetch comments again or return the comment from response
      final comments = await getComments(postId: postId, userId: userId);
      return comments.firstWhere((c) => c.id == response.commentId);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to add comment: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Get attachment/file by path
  /// Returns the file as bytes
  Future<List<int>> getAttachment(String path) async {
    try {
      final response = await _communityService.getAttachment(path);
      
      if (response.statusCode != 200) {
        throw ApiException(
          message: 'Failed to get attachment.',
        );
      }

      // Return file bytes
      if (response.data is List<int>) {
        return response.data as List<int>;
      } else if (response.data is List) {
        return (response.data as List).cast<int>();
      } else {
        throw ApiException(
          message: 'Invalid attachment data format.',
        );
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to get attachment: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Update a comment
  Future<PostComment> updateComment({
    required String commentId,
    required String userId,
    String? text,
    List<PostMedia>? additionalMedia,
  }) async {
    try {
      // Separate media by type
      final photoPaths = <String>[];
      final videoPaths = <String>[];
      final documentPaths = <String>[];
      final pdfPaths = <String>[];

      if (additionalMedia != null) {
        for (final m in additionalMedia) {
          if (m.type == 'photo') {
            photoPaths.add(m.path);
          } else if (m.type == 'video') {
            videoPaths.add(m.path);
          } else if (m.type == 'document') {
            // Check if it's a PDF
            if (m.name != null && m.name!.toLowerCase().endsWith('.pdf')) {
              pdfPaths.add(m.path);
            } else {
              documentPaths.add(m.path);
            }
          }
        }
      }

      final request = UpdateCommentRequest(
        userId: userId,
        text: text,
        photoPaths: photoPaths.isNotEmpty ? photoPaths : null,
        videoPaths: videoPaths.isNotEmpty ? videoPaths : null,
        documentPaths: documentPaths.isNotEmpty ? documentPaths : null,
        pdfPaths: pdfPaths.isNotEmpty ? pdfPaths : null,
      );

      final response = await _communityService.updateComment(commentId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to update comment.',
        );
      }

      // If comment data is returned, use it; otherwise fetch comments again
      if (response.comment != null) {
        return response.comment!.toPostComment();
      } else {
        // Fetch comments to get updated comment
        // Note: This requires knowing the postId, which we don't have here
        // In a real scenario, you might want to return the comment from the response
        throw ApiException(
          message: 'Comment updated but full data not available.',
        );
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to update comment: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Delete a comment
  Future<void> deleteComment({
    required String commentId,
    required String userId,
  }) async {
    try {
      final request = DeleteCommentRequest(userId: userId);
      final response = await _communityService.deleteComment(commentId, request);

      if (!response.success) {
        throw ApiException(
          message: response.message.isNotEmpty
              ? response.message
              : 'Failed to delete comment.',
        );
      }
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to delete comment: ${e.toString()}',
        originalError: e,
      );
    }
  }

  /// Like or unlike a comment
  Future<Map<String, dynamic>> likeComment({
    required String commentId,
    required String userId,
  }) async {
    try {
      final request = LikeCommentRequest(userId: userId);
      final response = await _communityService.likeComment(commentId, request);

      if (!response.success) {
        throw ApiException(
          message: 'Failed to like/unlike comment.',
        );
      }

      return {
        'newLikeCount': response.newLikeCount,
        'isLiked': response.isLiked,
      };
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException(
        message: 'Failed to like/unlike comment: ${e.toString()}',
        originalError: e,
      );
    }
  }
}

