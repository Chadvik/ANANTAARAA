import 'package:flutter/material.dart';
import '../core/app_theme.dart';

class GoldLogo extends StatefulWidget {
  final double size;

  const GoldLogo({super.key, this.size = 60});

  @override
  State<GoldLogo> createState() => _GoldLogoState();
}

class _GoldLogoState extends State<GoldLogo> with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(seconds: 2),
      vsync: this,
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: widget.size,
      height: widget.size,
      child: Stack(
        alignment: Alignment.center,
        children: [
          Transform.rotate(
            angle: 3.14159, // 180 degrees
            child: Icon(
              Icons.change_history,
              size: widget.size,
              color: AppColors.gold,
            ),
          ),
          Container(
            width: 12,
            height: 12,
            decoration: BoxDecoration(
              color: AppColors.gold,
              shape: BoxShape.circle,
              boxShadow: [
                BoxShadow(
                  color: AppColors.gold.withOpacity(0.8),
                  blurRadius: 20,
                  spreadRadius: 5,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
