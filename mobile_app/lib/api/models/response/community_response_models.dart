import '../../../../models/community_post_model.dart';
import '../../config/api_config.dart';

/// Base API Response wrapper (re-exported for convenience)
class ApiResponse<T> {
  final bool success;
  final T? data;
  final String? message;

  ApiResponse({
    required this.success,
    this.data,
    this.message,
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
    );
  }
}

/// Author information from API
class PostAuthor {
  final String id;
  final String name;
  final String username;
  final String? profileImage;

  PostAuthor({
    required this.id,
    required this.name,
    required this.username,
    this.profileImage,
  });

  factory PostAuthor.fromJson(Map<String, dynamic> json) {
    return PostAuthor(
      id: json['id'] ?? json['_id'] ?? '',
      name: json['name'] ?? '',
      username: json['username'] ?? '',
      profileImage: json['profileImage'] ?? json['profileImage'],
    );
  }
}

/// Media information from API
class PostMediaApi {
  final String type;
  final String url;
  final String? name;
  final int? size;

  PostMediaApi({
    required this.type,
    required this.url,
    this.name,
    this.size,
  });

  factory PostMediaApi.fromJson(Map<String, dynamic> json) {
    return PostMediaApi(
      type: json['type'] ?? 'photo',
      url: json['url'] ?? json['path'] ?? '',
      name: json['name'],
      size: json['size'],
    );
  }

  /// Convert to app's PostMedia model
  PostMedia toPostMedia() {
    // If URL is a relative path, convert it to full URL
    String fullUrl = url;
    if (url.isNotEmpty && !url.startsWith('http://') && !url.startsWith('https://')) {
      // It's a relative path, construct full URL
      final baseUrl = ApiConfig.baseUrl;
      if (url.startsWith('/')) {
        fullUrl = '$baseUrl$url';
      } else {
        fullUrl = '$baseUrl/$url';
      }
    }
    
    return PostMedia(
      type: type,
      path: fullUrl,
      name: name,
      size: size,
    );
  }

  /// Extract filename from URL path for attachment endpoint
  /// Example: "/uploads/community/photo-1234567890-123456789.jpg" -> "photo-1234567890-123456789.jpg"
  static String extractFilename(String url) {
    if (url.isEmpty) return '';
    
    // Remove query parameters if any
    final uri = Uri.tryParse(url);
    final path = uri != null ? uri.path : url;
    
    // Extract filename from path
    final parts = path.split('/');
    return parts.isNotEmpty ? parts.last : url;
  }
}

/// Post data from API
class PostData {
  final String id;
  final String postId;
  final PostAuthor author;
  final String? text;
  final List<PostMediaApi>? media;
  final List<String> likes;
  final int likesCount;
  final int commentsCount;
  final int resharesCount;
  final bool isLiked;
  final String? createdAt;
  final PostData? originalPost; // For reshares
  final String? reshareThought; // For reshares

  PostData({
    required this.id,
    required this.postId,
    required this.author,
    this.text,
    this.media,
    this.likes = const [],
    this.likesCount = 0,
    this.commentsCount = 0,
    this.resharesCount = 0,
    this.isLiked = false,
    this.createdAt,
    this.originalPost,
    this.reshareThought,
  });

  factory PostData.fromJson(Map<String, dynamic> json) {
    // Handle files array (API returns 'files' instead of 'media')
    List<PostMediaApi>? mediaList;
    if (json['media'] != null) {
      mediaList = (json['media'] as List)
          .map((m) => PostMediaApi.fromJson(m as Map<String, dynamic>))
          .toList();
    } else if (json['files'] != null && (json['files'] as List).isNotEmpty) {
      // Convert files array to media list
      mediaList = (json['files'] as List)
          .map((f) {
            // Files can be strings (URLs) or objects
            if (f is String) {
              // Determine type from file extension or URL
              String type = 'photo';
              if (f.toLowerCase().contains('.mp4') || 
                  f.toLowerCase().contains('.mov') || 
                  f.toLowerCase().contains('.avi')) {
                type = 'video';
              } else if (f.toLowerCase().endsWith('.pdf')) {
                type = 'document';
              }
              return PostMediaApi(
                type: type,
                url: f,
                name: f.split('/').last,
              );
            } else if (f is Map<String, dynamic>) {
              return PostMediaApi.fromJson(f);
            }
            return null;
          })
          .whereType<PostMediaApi>()
          .toList();
    }

    return PostData(
      id: json['id'] ?? json['_id'] ?? json['post_id'] ?? '',
      postId: json['post_id'] ?? json['id'] ?? json['_id'] ?? '',
      author: PostAuthor.fromJson(json['author'] ?? {}),
      text: json['text'],
      media: mediaList?.isNotEmpty == true ? mediaList : null,
      likes: json['likes'] != null
          ? List<String>.from(json['likes'])
          : [],
      likesCount: json['likesCount'] ?? json['likes_count'] ?? 0,
      commentsCount: json['commentsCount'] ?? json['comments_count'] ?? 0,
      resharesCount: json['resharesCount'] ?? json['reshares_count'] ?? 0,
      isLiked: json['isLiked'] ?? json['is_liked'] ?? false,
      createdAt: json['createdAt'] ?? json['created_at'],
      originalPost: json['originalPost'] != null
          ? PostData.fromJson(json['originalPost'] as Map<String, dynamic>)
          : null,
      reshareThought: json['reshareThought'] ?? 
                      json['reshare_thought'] ?? 
                      json['reshareText'] ?? 
                      json['reshare_text'],
    );
  }

  /// Convert to app's CommunityPost model
  CommunityPost toCommunityPost() {
    return CommunityPost(
      id: id,
      userId: author.id,
      user: author.name,
      role: 'User', // API doesn't provide role, default to 'User'
      content: text ?? '',
      media: media?.map((m) => m.toPostMedia()).toList(),
      likes: likesCount,
      likedBy: likes,
      commentsCount: commentsCount,
      isLiked: isLiked,
      isReshare: originalPost != null,
      originalPost: originalPost?.toCommunityPost(),
      reshareThought: reshareThought,
      createdAt: createdAt != null
          ? DateTime.tryParse(createdAt!) ?? DateTime.now()
          : DateTime.now(),
    );
  }
}

/// Response from GET /posts
class GetPostsResponse {
  final bool success;
  final List<PostData> posts;
  final int total;
  final int page;
  final int totalPages;

  GetPostsResponse({
    required this.success,
    required this.posts,
    required this.total,
    required this.page,
    required this.totalPages,
  });

  factory GetPostsResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return GetPostsResponse(
      success: json['success'] ?? false,
      posts: data['posts'] != null
          ? (data['posts'] as List)
              .map((p) => PostData.fromJson(p as Map<String, dynamic>))
              .toList()
          : [],
      total: data['total'] ?? 0,
      page: data['page'] ?? 1,
      totalPages: data['totalPages'] ?? data['total_pages'] ?? 1,
    );
  }
}

/// Response from GET /posts/{id}
class GetPostResponse {
  final bool success;
  final PostData post;

  GetPostResponse({
    required this.success,
    required this.post,
  });

  factory GetPostResponse.fromJson(Map<String, dynamic> json, {String? postId}) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    final postJson = data['post'] as Map<String, dynamic>? ?? {};
    
    // If post doesn't have an id and we have postId parameter, use it
    if (postId != null && 
        postJson['id'] == null && 
        postJson['_id'] == null && 
        postJson['post_id'] == null) {
      postJson['id'] = postId;
      postJson['post_id'] = postId;
    }
    
    return GetPostResponse(
      success: json['success'] ?? false,
      post: PostData.fromJson(postJson),
    );
  }
}

/// Response from POST /posts
class CreatePostResponse {
  final bool success;
  final String message;
  final String userId;
  final String postId;
  final String authorId;
  final int likesCount;
  final int commentsCount;
  final int resharesCount;

  CreatePostResponse({
    required this.success,
    required this.message,
    required this.userId,
    required this.postId,
    required this.authorId,
    this.likesCount = 0,
    this.commentsCount = 0,
    this.resharesCount = 0,
  });

  factory CreatePostResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return CreatePostResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      userId: data['user_id'] ?? '',
      postId: data['post_id'] ?? '',
      authorId: data['author_id'] ?? data['user_id'] ?? '',
      likesCount: data['likes_count'] ?? 0,
      commentsCount: data['comments_count'] ?? 0,
      resharesCount: data['reshares_count'] ?? 0,
    );
  }
}

/// Response from PUT /posts/{id}
class UpdatePostResponse {
  final bool success;
  final String message;
  final PostData? post;

  UpdatePostResponse({
    required this.success,
    required this.message,
    this.post,
  });

  factory UpdatePostResponse.fromJson(Map<String, dynamic> json) {
    return UpdatePostResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      post: json['data'] != null && json['data']['post'] != null
          ? PostData.fromJson(json['data']['post'] as Map<String, dynamic>)
          : null,
    );
  }
}

/// Response from DELETE /posts/{id}
class DeletePostResponse {
  final bool success;
  final String message;

  DeletePostResponse({
    required this.success,
    required this.message,
  });

  factory DeletePostResponse.fromJson(Map<String, dynamic> json) {
    return DeletePostResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
    );
  }
}

/// Response from POST /posts/{id}/like
class LikePostResponse {
  final bool success;
  final String userId;
  final int newLikeCount;
  final bool isLiked;

  LikePostResponse({
    required this.success,
    required this.userId,
    required this.newLikeCount,
    required this.isLiked,
  });

  factory LikePostResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return LikePostResponse(
      success: json['success'] ?? false,
      userId: data['user_id'] ?? '',
      newLikeCount: data['new_like_count'] ?? 0,
      isLiked: data['is_liked'] ?? false,
    );
  }
}

/// Response from POST /posts/{id}/reshare
class ResharePostResponse {
  final bool success;
  final String message;
  final String postId;
  final String originalPostId;
  final int likesCount;
  final int commentsCount;
  final int resharesCount;

  ResharePostResponse({
    required this.success,
    required this.message,
    required this.postId,
    required this.originalPostId,
    this.likesCount = 0,
    this.commentsCount = 0,
    this.resharesCount = 0,
  });

  factory ResharePostResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return ResharePostResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      postId: data['post_id'] ?? '',
      originalPostId: data['original_post_id'] ?? '',
      likesCount: data['likes_count'] ?? 0,
      commentsCount: data['comments_count'] ?? 0,
      resharesCount: data['reshares_count'] ?? 0,
    );
  }
}

/// Comment data from API
class CommentData {
  final String id;
  final String post;
  final PostAuthor author;
  final String? text;
  final List<String> likes;
  final int likesCount;
  final bool isLiked;
  final String? createdAt;

  CommentData({
    required this.id,
    required this.post,
    required this.author,
    this.text,
    this.likes = const [],
    this.likesCount = 0,
    this.isLiked = false,
    this.createdAt,
  });

  factory CommentData.fromJson(Map<String, dynamic> json) {
    return CommentData(
      id: json['id'] ?? json['_id'] ?? '',
      post: json['post'] ?? '',
      author: PostAuthor.fromJson(json['author'] ?? {}),
      text: json['text'],
      likes: json['likes'] != null
          ? List<String>.from(json['likes'])
          : [],
      likesCount: json['likesCount'] ?? json['likes_count'] ?? 0,
      isLiked: json['isLiked'] ?? json['is_liked'] ?? false,
      createdAt: json['createdAt'] ?? json['created_at'],
    );
  }

  /// Convert to app's PostComment model
  PostComment toPostComment() {
    return PostComment(
      id: id,
      userId: author.id,
      userName: author.name,
      userRole: 'User', // API doesn't provide role, default to 'User'
      content: text ?? '',
      createdAt: createdAt != null
          ? DateTime.tryParse(createdAt!) ?? DateTime.now()
          : DateTime.now(),
      likes: likesCount,
      likedBy: likes,
    );
  }
}

/// Response from GET /posts/{id}/comments
class GetCommentsResponse {
  final bool success;
  final List<CommentData> comments;
  final int total;
  final int page;
  final int totalPages;

  GetCommentsResponse({
    required this.success,
    required this.comments,
    required this.total,
    required this.page,
    required this.totalPages,
  });

  factory GetCommentsResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return GetCommentsResponse(
      success: json['success'] ?? false,
      comments: data['comments'] != null
          ? (data['comments'] as List)
              .map((c) => CommentData.fromJson(c as Map<String, dynamic>))
              .toList()
          : [],
      total: data['total'] ?? 0,
      page: data['page'] ?? 1,
      totalPages: data['totalPages'] ?? data['total_pages'] ?? 1,
    );
  }
}

/// Response from POST /posts/{id}/comments
class AddCommentResponse {
  final bool success;
  final String message;
  final String commentId;
  final int likesCount;

  AddCommentResponse({
    required this.success,
    required this.message,
    required this.commentId,
    this.likesCount = 0,
  });

  factory AddCommentResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return AddCommentResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      commentId: data['comment_id'] ?? '',
      likesCount: data['likes_count'] ?? 0,
    );
  }
}

/// Response from PUT /comments/{id}
class UpdateCommentResponse {
  final bool success;
  final String message;
  final CommentData? comment;

  UpdateCommentResponse({
    required this.success,
    required this.message,
    this.comment,
  });

  factory UpdateCommentResponse.fromJson(Map<String, dynamic> json) {
    return UpdateCommentResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      comment: json['data'] != null && json['data']['comment'] != null
          ? CommentData.fromJson(json['data']['comment'] as Map<String, dynamic>)
          : null,
    );
  }
}

/// Response from DELETE /comments/{id}
class DeleteCommentResponse {
  final bool success;
  final String message;

  DeleteCommentResponse({
    required this.success,
    required this.message,
  });

  factory DeleteCommentResponse.fromJson(Map<String, dynamic> json) {
    return DeleteCommentResponse(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
    );
  }
}

/// Response from POST /comments/{id}/like
class LikeCommentResponse {
  final bool success;
  final String userId;
  final int newLikeCount;
  final bool isLiked;

  LikeCommentResponse({
    required this.success,
    required this.userId,
    required this.newLikeCount,
    required this.isLiked,
  });

  factory LikeCommentResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return LikeCommentResponse(
      success: json['success'] ?? false,
      userId: data['user_id'] ?? '',
      newLikeCount: data['new_like_count'] ?? 0,
      isLiked: data['is_liked'] ?? false,
    );
  }
}

