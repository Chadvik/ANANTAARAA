import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/app_theme.dart';
import '../view_models/sign_in_view_model.dart';
import '../models/user_model.dart';
import '../widgets/gold_logo.dart';
import '../widgets/auth_common_widgets.dart';
import '../api/api_manager.dart';

class SignInScreen extends StatefulWidget {
  final Function(UserModel, {String? authToken}) onLogin;
  final Function(UserModel, {String? authToken}) onGuest;
  final VoidCallback? onSwitchToSignUp;

  const SignInScreen({
    super.key,
    required this.onLogin,
    required this.onGuest,
    this.onSwitchToSignUp,
  });

  @override
  State<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends State<SignInScreen> {
  final _formKey = GlobalKey<FormState>();
  final Map<String, FocusNode> _focusNodes = {};
  bool _hasAttemptedSubmit = false;

  @override
  void dispose() {
    for (var node in _focusNodes.values) {
      node.dispose();
    }
    super.dispose();
  }

  FocusNode _getFocusNode(String key) {
    if (!_focusNodes.containsKey(key)) {
      _focusNodes[key] = FocusNode();
    }
    return _focusNodes[key]!;
  }

  String _getTitle(SignInViewModel viewModel) {
    switch (viewModel.step) {
      case SignInStep.inputPhone:
        return 'Sign In with OTP';
      case SignInStep.otpVerify:
        return 'Verify Sign In';
    }
  }

  String _getStepText(SignInViewModel viewModel) {
    final stepNum = viewModel.step == SignInStep.inputPhone ? 1 : 2;
    return 'Step $stepNum/2';
  }

  String _getButtonText(SignInViewModel viewModel) {
    if (viewModel.isLoading) return '';
    return viewModel.step == SignInStep.inputPhone
        ? 'REQUEST OTP'
        : 'VERIFY & LOG IN';
  }

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => SignInViewModel(),
      child: Consumer<SignInViewModel>(
        builder: (context, viewModel, _) {
          return Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const GoldLogo(size: 60),
              SizedBox(height: AuthSpacing.lg + 4),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 300),
                child: Text(
                  _getTitle(viewModel),
                  key: ValueKey(_getTitle(viewModel)),
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 2,
                    color: AppColors.gold,
                    fontFamily: 'serif',
                    height: 1.2,
                  ),
                ),
              ),
              SizedBox(height: AuthSpacing.xs + 2),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 300),
                child: Text(
                  _getStepText(viewModel),
                  key: ValueKey(_getStepText(viewModel)),
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.white.withOpacity(0.5),
                    fontWeight: FontWeight.w500,
                    height: 1.3,
                  ),
                ),
              ),
              SizedBox(height: AuthSpacing.xl + 4),
              Form(
                key: _formKey,
                autovalidateMode: _hasAttemptedSubmit
                    ? AutovalidateMode.always
                    : AutovalidateMode.disabled,
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 300),
                  child: Column(
                    key: ValueKey(viewModel.step),
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      _buildFormFields(context, viewModel),
                      if (viewModel.error.isNotEmpty) ...[
                        SizedBox(height: AuthSpacing.md),
                        AuthErrorContainer(error: viewModel.error),
                      ],
                      SizedBox(height: AuthSpacing.lg),
                      AuthSubmitButton(
                        text: _getButtonText(viewModel),
                        isLoading: viewModel.isLoading,
                        onPressed: () => _handleSubmit(context, viewModel),
                      ),
                    ],
                  ),
                ),
              ),
              if (viewModel.step == SignInStep.inputPhone) ...[
                SizedBox(height: AuthSpacing.lg + 4),
                const AuthDivider(),
                SizedBox(height: AuthSpacing.lg + 4),
                _buildGuestButton(context, viewModel),
              ],
              SizedBox(height: AuthSpacing.md + 4),
              if (widget.onSwitchToSignUp != null)
                _buildModeSwitchButton(context),
            ],
          );
        },
      ),
    );
  }

  Widget _buildFormFields(BuildContext context, SignInViewModel viewModel) {
    switch (viewModel.step) {
      case SignInStep.inputPhone:
        return _buildPhoneInput(context, viewModel);
      case SignInStep.otpVerify:
        return _buildOtpInput(context, viewModel);
    }
  }

  Widget _buildPhoneInput(BuildContext context, SignInViewModel viewModel) {
    final focusNode = _getFocusNode('phone');
    return Focus(
      onFocusChange: (hasFocus) => setState(() {}),
      child: Container(
        height: AuthSpacing.inputHeight,
        decoration: BoxDecoration(
          color: AppColors.midNavy.withOpacity(0.7),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: focusNode.hasFocus
                ? AppColors.gold.withOpacity(0.5)
                : Colors.white.withOpacity(0.1),
            width: focusNode.hasFocus ? 1.5 : 1,
          ),
        ),
        child: TextFormField(
          focusNode: focusNode,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 15,
            height: 1.4,
          ),
          decoration: InputDecoration(
            hintText: 'Phone Number or Email (Mock)',
            hintStyle: TextStyle(
              color: Colors.white.withOpacity(0.5),
              fontSize: 15,
            ),
            prefixIcon: const Padding(
              padding: EdgeInsets.only(left: 16, right: 12),
              child: Icon(
                Icons.phone_android,
                size: 20,
                color: Colors.white54,
              ),
            ),
            border: InputBorder.none,
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 0,
              vertical: 16,
            ),
            errorStyle: const TextStyle(
              fontSize: 0,
              height: 0,
            ),
          ),
          onChanged: viewModel.setPhoneOrEmail,
          validator: (value) {
            if (value == null || value.isEmpty) {
              return 'Please enter your Phone Number or Email.';
            }
            return null;
          },
        ),
      ),
    );
  }

  Widget _buildOtpInput(BuildContext context, SignInViewModel viewModel) {
    final focusNode = _getFocusNode('otp');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Focus(
          onFocusChange: (hasFocus) => setState(() {}),
          child: Container(
            height: AuthSpacing.inputHeight,
            decoration: BoxDecoration(
              color: AppColors.midNavy.withOpacity(0.7),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: focusNode.hasFocus
                    ? AppColors.gold.withOpacity(0.5)
                    : Colors.white.withOpacity(0.1),
                width: focusNode.hasFocus ? 1.5 : 1,
              ),
            ),
            child: Stack(
              alignment: Alignment.centerLeft,
              children: [
                Padding(
                  padding: const EdgeInsets.only(left: 16),
                  child: Icon(
                    Icons.lock_outline,
                    size: 20,
                    color: Colors.white.withOpacity(0.4),
                  ),
                ),
                TextFormField(
                  focusNode: focusNode,
                  style: const TextStyle(
                    color: Colors.white,
                    letterSpacing: 8,
                    fontSize: 22,
                    fontWeight: FontWeight.w600,
                    height: 1.2,
                  ),
                  textAlign: TextAlign.center,
                  keyboardType: TextInputType.number,
                  maxLength: 6,
                  decoration: InputDecoration(
                    hintText: '000000',
                    hintStyle: TextStyle(
                      color: Colors.white.withOpacity(0.25),
                      letterSpacing: 8,
                      fontSize: 22,
                      fontWeight: FontWeight.w400,
                    ),
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 48,
                      vertical: 16,
                    ),
                    counterText: '',
                  ),
                  onChanged: viewModel.setOtp,
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return null;
                    }
                    if (value.length != 6) {
                      return 'Please enter the 6-digit OTP.';
                    }
                    return null;
                  },
                ),
              ],
            ),
          ),
        ),
        SizedBox(height: AuthSpacing.md),
        Text(
          'Code sent to ${viewModel.phoneOrEmail}.',
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 12,
            color: Colors.white.withOpacity(0.6),
            fontWeight: FontWeight.w400,
            height: 1.4,
          ),
        ),
      ],
    );
  }

  Widget _buildGuestButton(BuildContext context, SignInViewModel viewModel) {
    return Container(
      height: AuthSpacing.inputHeight,
      child: OutlinedButton(
        onPressed: viewModel.isLoading
            ? null
            : () => _handleGuestLogin(context, viewModel),
        style: OutlinedButton.styleFrom(
          side: BorderSide(
            color: Colors.white.withOpacity(0.2),
            width: 1.5,
          ),
          backgroundColor: Colors.white.withOpacity(0.05),
          foregroundColor: Colors.white,
          padding: EdgeInsets.zero,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.person_outline, size: 20),
            const SizedBox(width: AuthSpacing.sm),
            Text(
              viewModel.isLoading ? 'GUEST LOADING...' : 'CONTINUE AS GUEST',
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.bold,
                letterSpacing: 1.5,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildModeSwitchButton(BuildContext context) {
    return TextButton(
      onPressed: widget.onSwitchToSignUp,
      style: TextButton.styleFrom(
        padding: const EdgeInsets.symmetric(
          horizontal: AuthSpacing.md,
          vertical: AuthSpacing.sm + 2,
        ),
        minimumSize: Size.zero,
        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
      ),
      child: Text(
        "Don't have an account? Register Now",
        textAlign: TextAlign.center,
        style: TextStyle(
          fontSize: 13,
          color: Colors.white.withOpacity(0.7),
          fontWeight: FontWeight.w500,
          height: 1.4,
        ),
      ),
    );
  }

  Future<void> _handleSubmit(
      BuildContext context, SignInViewModel viewModel) async {
    setState(() {
      _hasAttemptedSubmit = true;
    });

    if (!_formKey.currentState!.validate()) {
      return;
    }

    UserModel? user;

    switch (viewModel.step) {
      case SignInStep.inputPhone:
        await viewModel.requestOtp();
        _hasAttemptedSubmit = false;
        break;
      case SignInStep.otpVerify:
        user = await viewModel.verifyOtp();
        if (user != null) {
          // Get auth token from API client
          final authToken = ApiManager().apiClient.authToken;
          widget.onLogin(user, authToken: authToken);
        } else {
          _hasAttemptedSubmit = false;
        }
        break;
    }
  }

  Future<void> _handleGuestLogin(
      BuildContext context, SignInViewModel viewModel) async {
    final user = await viewModel.signInAsGuest();
    if (user != null) {
      // Get auth token from API client
      final authToken = ApiManager().apiClient.authToken;
      widget.onGuest(user, authToken: authToken);
    }
  }
}

