class CommunityPost {
  final int id;
  final String user;
  final String role;
  final String content;
  final int likes;
  final int comments;
  final bool liked;

  CommunityPost({
    required this.id,
    required this.user,
    required this.role,
    required this.content,
    required this.likes,
    required this.comments,
    required this.liked,
  });

  CommunityPost copyWith({
    int? id,
    String? user,
    String? role,
    String? content,
    int? likes,
    int? comments,
    bool? liked,
  }) {
    return CommunityPost(
      id: id ?? this.id,
      user: user ?? this.user,
      role: role ?? this.role,
      content: content ?? this.content,
      likes: likes ?? this.likes,
      comments: comments ?? this.comments,
      liked: liked ?? this.liked,
    );
  }

  static List<CommunityPost> getInitialPosts() {
    return [
      CommunityPost(
        id: 1,
        user: "AstroRahul",
        role: "Explorer",
        content: "The shadow movement at Samrat Yantra is surreal! 🌞",
        likes: 45,
        comments: 12,
        liked: false,
      ),
      CommunityPost(
        id: 2,
        user: "Dr_Verma",
        role: "Scientist",
        content: "Nadi Valaya simulation matches the ancient texts perfectly.",
        likes: 128,
        comments: 34,
        liked: true,
      ),
    ];
  }
}

