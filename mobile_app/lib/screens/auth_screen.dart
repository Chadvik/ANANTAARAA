import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/user_model.dart';
import '../widgets/star_field.dart';
import '../widgets/auth_common_widgets.dart';
import 'sign_in_screen.dart';
import 'sign_up_screen.dart';

enum AuthMode { signIn, signUp }

class AuthScreen extends StatefulWidget {
  final Function(UserModel, {String? authToken}) onLogin;
  final Function(UserModel, {String? authToken}) onGuest;
  final VoidCallback? onSignOut;

  const AuthScreen({
    super.key,
    required this.onLogin,
    required this.onGuest,
    this.onSignOut,
  });

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  AuthMode _authMode = AuthMode.signIn;

  void _switchToSignUp() {
    setState(() {
      _authMode = AuthMode.signUp;
    });
  }

  void _switchToSignIn() {
    setState(() {
      _authMode = AuthMode.signIn;
    });
  }

  @override
  Widget build(BuildContext context) {
    final mediaQuery = MediaQuery.of(context);
    final screenHeight = mediaQuery.size.height;
    final bottomSafeArea = mediaQuery.viewPadding.bottom;
    // Calculate fixed position from top of viewport (doesn't change with keyboard)
    final buttonBottomOffset = bottomSafeArea + 24;
    
    return Scaffold(
      resizeToAvoidBottomInset: true,
      body: Stack(
        children: [
          Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topRight,
                end: Alignment.bottomLeft,
                colors: [
                  AppColors.deepNavy,
                  AppColors.midNavy,
                  AppColors.deepNavy,
                ],
              ),
            ),
            child: Stack(
              children: [
                const StarField(),
                AuthContainer(
                  child: AnimatedSwitcher(
                    duration: const Duration(milliseconds: 300),
                    child: _authMode == AuthMode.signIn
                        ? SignInScreen(
                            key: const ValueKey('signIn'),
                            onLogin: widget.onLogin,
                            onGuest: widget.onGuest,
                            onSwitchToSignUp: _switchToSignUp,
                          )
                        : SignUpScreen(
                            key: const ValueKey('signUp'),
                            onLogin: widget.onLogin,
                            onGuest: widget.onGuest,
                            onSwitchToSignIn: _switchToSignIn,
                          ),
                  ),
                ),
              ],
            ),
          ),
          // Reset Session Button (for mock environment) - Fixed position relative to viewport
          // Positioned from top using screen height to keep it fixed regardless of keyboard
          if (widget.onSignOut != null)
            Positioned(
              top: screenHeight - buttonBottomOffset - 40, // 40 is approximate button height
              left: 0,
              right: 0,
              child: Center(
                child: TextButton(
                  onPressed: widget.onSignOut,
                  style: TextButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AuthSpacing.md,
                      vertical: AuthSpacing.sm + 2,
                    ),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      Icon(
                        Icons.logout,
                        size: 14,
                        color: Colors.red,
                      ),
                      SizedBox(width: 6),
                      Text(
                        'Reset Session',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.red,
                          fontWeight: FontWeight.w500,
                          height: 1.3,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
