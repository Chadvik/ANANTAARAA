import 'package:flutter/material.dart';
import '../models/user_model.dart';

enum AuthMode { signIn, signUp }

enum AuthStep { inputPhone, otpVerify, profileSetup }

class AuthViewModel extends ChangeNotifier {
  AuthMode _authMode = AuthMode.signIn;
  AuthStep _step = AuthStep.inputPhone;
  bool _isLoading = false;
  String _error = '';

  // Form fields
  String _phoneOrEmail = '';
  String _otp = '';
  String _name = '';
  String _username = '';
  String? _profilePic;

  AuthMode get authMode => _authMode;
  AuthStep get step => _step;
  bool get isLoading => _isLoading;
  String get error => _error;
  String get phoneOrEmail => _phoneOrEmail;
  String get otp => _otp;
  String get name => _name;
  String get username => _username;
  String? get profilePic => _profilePic;

  void setAuthMode(AuthMode mode) {
    _authMode = mode;
    _step = AuthStep.inputPhone;
    _error = '';
    _phoneOrEmail = '';
    _otp = '';
    _name = '';
    _username = '';
    _profilePic = null;
    notifyListeners();
  }

  void setPhoneOrEmail(String value) {
    _phoneOrEmail = value;
    notifyListeners();
  }

  void setOtp(String value) {
    if (value.length <= 6) {
      _otp = value;
      notifyListeners();
    }
  }

  void setName(String value) {
    _name = value;
    notifyListeners();
  }

  void setUsername(String value) {
    _username = value;
    notifyListeners();
  }

  void setProfilePic(String? value) {
    _profilePic = value;
    notifyListeners();
  }

  Future<UserModel?> requestOtp() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      if (_phoneOrEmail.isEmpty) {
        _error = 'Please enter your Phone Number or Email.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Simulate OTP request
      await Future.delayed(const Duration(milliseconds: 1200));
      _error = '';
      _step = AuthStep.otpVerify;
      _isLoading = false;
      notifyListeners();
      return null;
    } catch (e) {
      _error = 'Failed to send OTP. Please try again.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  Future<UserModel?> verifyOtp() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      if (_otp.length != 6) {
        _error = 'Please enter the 6-digit OTP.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Simulate verification delay
      await Future.delayed(const Duration(milliseconds: 800));

      if (_authMode == AuthMode.signUp) {
        // Transition to profile setup step
        _step = AuthStep.profileSetup;
        _isLoading = false;
        notifyListeners();
        return null;
      } else {
        // Sign In: Finish authentication
        _isLoading = false;
        notifyListeners();
        return UserModel.mockRegisteredUser.copyWith(
          email: _phoneOrEmail,
        );
      }
    } catch (e) {
      _error = 'OTP verification failed. Please try again.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  Future<UserModel?> completeProfile() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      if (_name.isEmpty || _username.isEmpty) {
        _error = 'Name and Username are required to complete your profile.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Simulate profile submission
      await Future.delayed(const Duration(milliseconds: 800));

      _isLoading = false;
      notifyListeners();
      return UserModel.mockRegisteredUser.copyWith(
        name: _name,
        username: _username,
        email: _phoneOrEmail,
        profilePic: _profilePic,
      );
    } catch (e) {
      _error = 'Profile setup failed. Please try again.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  Future<UserModel?> signInAsGuest() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      await Future.delayed(const Duration(milliseconds: 600));
      _isLoading = false;
      notifyListeners();
      return UserModel.mockGuestUser;
    } catch (e) {
      _error = 'Failed to sign in as guest.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  void clearError() {
    _error = '';
    notifyListeners();
  }
}

