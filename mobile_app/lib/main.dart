import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:provider/provider.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:livekit_client/livekit_client.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'core/app_theme.dart';
import 'view_models/app_view_model.dart';
import 'screens/auth_screen.dart';
import 'screens/onboarding_screen.dart';
import 'screens/loading_screen.dart';
import 'screens/heritage_explorer_screen.dart';
import 'screens/scientist_mode_screen.dart';
import 'screens/community_screen.dart';
import 'screens/yantra_detail_screen.dart';
import 'screens/placeholder_screens.dart';
import 'screens/voice_assistant_wrapper.dart';
import 'screens/hindu_calendar_screen.dart';
import 'screens/stellarium_screen.dart';
import 'screens/fcm_token_debug_screen.dart';
import 'widgets/side_menu.dart';
import 'widgets/nav_button.dart';
import 'models/app_mode.dart';
import 'models/user_model.dart';
import 'screens/panorama_screen.dart';
import 'screens/glossary_screen.dart';
import 'screens/kundali_generator_screen.dart';
import 'services/fcm_service.dart';
import 'services/location_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Firebase
  try {
    await Firebase.initializeApp();
    print('✅ Firebase initialized successfully');
  } catch (e) {
    print('❌ Firebase initialization failed: $e');
    // Continue without Firebase if initialization fails
  }
  
  runApp(const AnantaraApp());
}

class AnantaraApp extends StatelessWidget {
  const AnantaraApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => AppViewModel(),
      child: MaterialApp(
        title: 'Anantaaraa',
        debugShowCheckedModeBanner: false,
        theme: buildAppTheme(),
        home: const MainScreen(),
      ),
    );
  }
}

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  bool _voiceAssistantInitialized = false;
  bool _isPanoramaFullscreen = false;

  Future<bool> _handleBack(AppViewModel viewModel) async {
    // Allow default behaviour while still initializing/authenticating
    if (!viewModel.isAuthReady ||
        viewModel.currentScreen == AppScreen.auth ||
        viewModel.currentScreen == AppScreen.onboarding) {
      return true;
    }

    // Close overlays and in-app routes instead of leaving the app
    if (viewModel.menuOpen) {
      viewModel.closeMenu();
      return false;
    }

    if (viewModel.selectedYantra != null) {
      viewModel.selectYantra(null);
      return false;
    }

    if (viewModel.currentScreen != AppScreen.home) {
      viewModel.navigateToScreen(AppScreen.home);
      return false;
    }

    // Already on home – consume back to avoid app exit
    return false;
  }

  @override
  void initState() {
    super.initState();
    
    // Request notification and location permissions as soon as app opens
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      try {
        // Initialize FCM service
        final fcmService = FcmService();
        await fcmService.requestPermissionAndInitialize();
        
        // Set up notification tap callback to navigate to sky map
        fcmService.setNotificationTapCallback((RemoteMessage message) {
          if (message.data['type'] == 'astronomy_visibility') {
            // Navigate to sky map screen when astronomy notification is tapped
            final viewModel = Provider.of<AppViewModel>(context, listen: false);
            viewModel.navigateToScreen(AppScreen.skyMap);
          }
        });
        
        debugPrint('✅ FCM permission requested and initialized on app startup');
      } catch (e) {
        debugPrint('❌ Failed to initialize FCM on app startup: $e');
        // Continue app initialization even if FCM fails
      }
      
      try {
        // Initialize Location service
        final locationService = LocationService();
        await locationService.requestPermissionAndInitialize();
        debugPrint('✅ Location permission requested and initialized on app startup');
      } catch (e) {
        debugPrint('❌ Failed to initialize Location service on app startup: $e');
        // Continue app initialization even if location fails
      }
    });
    
    // Initialize auth check
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final viewModel = Provider.of<AppViewModel>(context, listen: false);
      viewModel.initializeAuth();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<AppViewModel>(
      builder: (context, viewModel, _) {
        // Reset panorama fullscreen state if not on panorama screen
        if (viewModel.currentScreen != AppScreen.panorama && _isPanoramaFullscreen) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) {
              setState(() {
                _isPanoramaFullscreen = false;
              });
            }
          });
        }
        // Initial loading (Auth Service Setup)
        if (!viewModel.isAuthReady) {
          return Scaffold(
            backgroundColor: AppColors.deepNavy,
            body: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const CircularProgressIndicator(
                    valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    viewModel.isLoading ? 'Restoring Session...' : 'Initializing UI...',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 2,
                      color: AppColors.gold,
                    ),
                  ),
                ],
              ),
            ),
          );
        }

        // Auth Screen
        if (viewModel.user == null && viewModel.currentScreen == AppScreen.auth) {
          return AuthScreen(
            onLogin: (UserModel user, {String? authToken}) {
              viewModel.handleAuthLogin(user, authToken: authToken);
            },
            onGuest: (UserModel user, {String? authToken}) {
              viewModel.handleGuestLogin(user, authToken: authToken);
            },
            onSignOut: () {
              viewModel.handleLogOut();
            },
          );
        }

        // Auto-navigate to onboarding if user exists but screen is auth
        if (viewModel.user != null && viewModel.currentScreen == AppScreen.auth) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            viewModel.navigateToOnboarding();
          });
        }

        // Show onboarding
        if (viewModel.currentScreen == AppScreen.onboarding) {
          return OnboardingScreen(
            onNavigate: (AppMode mode) {
              viewModel.startApp(mode);
            },
          );
        }

        // Show loading screen
        if (viewModel.isLoading) {
          return LoadingScreen(mode: viewModel.mode);
        }

        // Main app
        return WillPopScope(
          onWillPop: () => _handleBack(viewModel),
          child: Scaffold(
            backgroundColor: AppColors.deepNavy,
            resizeToAvoidBottomInset: false,
            body: Stack(
              children: [
                // Content (rendered first, behind menu)
                Column(
                  children: [
                    // Header (only if no yantra selected and panorama not in fullscreen)
                    if (viewModel.selectedYantra == null && !_isPanoramaFullscreen)
                      SafeArea(
                        bottom: false,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 24,
                            vertical: 16,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.deepNavy.withOpacity(0.95),
                            border: Border(
                              bottom: BorderSide(
                                color: Colors.white.withOpacity(0.05),
                              ),
                            ),
                          ),
                          child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            IconButton(
                              icon: const Icon(
                                Icons.menu,
                                color: AppColors.gold,
                              ),
                              onPressed: () => viewModel.toggleMenu(),
                            ),
                            GestureDetector(
                              onTap: () {
                                viewModel.navigateToScreen(AppScreen.onboarding);
                              },
                              child: Row(
                                children: [
                                  Transform.rotate(
                                    angle: 3.14159,
                                    child: const Icon(
                                      Icons.change_history,
                                      size: 18,
                                      color: AppColors.gold,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  const Text(
                                    'ANANTAARAA',
                                    style: TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.bold,
                                      letterSpacing: 2,
                                      color: Colors.white,
                                      fontFamily: 'serif',
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            GestureDetector(
                              onTap: () => viewModel.toggleMode(),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 6,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.midNavy,
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(
                                    color: AppColors.gold.withOpacity(0.2),
                                  ),
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      width: 8,
                                      height: 8,
                                      decoration: BoxDecoration(
                                        color: viewModel.isHeritage
                                            ? AppColors.gold
                                            : AppColors.cyan,
                                        shape: BoxShape.circle,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Text(
                                      viewModel.mode.name,
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: Colors.white.withOpacity(0.8),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    // Main Content
                    Expanded(
                      child: _buildContent(context, viewModel),
                    ),
                  ],
                ),
                // Bottom Navigation (hide when panorama is in fullscreen)
                if (viewModel.selectedYantra == null && !_isPanoramaFullscreen)
                  Positioned(
                    bottom: 0,
                    left: 0,
                    right: 0,
                    child: SafeArea(
                      top: false,
                      child: _buildBottomNav(context, viewModel),
                    ),
                  ),
                // Side Menu (rendered last, on top of everything)
                SideMenu(
                  isOpen: viewModel.menuOpen,
                  onClose: () => viewModel.closeMenu(),
                  mode: viewModel.mode,
                  user: viewModel.user,
                  onLogOut: () => viewModel.handleLogOut(),
                  onNavigate: (tab) {
                    if (tab == 'auth') {
                      viewModel.handleLogOut();
                    } else if (tab == 'profile') {
                      viewModel.navigateToScreen(AppScreen.profile);
                    } else if (tab == 'docs') {
                      viewModel.navigateToScreen(AppScreen.docs);
                    } else if (tab == 'hinduCalendar') {
                      viewModel.navigateToScreen(AppScreen.hinduCalendar);
                    } else if (tab == 'panorama') {
                      viewModel.navigateToScreen(AppScreen.panorama);
                    } else if (tab == 'stellarium') {
                      viewModel.navigateToScreen(AppScreen.skyMap);
                    } else if (tab == 'glossary') {
                      viewModel.navigateToScreen(AppScreen.glossary);
                    } else if (tab == 'kundali') {
                      viewModel.navigateToScreen(AppScreen.kundali);
                    }
                  },
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildContent(BuildContext context, AppViewModel viewModel) {
    if (viewModel.selectedYantra != null) {
      return YantraDetailScreen(
        yantra: viewModel.selectedYantra!,
        onBack: () => viewModel.selectYantra(null),
      );
    }

    switch (viewModel.currentScreen) {
      case AppScreen.home:
        return viewModel.isHeritage
            ? HeritageExplorerScreen(
                onChangeTab: (tab) {
                  if (tab == 'arvr') {
                    viewModel.navigateToScreen(AppScreen.arvr);
                  } else if (tab == 'classroom') {
                    viewModel.navigateToScreen(AppScreen.classroom);
                  } else if (tab == 'glossary') {
                    viewModel.navigateToScreen(AppScreen.glossary);
                  } else if (tab == 'kundali') {
                    viewModel.navigateToScreen(AppScreen.kundali);
                  }
                },
              )
            : ScientistModeScreen(
                onChangeTab: (tab) {
                  if (tab == 'compare') {
                    viewModel.navigateToScreen(AppScreen.compare);
                  }
                },
                onOpenDetail: (yantra) => viewModel.selectYantra(yantra),
              );
      case AppScreen.community:
        return const CommunityScreen();
      case AppScreen.arvr:
        return const ARVRModeScreen();
      case AppScreen.classroom:
        return const ClassroomScreen();
      case AppScreen.compare:
        return const CompareScreen();
      case AppScreen.profile:
        return const ProfileScreen();
      case AppScreen.docs:
        return const DocsScreen();
      case AppScreen.hinduCalendar:
        return const HinduCalendarScreen();
      case AppScreen.panorama:
        return PanoramaScreen(
          onBack: () {
            _isPanoramaFullscreen = false;
            viewModel.navigateToScreen(AppScreen.home);
          },
          onFullscreenChanged: (isFullscreen) {
            setState(() {
              _isPanoramaFullscreen = isFullscreen;
            });
          },
        );
      case AppScreen.kundali:
        return KundaliGeneratorScreen(
          onBack: () => viewModel.navigateToScreen(AppScreen.home),
        );
      case AppScreen.glossary:
        return GlossaryScreen(
          onBack: () => viewModel.navigateToScreen(AppScreen.home),
        );
      case AppScreen.skyMap:
        return StellariumScreen(
          onBack: () => viewModel.navigateToScreen(AppScreen.home),
        );
      case AppScreen.fcmToken:
        return const FcmTokenDebugScreen();
      default:
        return const SizedBox();
    }
  }

  Widget _buildBottomNav(BuildContext context, AppViewModel viewModel) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;
    return Container(
      padding: EdgeInsets.only(
        left: 12,
        right: 12,
        top: 8,
        bottom: bottomPadding > 0 ? bottomPadding : 8,
      ),
      decoration: BoxDecoration(
        color: AppColors.deepNavy.withOpacity(0.95),
        border: Border(
          top: BorderSide(
            color: AppColors.glassBorder,
            width: 1,
          ),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.2),
            blurRadius: 10,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          NavButton(
            icon: Icons.explore,
            label: 'Home',
            active: viewModel.currentScreen == AppScreen.home,
            onTap: () => viewModel.navigateToScreen(AppScreen.home),
          ),
          NavButton(
            icon: Icons.people,
            label: 'Social',
            active: viewModel.currentScreen == AppScreen.community,
            onTap: () => viewModel.navigateToScreen(AppScreen.community),
          ),
          // Center Button
          Transform.translate(
            offset: const Offset(0, -16),
            child: GestureDetector(
              onTap: () async {
                // Show loading indicator
                showDialog(
                  context: context,
                  barrierDismissible: false,
                  builder: (_) => const Center(
                    child: CircularProgressIndicator(
                      valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                    ),
                  ),
                );

                try {
                  // Load ENV file only when voice button clicked
                  await dotenv.load(fileName: ".env");
                  
                  if (!_voiceAssistantInitialized) {
                    await LiveKitClient.initialize();
                    _voiceAssistantInitialized = true;
                  }
                } catch (e) {
                  // Remove loader
                  if (context.mounted) {
                    Navigator.pop(context);
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text("Voice assistant initialization failed: $e"),
                        backgroundColor: Colors.red,
                      ),
                    );
                  }
                  return;
                }

                // Remove loader
                if (context.mounted) {
                  Navigator.pop(context);
                  
                  // Navigate to Voice Assistant
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => const VoiceAssistantWrapper(),
                    ),
                  );
                }
              },
              child: Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: viewModel.isHeritage
                        ? [AppColors.gold, AppColors.copper]
                        : [AppColors.gold, AppColors.cyan],
                  ),
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: AppColors.deepNavy,
                    width: 3,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.4),
                      blurRadius: 20,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Icon(
                  viewModel.isHeritage ? Icons.qr_code_scanner : Icons.air,
                  size: 24,
                  color: viewModel.isHeritage ? AppColors.deepNavy : Colors.white,
                ),
              ),
            ),
          ),
          NavButton(
            icon: Icons.inventory_2,
            label: 'AR/VR',
            active: viewModel.currentScreen == AppScreen.panorama,
            onTap: () => viewModel.navigateToScreen(AppScreen.panorama),
          ),
          NavButton(
            icon: viewModel.isHeritage ? Icons.school : Icons.compare_arrows,
            label: viewModel.isHeritage ? 'Class' : 'Compare',
            active: viewModel.isHeritage
                ? viewModel.currentScreen == AppScreen.classroom
                : viewModel.currentScreen == AppScreen.compare,
            onTap: () => viewModel.navigateToScreen(
              viewModel.isHeritage ? AppScreen.classroom : AppScreen.compare,
            ),
          ),
        ],
      ),
    );
  }
}
