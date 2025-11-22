import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../api/api_manager.dart';
import '../api/repositories/auth_repository.dart';
import '../api/exceptions/api_exception.dart';

enum SignInStep { inputPhone, otpVerify }

class SignInViewModel extends ChangeNotifier {
  final AuthRepository _authRepository = ApiManager().authRepository;

  SignInStep _step = SignInStep.inputPhone;
  bool _isLoading = false;
  String _error = '';
  String? _sessionId; // Store session_id from Step 1

  // Form fields
  String _phoneOrEmail = '';
  String _otp = '';

  SignInStep get step => _step;
  bool get isLoading => _isLoading;
  String get error => _error;
  String get phoneOrEmail => _phoneOrEmail;
  String get otp => _otp;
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
      _step = SignInStep.otpVerify;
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
  /// Returns UserModel if login successful, null if error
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

      if (_sessionId == null) {
        _error = 'Session expired. Please request OTP again.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Call API to verify OTP
      final result = await _authRepository.verifyOtp(_sessionId!, _otp);

      if (result.isNewUser) {
        // This shouldn't happen in sign-in flow, but handle it
        _error = 'User not found. Please sign up instead.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Existing user - login complete
      if (result.user == null || result.authToken == null) {
        _error = 'Authentication failed. Please try again.';
        _isLoading = false;
        notifyListeners();
        return null;
      }

      // Update user with contact info
      final user = result.user!.copyWith(
        email: _phoneOrEmail.contains('@') ? _phoneOrEmail : null,
      );

      _isLoading = false;
      notifyListeners();
      return user;
    } on AuthenticationException catch (e) {
      _error = e.message;
      _isLoading = false;
      notifyListeners();
      return null;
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
      _error = 'OTP verification failed. Please try again.';
      _isLoading = false;
      notifyListeners();
      return null;
    }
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

  void reset() {
    _step = SignInStep.inputPhone;
    _error = '';
    _phoneOrEmail = '';
    _otp = '';
    _sessionId = null;
    _isLoading = false;
    notifyListeners();
  }

  void clearError() {
    _error = '';
    notifyListeners();
  }
}
