import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../models/glossary_term_model.dart';
import '../widgets/video_player_widget.dart';

class GlossaryDetailScreen extends StatelessWidget {
  final GlossaryTerm term;

  const GlossaryDetailScreen({
    super.key,
    required this.term,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Color(0xFF060B18),
            AppColors.deepNavy,
          ],
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Scaffold(
          backgroundColor: Colors.transparent,
          body: Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    IconButton(
                      onPressed: () => Navigator.of(context).pop(),
                      icon: const Icon(
                        Icons.arrow_back_ios_new,
                        color: AppColors.gold,
                      ),
                    ),
                    const SizedBox(width: 4),
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Glossary',
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                            fontFamily: 'serif',
                          ),
                        ),
                        Text(
                          'Term details',
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.white70,
                            letterSpacing: 1.2,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Expanded(
                  child: _GlossaryDetail(term: term),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _GlossaryDetail extends StatelessWidget {
  final GlossaryTerm term;

  const _GlossaryDetail({required this.term});

  static const _defaultImage =
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80';

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withOpacity(0.1)),
        color: Colors.white.withOpacity(0.03),
      ),
      padding: const EdgeInsets.all(20),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _DetailHeader(term: term),
              const SizedBox(height: 20),
              _MediaSection(term: term),
              const SizedBox(height: 20),
              _InfoBlock(
                label: 'Meaning',
                body: term.meaning,
              ),
              const SizedBox(height: 12),
              _InfoBlock(
                label: 'Description',
                body: term.description ?? 'No additional description provided.',
              ),
              if (term.objective != null && term.objective!.isNotEmpty) ...[
                const SizedBox(height: 12),
                _InfoBlock(
                  label: 'Objective',
                  body: term.objective!,
                ),
              ],
              if (term.formula != null && term.formula!.isNotEmpty) ...[
                const SizedBox(height: 12),
                _InfoBlock(
                  label: 'Formula',
                  body: term.formula!,
                  isMono: true,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _DetailHeader extends StatelessWidget {
  final GlossaryTerm term;

  const _DetailHeader({required this.term});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          term.term,
          style: const TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.bold,
            color: Colors.white,
            fontFamily: 'serif',
          ),
        ),
        const SizedBox(height: 4),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: (term.tags.isNotEmpty ? term.tags : ['Heritage'])
              .take(4)
              .map(
                (tag) => Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: Colors.white.withOpacity(0.1)),
                  ),
                  child: Text(
                    tag,
                    style: const TextStyle(
                      color: Colors.white70,
                      fontSize: 11,
                      letterSpacing: 1,
                    ),
                  ),
                ),
              )
              .toList(),
        ),
      ],
    );
  }
}

class _MediaSection extends StatelessWidget {
  final GlossaryTerm term;

  const _MediaSection({required this.term});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(20),
          child: CachedNetworkImage(
            imageUrl: term.pictureUrl?.isNotEmpty == true
                ? term.pictureUrl!
                : _GlossaryDetail._defaultImage,
            height: 180,
            width: double.infinity,
            fit: BoxFit.cover,
            placeholder: (_, __) => Container(
              height: 180,
              color: AppColors.midNavy,
              child: const Center(
                child: CircularProgressIndicator(
                  valueColor: AlwaysStoppedAnimation(AppColors.gold),
                ),
              ),
            ),
            errorWidget: (_, __, ___) => Container(
              height: 180,
              color: AppColors.midNavy,
              child: const Icon(Icons.broken_image, color: Colors.white54),
            ),
          ),
        ),
        const SizedBox(height: 12),
        term.videoUrl != null && term.videoUrl!.isNotEmpty
            ? ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: VideoPlayerWidget(
                  videoPath: term.videoUrl!,
                  isCompact: false,
                ),
              )
            : Container(
                height: 160,
                width: double.infinity,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(20),
                  border:
                      Border.all(color: Colors.white.withOpacity(0.1)),
                  color: Colors.black.withOpacity(0.2),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: const [
                    Icon(Icons.videocam_off, color: Colors.white54),
                    SizedBox(height: 8),
                    Text(
                      'No video available',
                      style: TextStyle(color: Colors.white54),
                    ),
                  ],
                ),
              ),
      ],
    );
  }
}

class _InfoBlock extends StatelessWidget {
  final String label;
  final String body;
  final bool isMono;

  const _InfoBlock({
    required this.label,
    required this.body,
    this.isMono = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.08)),
        color: Colors.white.withOpacity(0.02),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label.toUpperCase(),
            style: const TextStyle(
              fontSize: 11,
              letterSpacing: 2,
              color: AppColors.cyan,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            body,
            style: TextStyle(
              color: Colors.white.withOpacity(0.9),
              fontSize: isMono ? 15 : 14,
              height: 1.5,
              fontFamily: isMono ? 'monospace' : null,
            ),
          ),
        ],
      ),
    );
  }
}


