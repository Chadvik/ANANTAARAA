import 'package:flutter/material.dart';
import 'dart:io';
import '../core/app_theme.dart';
import '../models/app_mode.dart';
import '../models/user_model.dart';

class SideMenu extends StatelessWidget {
  final bool isOpen;
  final VoidCallback onClose;
  final AppMode mode;
  final Function(String) onNavigate;
  final UserModel? user;
  final VoidCallback? onLogOut;

  const SideMenu({
    super.key,
    required this.isOpen,
    required this.onClose,
    required this.mode,
    required this.onNavigate,
    this.user,
    this.onLogOut,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Backdrop - only show when menu is open
        if (isOpen)
          Positioned.fill(
            child: GestureDetector(
              onTap: onClose,
              behavior: HitTestBehavior.opaque,
              child: Container(
                color: Colors.black.withOpacity(0.6),
              ),
            ),
          ),
        // Menu - matches React: w-72 (288px), slide from left
        AnimatedPositioned(
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
          left: isOpen ? 0 : -288,
          top: 0,
          bottom: 0,
          width: 288,
          child: IgnorePointer(
            ignoring: !isOpen,
            child: Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    AppColors.deepNavy,
                    const Color(0xFF1a253a),
                  ],
                ),
                border: Border(
                  right: BorderSide(
                    color: AppColors.gold.withOpacity(0.2),
                    width: 1,
                  ),
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.3),
                    blurRadius: 20,
                    offset: const Offset(0, 0),
                  ),
                ],
              ),
              child: SafeArea(
                bottom: true,
                child: Column(
                  children: [
                    // Header - matches React: p-6, border-b, flex justify-between
                    Container(
                      padding: const EdgeInsets.fromLTRB(20, 16, 16, 16),
                      decoration: BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            color: Colors.white.withOpacity(0.05),
                            width: 1,
                          ),
                        ),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // User Profile Section - Flexible to prevent overflow
                          Expanded(
                            child: Row(
                              children: [
                                // Avatar - matches React: w-10 h-10 rounded-full bg-[#D4A574]
                                Container(
                                  width: 40,
                                  height: 40,
                                  decoration: BoxDecoration(
                                    color: AppColors.gold,
                                    shape: BoxShape.circle,
                                  ),
                                  child: _buildAvatar(),
                                ),
                                const SizedBox(width: 12),
                                // User Info - Flexible to prevent text overflow
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Text(
                                        user?.name ?? user?.username ?? 'Aditya Sharma',
                                        style: const TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        user?.isAnonymous == true
                                            ? 'Anonymous'
                                            : (user?.email != null ? 'Lvl 5 Explorer' : 'Lvl 5 Explorer'),
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: Colors.white.withOpacity(0.5),
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          // Close Button - matches React: text-white/50 hover:text-white
                          IconButton(
                            icon: Icon(
                              Icons.close,
                              size: 24,
                              color: Colors.white.withOpacity(0.5),
                            ),
                            onPressed: onClose,
                            padding: EdgeInsets.zero,
                            constraints: const BoxConstraints(
                              minWidth: 32,
                              minHeight: 32,
                            ),
                          ),
                        ],
                      ),
                    ),
                  // Menu Items - matches React: p-4 space-y-2 flex-1 overflow-y-auto
                  Expanded(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Section Header - matches React: text-[#D4A574] text-[10px] font-bold uppercase tracking-widest
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            child: Text(
                              'APP NAVIGATION',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.2,
                                color: AppColors.gold,
                              ),
                            ),
                          ),
                          const SizedBox(height: 8),
                          // Menu Items
                          _MenuItem(
                            icon: Icons.person,
                            label: 'My Profile',
                            onTap: () {
                              onNavigate('profile');
                              onClose();
                            },
                          ),
                          _MenuItem(
                            icon: Icons.description,
                            label: 'Documentation & Research',
                            onTap: () {
                              onNavigate('docs');
                              onClose();
                            },
                          ),
                          if (mode == AppMode.heritage)
                            _MenuItem(
                              icon: Icons.menu_book,
                              label: 'Glossary',
                              onTap: () {
                                onNavigate('glossary');
                                onClose();
                              },
                            ),
                          _MenuItem(
                            icon: Icons.travel_explore,
                            label: 'Stellarium Lab',
                            onTap: () {
                              onNavigate('stellarium');
                              onClose();
                            },
                          ),
                          // Hindu Calendar - only in Heritage mode
                          if (mode == AppMode.heritage)
                            _MenuItem(
                              icon: Icons.calendar_today,
                              label: 'Hindu Calendar',
                              onTap: () {
                                onNavigate('hinduCalendar');
                                onClose();
                              },
                            ),
          if (mode == AppMode.heritage)
            _MenuItem(
              icon: Icons.auto_graph,
              label: 'Kundali Generator',
              onTap: () {
                onNavigate('kundali');
                onClose();
              },
            ),
                          _MenuItem(
                            icon: Icons.panorama_photosphere,
                            label: 'Observatory Panorama',
                            onTap: () {
                              onNavigate('panorama');
                              onClose();
                            },
                          ),
                          _MenuItem(
                            icon: Icons.settings,
                            label: 'Settings',
                            onTap: () {},
                          ),
                          _MenuItem(
                            icon: Icons.notifications_active,
                            label: 'FCM Token (Debug)',
                            onTap: () {
                              onNavigate('fcmToken');
                              onClose();
                            },
                          ),
                          _MenuItem(
                            icon: Icons.help_outline,
                            label: 'Help & Support',
                            onTap: () {},
                          ),
                          const SizedBox(height: 16),
                          // Divider - matches React: border-t border-white/5
                          Container(
                            margin: const EdgeInsets.symmetric(horizontal: 4),
                            height: 1,
                            color: Colors.white.withOpacity(0.05),
                          ),
                          const SizedBox(height: 16),
                          // Current Mode Section Header
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            child: Text(
                              'CURRENT MODE',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.2,
                                color: AppColors.gold,
                              ),
                            ),
                          ),
                          const SizedBox(height: 8),
                          // Current Mode Card - matches React: bg-white/5 rounded-xl p-3 border border-white/10
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            child: Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.05),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(
                                  color: Colors.white.withOpacity(0.1),
                                  width: 1,
                                ),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    '${mode.name.toUpperCase()} Mode',
                                    style: const TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.white,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Switching affects available tools.',
                                    style: TextStyle(
                                      fontSize: 12,
                                      color: Colors.white.withOpacity(0.5),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(height: 16), // Extra padding at bottom for scroll
                        ],
                      ),
                    ),
                  ),
                    // Logout Section - matches React: p-6 border-t border-white/5
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                      decoration: BoxDecoration(
                        border: Border(
                          top: BorderSide(
                            color: Colors.white.withOpacity(0.05),
                            width: 1,
                          ),
                        ),
                      ),
                      child: user != null
                          ? GestureDetector(
                              onTap: () {
                                onLogOut?.call();
                                onClose();
                              },
                              behavior: HitTestBehavior.opaque,
                              child: Row(
                                children: [
                                  const Icon(
                                    Icons.logout,
                                    size: 18,
                                    color: Colors.redAccent,
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    'Log Out',
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.redAccent,
                                    ),
                                  ),
                                ],
                              ),
                            )
                          : GestureDetector(
                              onTap: () {
                                onNavigate('auth');
                                onClose();
                              },
                              behavior: HitTestBehavior.opaque,
                              child: Row(
                                children: [
                                  Icon(
                                    Icons.person,
                                    size: 18,
                                    color: AppColors.gold,
                                  ),
                                  const SizedBox(width: 8),
                                  Flexible(
                                    child: Text(
                                      'Sign In / Register',
                                      style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.bold,
                                        color: AppColors.gold,
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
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
          ),
        ),
      ],
    );
  }

  Widget _buildAvatar() {
    if (user?.profilePic != null && user!.profilePic!.isNotEmpty) {
      try {
        final file = File(user!.profilePic!);
        if (file.existsSync()) {
          return ClipOval(
            child: Image.file(
              file,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return const Icon(
                  Icons.person,
                  size: 20,
                  color: AppColors.deepNavy,
                );
              },
            ),
          );
        }
      } catch (e) {
        // If file access fails, show default icon
      }
    }
    return const Icon(
      Icons.person,
      size: 20,
      color: AppColors.deepNavy,
    );
  }
}

// MenuItem - matches React: w-full flex items-center space-x-3 px-4 py-3 rounded-xl
// text-white/70 hover:text-white hover:bg-white/5 transition-colors
class _MenuItem extends StatefulWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _MenuItem({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  State<_MenuItem> createState() => _MenuItemState();
}

class _MenuItemState extends State<_MenuItem> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: (_) => setState(() => _isPressed = true),
      onTapUp: (_) {
        setState(() => _isPressed = false);
        widget.onTap();
      },
      onTapCancel: () => setState(() => _isPressed = false),
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        margin: const EdgeInsets.only(bottom: 4),
        decoration: BoxDecoration(
          color: _isPressed
              ? Colors.white.withOpacity(0.05)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            Icon(
              widget.icon,
              size: 18,
              color: _isPressed
                  ? Colors.white
                  : Colors.white.withOpacity(0.7),
            ),
            const SizedBox(width: 12),
            Flexible(
              child: Text(
                widget.label,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                  color: _isPressed
                      ? Colors.white
                      : Colors.white.withOpacity(0.7),
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
