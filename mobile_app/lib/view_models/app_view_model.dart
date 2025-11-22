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
  List<CommunityPost> _posts = CommunityPost.getInitialPosts();
  bool _menuOpen = false;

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

  void toggleLike(int postId) {
    _posts = _posts.map((post) {
      if (post.id == postId) {
        return post.copyWith(
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
        );
      }
      return post;
    }).toList();
    notifyListeners();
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

