import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../models/yantra_model.dart';
import '../models/community_post_model.dart';
import '../models/user_model.dart';
import '../services/session_service.dart';
import '../services/fcm_service.dart';
import '../api/api_manager.dart';

class AppViewModel extends ChangeNotifier {
  UserModel? _user;
  bool _isAuthReady = false;
  AppScreen _currentScreen = AppScreen.auth;
  AppMode _mode = AppMode.heritage;
  bool _isLoading = false;
  YantraModel? _selectedYantra;
  List<CommunityPost> _posts = [];
  bool _menuOpen = false;

  AppViewModel() {
    // Initialize posts - they already have isReshare set via default parameter
    _posts = CommunityPost.getInitialPosts();
    // Load posts from API
    _loadPosts();
  }

  /// Load posts from API
  Future<void> _loadPosts({int page = 1, bool append = false}) async {
    try {
      _isLoading = true;
      notifyListeners();

      final userId = _user?.uid;
      final posts = await ApiManager().communityRepository.getPosts(
        page: page,
        limit: 20,
        userId: userId,
      );

      if (append) {
        _posts = [..._posts, ...posts];
      } else {
        _posts = posts;
      }
    } catch (e) {
      // On error, keep existing posts (fallback to initial posts if empty)
      if (_posts.isEmpty) {
        _posts = CommunityPost.getInitialPosts();
      }
      print('Error loading posts: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Refresh posts
  Future<void> refreshPosts() async {
    await _loadPosts(page: 1, append: false);
  }

  UserModel? get user => _user;
  bool get isAuthReady => _isAuthReady;
  AppScreen get currentScreen => _currentScreen;
  AppMode get mode => _mode;
  bool get isLoading => _isLoading;
  YantraModel? get selectedYantra => _selectedYantra;
  List<CommunityPost> get posts => _posts;
  bool get isHeritage => _mode == AppMode.heritage;
  bool get menuOpen => _menuOpen;

  void navigateToScreen(AppScreen screen) {
    _currentScreen = screen;
    notifyListeners();
  }

  void setMode(AppMode newMode) {
    _isLoading = true;
    notifyListeners();

    Future.delayed(const Duration(milliseconds: 800), () {
      _mode = newMode;
      _currentScreen = AppScreen.home;
      _selectedYantra = null;
      _isLoading = false;
      notifyListeners();
    });
  }

  void toggleMode() {
    setMode(_mode == AppMode.heritage ? AppMode.scientist : AppMode.heritage);
  }

  void startApp(AppMode mode) {
    _isLoading = true;
    notifyListeners();

    Future.delayed(const Duration(milliseconds: 600), () {
      _mode = mode;
      _currentScreen = AppScreen.home;
      _isLoading = false;
      notifyListeners();
    });
  }

  void navigateToOnboarding() {
    _currentScreen = AppScreen.onboarding;
    notifyListeners();
  }

  void selectYantra(YantraModel? yantra) {
    _selectedYantra = yantra;
    notifyListeners();
  }

  Future<void> toggleLike(String postId, String userId) async {
    try {
      // Call API to toggle like
      final result = await ApiManager().communityRepository.likePost(
        postId: postId,
        userId: userId,
      );

      // Update local state with API response
      _posts = _posts.map((post) {
        if (post.id == postId) {
          final newLikedBy = result['isLiked'] as bool
              ? [...post.likedBy, userId]
              : post.likedBy.where((id) => id != userId).toList();
          
          return post.copyWith(
            isLiked: result['isLiked'] as bool,
            likes: result['newLikeCount'] as int,
            likedBy: newLikedBy,
          );
        }
        return post;
      }).toList();
      notifyListeners();
    } catch (e) {
      // On error, revert to optimistic update
      _posts = _posts.map((post) {
        if (post.id == postId) {
          final isLiked = post.likedBy.contains(userId);
          final newLikedBy = isLiked
              ? post.likedBy.where((id) => id != userId).toList()
              : [...post.likedBy, userId];
          
          return post.copyWith(
            isLiked: !isLiked,
            likes: isLiked ? post.likes - 1 : post.likes + 1,
            likedBy: newLikedBy,
          );
        }
        return post;
      }).toList();
      notifyListeners();
      throw Exception('Failed to like/unlike post: ${e.toString()}');
    }
  }

  void incrementCommentCount(String postId) {
    _posts = _posts.map((post) {
      if (post.id == postId) {
        return post.copyWith(
          commentsCount: post.commentsCount + 1,
        );
      }
      return post;
    }).toList();
    notifyListeners();
  }

  /// Get comments for a post
  Future<List<PostComment>> getComments({
    required String postId,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final userId = _user?.uid;
      return await ApiManager().communityRepository.getComments(
        postId: postId,
        page: page,
        limit: limit,
        userId: userId,
      );
    } catch (e) {
      throw Exception('Failed to fetch comments: ${e.toString()}');
    }
  }

  /// Add a comment to a post
  Future<PostComment> addComment({
    required String postId,
    required String text,
    List<PostMedia>? media,
  }) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to add comments');
    }

    try {
      final comment = await ApiManager().communityRepository.addComment(
        postId: postId,
        userId: _user!.uid,
        text: text,
        media: media,
      );

      // Increment comment count
      incrementCommentCount(postId);

      return comment;
    } catch (e) {
      throw Exception('Failed to add comment: ${e.toString()}');
    }
  }

  /// Update a comment
  Future<PostComment> updateComment({
    required String commentId,
    required String text,
    List<PostMedia>? media,
  }) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to update comments');
    }

    try {
      return await ApiManager().communityRepository.updateComment(
        commentId: commentId,
        userId: _user!.uid,
        text: text,
        additionalMedia: media,
      );
    } catch (e) {
      throw Exception('Failed to update comment: ${e.toString()}');
    }
  }

  /// Delete a comment
  Future<void> deleteComment({
    required String commentId,
    required String postId,
  }) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to delete comments');
    }

    try {
      await ApiManager().communityRepository.deleteComment(
        commentId: commentId,
        userId: _user!.uid,
      );

      // Decrement comment count
      _posts = _posts.map((post) {
        if (post.id == postId) {
          return post.copyWith(
            commentsCount: post.commentsCount > 0 ? post.commentsCount - 1 : 0,
          );
        }
        return post;
      }).toList();
      notifyListeners();
    } catch (e) {
      throw Exception('Failed to delete comment: ${e.toString()}');
    }
  }

  /// Like or unlike a comment
  Future<void> toggleCommentLike({
    required String commentId,
    required String userId,
  }) async {
    try {
      final result = await ApiManager().communityRepository.likeComment(
        commentId: commentId,
        userId: userId,
      );

      // Note: Comment likes are managed in the comments list, not in posts
      // This method is available for use in comment widgets
      // The result contains newLikeCount and isLiked
      return;
    } catch (e) {
      throw Exception('Failed to like/unlike comment: ${e.toString()}');
    }
  }

  /// Get attachment/file by path
  Future<List<int>> getAttachment(String path) async {
    try {
      return await ApiManager().communityRepository.getAttachment(path);
    } catch (e) {
      throw Exception('Failed to get attachment: ${e.toString()}');
    }
  }

  Future<void> resharePost(String postId, String userId, String? thought) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to reshare posts');
    }

    try {
      _isLoading = true;
      notifyListeners();

      // Call API to reshare post
      final resharePost = await ApiManager().communityRepository.resharePost(
        postId: postId,
        userId: userId,
        reshareText: thought,
        text: null,
        media: null,
      );

      // Add to beginning of posts list
      _posts = [resharePost, ..._posts];
    } catch (e) {
      throw Exception('Failed to reshare post: ${e.toString()}');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> createPost(String content, List<PostMedia> media) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to create posts');
    }

    try {
      _isLoading = true;
      notifyListeners();

      // Create post via API
      final newPost = await ApiManager().communityRepository.createPost(
        userId: _user!.uid,
        text: content.isNotEmpty ? content : null,
        media: media.isNotEmpty ? media : null,
      );

      // Add to beginning of posts list
      _posts = [newPost, ..._posts];
    } catch (e) {
      // Re-throw error to be handled by UI
      throw Exception('Failed to create post: ${e.toString()}');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Update a post
  Future<void> updatePost({
    required String postId,
    String? text,
    List<PostMedia>? additionalMedia,
  }) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to update posts');
    }

    try {
      _isLoading = true;
      notifyListeners();

      // Update post via API
      final updatedPost = await ApiManager().communityRepository.updatePost(
        postId: postId,
        userId: _user!.uid,
        text: text,
        additionalMedia: additionalMedia,
      );

      // Update the post in the list
      _posts = _posts.map((post) {
        if (post.id == postId) {
          return updatedPost;
        }
        return post;
      }).toList();
    } catch (e) {
      throw Exception('Failed to update post: ${e.toString()}');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Delete a post
  Future<void> deletePost(String postId) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to delete posts');
    }

    try {
      _isLoading = true;
      notifyListeners();

      // Delete post via API
      await ApiManager().communityRepository.deletePost(
        postId: postId,
        userId: _user!.uid,
      );

      // Remove from posts list
      _posts = _posts.where((post) => post.id != postId).toList();
    } catch (e) {
      throw Exception('Failed to delete post: ${e.toString()}');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void toggleMenu() {
    _menuOpen = !_menuOpen;
    notifyListeners();
  }

  void closeMenu() {
    _menuOpen = false;
    notifyListeners();
  }

  // Authentication methods
  Future<void> initializeAuth() async {
    _isLoading = true;
    notifyListeners();

    try {
      // Load existing session
      final savedUser = await SessionService.loadSession();
      final savedToken = await SessionService.getAuthToken();
      
      // Simulate initial check/token verification delay
      await Future.delayed(const Duration(milliseconds: 500));
      
      if (savedUser != null && savedToken != null) {
        // User has existing session, restore it
        _user = savedUser;
        
        // Restore auth token to API client
        ApiManager().setAuthToken(savedToken);
        
        // Register FCM token with backend (FCM was already initialized on app startup)
        try {
          final fcmService = FcmService();
          await fcmService.initialize(authToken: savedToken);
        } catch (e) {
          print('FCM token registration failed on session restore: $e');
          // Continue without FCM if it fails
        }
        
        _currentScreen = AppScreen.onboarding;
      } else {
        // No session found, show auth screen
        _user = null;
        _currentScreen = AppScreen.auth;
      }
    } catch (e) {
      // On error, show auth screen
      _user = null;
      _currentScreen = AppScreen.auth;
    } finally {
      _isAuthReady = true;
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> handleAuthLogin(UserModel user, {String? authToken}) async {
    _user = user;
    _currentScreen = AppScreen.onboarding;
    
    // Save session to local storage with auth token
    await SessionService.saveSession(user, authToken: authToken);
    
    // Set token in API client
    if (authToken != null) {
      ApiManager().setAuthToken(authToken);
      
      // Register FCM token with backend (FCM was already initialized on app startup)
      try {
        final fcmService = FcmService();
        // This will register the existing token with backend if FCM was already initialized
        await fcmService.initialize(authToken: authToken);
      } catch (e) {
        print('FCM token registration failed: $e');
        // Continue without FCM if it fails
      }
    }
    
    notifyListeners();
  }

  Future<void> handleGuestLogin(UserModel user, {String? authToken}) async {
    _user = user;
    _currentScreen = AppScreen.onboarding;
    
    // Save guest session to local storage with auth token
    await SessionService.saveSession(user, authToken: authToken);
    
    // Set token in API client
    if (authToken != null) {
      ApiManager().setAuthToken(authToken);
      
      // Register FCM token with backend (FCM was already initialized on app startup)
      try {
        final fcmService = FcmService();
        // This will register the existing token with backend if FCM was already initialized
        await fcmService.initialize(authToken: authToken);
      } catch (e) {
        print('FCM token registration failed: $e');
        // Continue without FCM if it fails
      }
    }
    
    notifyListeners();
  }

  Future<void> handleLogOut() async {
    try {
      // Call API logout endpoint
      await ApiManager().authService.logout();
    } catch (e) {
      // Continue with logout even if API call fails
      print('Logout API call failed: $e');
    }
    
    _user = null;
    _currentScreen = AppScreen.auth;
    
    // Clear session from local storage
    await SessionService.clearSession();
    
    // Clear token from API client
    ApiManager().clearAuthToken();
    
    notifyListeners();
  }
}

