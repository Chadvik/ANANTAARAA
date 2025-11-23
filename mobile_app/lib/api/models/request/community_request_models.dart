/// Request model for creating a post
class CreatePostRequest {
  final String userId;
  final String? text;
  final List<String>? photoPaths;
  final List<String>? videoPaths;
  final List<String>? audioPaths;
  final List<String>? documentPaths;
  final List<String>? pdfPaths;

  CreatePostRequest({
    required this.userId,
    this.text,
    this.photoPaths,
    this.videoPaths,
    this.audioPaths,
    this.documentPaths,
    this.pdfPaths,
  });

  /// Validates that at least one field is provided
  bool isValid() {
    return (text != null && text!.trim().isNotEmpty) ||
        (photoPaths != null && photoPaths!.isNotEmpty) ||
        (videoPaths != null && videoPaths!.isNotEmpty) ||
        (audioPaths != null && audioPaths!.isNotEmpty) ||
        (documentPaths != null && documentPaths!.isNotEmpty) ||
        (pdfPaths != null && pdfPaths!.isNotEmpty);
  }
}

/// Request model for updating a post
class UpdatePostRequest {
  final String userId;
  final String? text;
  final List<String>? photoPaths;
  final List<String>? videoPaths;
  final List<String>? audioPaths;
  final List<String>? documentPaths;
  final List<String>? pdfPaths;

  UpdatePostRequest({
    required this.userId,
    this.text,
    this.photoPaths,
    this.videoPaths,
    this.audioPaths,
    this.documentPaths,
    this.pdfPaths,
  });
}

/// Request model for deleting a post
class DeletePostRequest {
  final String userId;

  DeletePostRequest({required this.userId});

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
    };
  }
}

/// Request model for liking/unliking a post
class LikePostRequest {
  final String userId;

  LikePostRequest({required this.userId});

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
    };
  }
}

/// Request model for resharing a post
class ResharePostRequest {
  final String userId;
  final String? reshareText;
  final String? text;
  final List<String>? photoPaths;
  final List<String>? videoPaths;
  final List<String>? audioPaths;
  final List<String>? documentPaths;
  final List<String>? pdfPaths;

  ResharePostRequest({
    required this.userId,
    this.reshareText,
    this.text,
    this.photoPaths,
    this.videoPaths,
    this.audioPaths,
    this.documentPaths,
    this.pdfPaths,
  });

  /// Validates that at least one field is provided
  bool isValid() {
    return (text != null && text!.trim().isNotEmpty) ||
        (reshareText != null && reshareText!.trim().isNotEmpty) ||
        (photoPaths != null && photoPaths!.isNotEmpty) ||
        (videoPaths != null && videoPaths!.isNotEmpty) ||
        (audioPaths != null && audioPaths!.isNotEmpty) ||
        (documentPaths != null && documentPaths!.isNotEmpty) ||
        (pdfPaths != null && pdfPaths!.isNotEmpty);
  }
}

/// Request model for adding a comment
class AddCommentRequest {
  final String userId;
  final String? text;
  final List<String>? photoPaths;
  final List<String>? videoPaths;
  final List<String>? audioPaths;
  final List<String>? documentPaths;
  final List<String>? pdfPaths;

  AddCommentRequest({
    required this.userId,
    this.text,
    this.photoPaths,
    this.videoPaths,
    this.audioPaths,
    this.documentPaths,
    this.pdfPaths,
  });

  /// Validates that at least one field is provided
  bool isValid() {
    return (text != null && text!.trim().isNotEmpty) ||
        (photoPaths != null && photoPaths!.isNotEmpty) ||
        (videoPaths != null && videoPaths!.isNotEmpty) ||
        (audioPaths != null && audioPaths!.isNotEmpty) ||
        (documentPaths != null && documentPaths!.isNotEmpty) ||
        (pdfPaths != null && pdfPaths!.isNotEmpty);
  }
}

/// Request model for updating a comment
class UpdateCommentRequest {
  final String userId;
  final String? text;
  final List<String>? photoPaths;
  final List<String>? videoPaths;
  final List<String>? audioPaths;
  final List<String>? documentPaths;
  final List<String>? pdfPaths;

  UpdateCommentRequest({
    required this.userId,
    this.text,
    this.photoPaths,
    this.videoPaths,
    this.audioPaths,
    this.documentPaths,
    this.pdfPaths,
  });
}

/// Request model for deleting a comment
class DeleteCommentRequest {
  final String userId;

  DeleteCommentRequest({required this.userId});

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
    };
  }
}

/// Request model for liking/unliking a comment
class LikeCommentRequest {
  final String userId;

  LikeCommentRequest({required this.userId});

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
    };
  }
}

