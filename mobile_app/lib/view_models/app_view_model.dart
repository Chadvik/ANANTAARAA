import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../models/yantra_model.dart';
import '../models/community_post_model.dart';
import '../models/user_model.dart';
import '../services/session_service.dart';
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
    // TODO: Call API to toggle like
    // await ApiManager().communityService.toggleLike(postId, userId);
    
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

  Future<void> resharePost(String postId, String userId, String? thought) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to reshare posts');
    }

    // Find original post
    final originalPost = _posts.firstWhere((p) => p.id == postId);
    
    // Create reshare post
    final resharePost = CommunityPost(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      userId: userId,
      user: _user!.name,
      role: _user!.isAnonymous ? 'Guest' : 'Explorer',
      content: thought ?? '',
      isReshare: true,
      originalPost: originalPost,
      reshareThought: thought,
      likes: 0,
      commentsCount: 0,
    );

    // TODO: Call API to reshare
    // await ApiManager().communityService.resharePost(postId, userId, thought);

    // Add to beginning of posts list
    _posts = [resharePost, ..._posts];
    notifyListeners();
  }

  Future<void> createPost(String content, List<PostMedia> media) async {
    if (_user == null || _user!.isAnonymous) {
      throw Exception('User must be logged in to create posts');
    }

    // Generate new post ID
    final newId = DateTime.now().millisecondsSinceEpoch.toString();

    // Create new post
    final newPost = CommunityPost(
      id: newId,
      userId: _user!.uid,
      user: _user!.name.isNotEmpty ? _user!.name : 'User',
      role: _user!.isAnonymous ? 'Guest' : 'Explorer',
      content: content,
      media: media.isNotEmpty ? media : null,
      likes: 0,
      likedBy: [],
      commentsCount: 0,
      isLiked: false,
      isReshare: false,
    );

    // Add to beginning of posts list
    _posts = [newPost, ..._posts];
    notifyListeners();

    // TODO: Integrate with API when ready
    // try {
    //   await ApiManager().communityService.createPost(
    //     userId: _user!.uid,
    //     content: content,
    //     media: media,
    //   );
    // } catch (e) {
    //   // Handle error
    //   print('Error creating post: $e');
    // }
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

