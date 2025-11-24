import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../api/api_manager.dart';
import '../api/repositories/auth_repository.dart';
import '../api/exceptions/api_exception.dart';

enum SignUpStep { inputPhone, otpVerify, profileSetup }

class SignUpViewModel extends ChangeNotifier {
  final AuthRepository _authRepository = ApiManager().authRepository;

  SignUpStep _step = SignUpStep.inputPhone;
  bool _isLoading = false;
  String _error = '';
  String? _sessionId; // Store session_id from Step 1

  // Form fields
  String _phoneOrEmail = '';
  String _otp = '';
  String _name = '';
  String _username = '';
  String? _profilePic;

  SignUpStep get step => _step;
  bool get isLoading => _isLoading;
  String get error => _error;
  String get phoneOrEmail => _phoneOrEmail;
  String get otp => _otp;
  String get name => _name;
  String get username => _username;
  String? get profilePic => _profilePic;
  String? get sessionId => _sessionId;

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

  /// Request OTP (Step 1)
  Future<bool> requestOtp() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      if (_phoneOrEmail.isEmpty) {
        _error = 'Please enter your Phone Number or Email.';
        _isLoading = false;
        notifyListeners();
        return false;
      }

      // Call API to request OTP
      _sessionId = await _authRepository.requestOtp(_phoneOrEmail);
      
      _error = '';
      _step = SignUpStep.otpVerify;
      _isLoading = false;
      notifyListeners();
      return true;
    } on ValidationException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return false;
    } on ApiException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _error = 'Failed to send OTP. Please try again.';
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  /// Verify OTP (Step 2)
  /// For sign-up, we expect is_new_user = true
  Future<bool> verifyOtp() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      if (_otp.length != 6) {
        _error = 'Please enter the 6-digit OTP.';
        _isLoading = false;
        notifyListeners();
        return false;
      }

      if (_sessionId == null) {
        _error = 'Session expired. Please request OTP again.';
        _isLoading = false;
        notifyListeners();
        return false;
      }

      // Call API to verify OTP
      final result = await _authRepository.verifyOtp(_sessionId!, _otp);

      if (!result.isNewUser) {
        // User already exists - should sign in instead
        _error = 'User already exists. Please sign in instead.';
        _isLoading = false;
        notifyListeners();
        return false;
      }

      // New user - proceed to profile setup
      // session_id is already stored, continue to Step 3
      _step = SignUpStep.profileSetup;
      _isLoading = false;
      notifyListeners();
      return true;
    } on AuthenticationException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return false;
    } on ValidationException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return false;
    } on ApiException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _error = 'OTP verification failed. Please try again.';
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  /// Complete Profile (Step 3)
  /// Final step for new users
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

      if (_sessionId == null) {
        _error = 'Session expired. Please start over.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Call API to complete profile
      final user = await _authRepository.completeProfile(
        sessionId: _sessionId!,
        name: _name,
        username: _username,
        profileImagePath: _profilePic,
      );

      // Update user with contact info
      final updatedUser = user.copyWith(
        email: _phoneOrEmail.contains('@') ? _phoneOrEmail : null,
      );

      _isLoading = false;
      notifyListeners();
      return updatedUser;
    } on ValidationException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return null;
    } on ApiException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return null;
    } catch (e) {
      _error = 'Profile setup failed. Please try again.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  void reset() {
    _step = SignUpStep.inputPhone;
    _error = '';
    _phoneOrEmail = '';
    _otp = '';
    _name = '';
    _username = '';
    _profilePic = null;
    _sessionId = null;
    _isLoading = false;
    notifyListeners();
  }

  /// Sign in as guest
  Future<UserModel?> signInAsGuest() async {
    _error = '';
    _isLoading = true;
    notifyListeners();

    try {
      final user = await _authRepository.signInAsGuest();
      _isLoading = false;
      notifyListeners();
      return user;
    } on ApiException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return null;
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
