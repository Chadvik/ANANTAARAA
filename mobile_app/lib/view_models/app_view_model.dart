import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../models/yantra_model.dart';
import '../models/community_post_model.dart';

class AppViewModel extends ChangeNotifier {
  AppScreen _currentScreen = AppScreen.onboarding;
  AppMode _mode = AppMode.heritage;
  bool _isLoading = false;
  YantraModel? _selectedYantra;
  List<CommunityPost> _posts = CommunityPost.getInitialPosts();
  bool _menuOpen = false;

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
}

