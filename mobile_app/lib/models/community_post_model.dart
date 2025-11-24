class PostMedia {
  final String type; // 'photo', 'video', 'document'
  final String path; // Local file path or URL
  final String? name; // File name for documents
  final int? size; // File size in bytes

  PostMedia({
    required this.type,
    required this.path,
    this.name,
    this.size,
  });

  PostMedia copyWith({
    String? type,
    String? path,
    String? name,
    int? size,
  }) {
    return PostMedia(
      type: type ?? this.type,
      path: path ?? this.path,
      name: name ?? this.name,
      size: size ?? this.size,
    );
  }
}

class PostComment {
  final String id;
  final String userId;
  final String userName;
  final String userRole;
  final String content;
  final DateTime createdAt;
  final int likes;
  final List<String> likedBy; // User IDs who liked this comment

  PostComment({
    required this.id,
    required this.userId,
    required this.userName,
    required this.userRole,
    required this.content,
    required this.createdAt,
    this.likes = 0,
    this.likedBy = const [],
  });

  PostComment copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userRole,
    String? content,
    DateTime? createdAt,
    int? likes,
    List<String>? likedBy,
  }) {
    return PostComment(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userRole: userRole ?? this.userRole,
      content: content ?? this.content,
      createdAt: createdAt ?? this.createdAt,
      likes: likes ?? this.likes,
      likedBy: likedBy ?? this.likedBy,
    );
  }
}

class CommunityPost {
  final String id; // Changed to String for API compatibility
  final String userId; // Author user ID
  final String user; // Author name
  final String role; // Author role
  final String content;
  final List<PostMedia>? media; // Photos, videos, documents
  final int likes; // Like count
  final List<String> likedBy; // Array of user IDs who liked
  final int commentsCount; // Comment count
  final List<PostComment>? comments; // Comments list (optional, loaded separately)
  final bool isLiked; // Whether current user liked this post
  // Reshare fields
  final bool? _isReshare;
  bool get isReshare => _isReshare ?? false;
  final CommunityPost? originalPost; // Original post if this is a reshare
  final String? reshareThought; // Optional thought when resharing
  final DateTime createdAt;

  CommunityPost({
    required this.id,
    required this.userId,
    required this.user,
    required this.role,
    required this.content,
    this.media,
    this.likes = 0,
    this.likedBy = const [],
    this.commentsCount = 0,
    this.comments,
    this.isLiked = false,
    bool? isReshare,
    this.originalPost,
    this.reshareThought,
    DateTime? createdAt,
  }) : _isReshare = isReshare ?? false,
       createdAt = createdAt ?? DateTime.now();

  CommunityPost copyWith({
    String? id,
    String? userId,
    String? user,
    String? role,
    String? content,
    List<PostMedia>? media,
    int? likes,
    List<String>? likedBy,
    int? commentsCount,
    List<PostComment>? comments,
    bool? isLiked,
    bool? isReshare,
    CommunityPost? originalPost,
    String? reshareThought,
    DateTime? createdAt,
  }) {
    return CommunityPost(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      user: user ?? this.user,
      role: role ?? this.role,
      content: content ?? this.content,
      media: media ?? this.media,
      likes: likes ?? this.likes,
      likedBy: likedBy ?? this.likedBy,
      commentsCount: commentsCount ?? this.commentsCount,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      isReshare: isReshare ?? this._isReshare,
      originalPost: originalPost ?? this.originalPost,
      reshareThought: reshareThought ?? this.reshareThought,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  static List<CommunityPost> getInitialPosts() {
    return [
      CommunityPost(
        id: '1',
        userId: 'user1',
        user: "AstroRahul",
        role: "Explorer",
        content: "The shadow movement at Samrat Yantra is surreal! 🌞",
        likes: 45,
        likedBy: ['user2', 'user3', 'user4'],
        commentsCount: 12,
        isLiked: false,
        isReshare: false,
      ),
      CommunityPost(
        id: '2',
        userId: 'user2',
        user: "Dr_Verma",
        role: "Scientist",
        content: "Nadi Valaya simulation matches the ancient texts perfectly.",
        likes: 128,
        likedBy: ['user1', 'user3', 'user4', 'user5'],
        commentsCount: 34,
        isLiked: true,
        isReshare: false,
      ),
    ];
  }
}

