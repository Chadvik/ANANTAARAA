import 'package:flutter/material.dart';

class TiltCard extends StatefulWidget {
  final Widget child;
  final double maxRotation;

  const TiltCard({
    super.key,
    required this.child,
    this.maxRotation = 5.0,
  });

  @override
  State<TiltCard> createState() => _TiltCardState();
}

class _TiltCardState extends State<TiltCard> {
  double _rotateX = 0;
  double _rotateY = 0;

  void _onPanUpdate(DragUpdateDetails details, Size size) {
    final RenderBox? box = context.findRenderObject() as RenderBox?;
    if (box == null) return;

    final localPosition = box.globalToLocal(details.globalPosition);
    final centerX = size.width / 2;
    final centerY = size.height / 2;

    setState(() {
      _rotateX = ((localPosition.dy - centerY) / centerY) * -widget.maxRotation;
      _rotateY = ((localPosition.dx - centerX) / centerX) * widget.maxRotation;
    });
  }

  void _onPanEnd(DragEndDetails details) {
    setState(() {
      _rotateX = 0;
      _rotateY = 0;
    });
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        return GestureDetector(
          onPanUpdate: (details) {
            final RenderBox? box = context.findRenderObject() as RenderBox?;
            if (box == null || !box.hasSize) return;
            final size = box.size;
            _onPanUpdate(details, size);
          },
          onPanEnd: _onPanEnd,
          child: Transform(
            transform: Matrix4.identity()
              ..setEntry(3, 2, 0.001)
              ..rotateX(_rotateX * 3.14159 / 180)
              ..rotateY(_rotateY * 3.14159 / 180)
              ..scale(1.02),
            alignment: Alignment.center,
            child: widget.child,
          ),
        );
      },
    );
  }
}

