import 'dart:io';
import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';
import '../core/app_theme.dart';
import '../models/community_post_model.dart';
import '../view_models/app_view_model.dart';
import '../api/config/api_config.dart';
import '../widgets/glass_card.dart';
import '../widgets/post_creation_widget.dart';
import '../widgets/comments_screen.dart';
import '../widgets/reshare_dialog.dart';
import '../widgets/edit_post_dialog.dart';
import '../widgets/video_player_widget.dart';
import '../widgets/pdf_preview_widget.dart';
import 'package:provider/provider.dart';

class CommunityScreen extends StatelessWidget {
  const CommunityScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<AppViewModel>(
      builder: (context, viewModel, _) {
        return Container(
          color: AppColors.deepNavy,
          child: SingleChildScrollView(
            padding: const EdgeInsets.only(top: 24, bottom: 128),
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              Icon(
                                Icons.auto_awesome,
                                size: 14,
                                color: AppColors.gold.withOpacity(0.5),
                              ),
                              const SizedBox(width: 8),
                              const Text(
                                'Cosmic Community',
                                style: TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.gold,
                                  fontFamily: 'serif',
                                  letterSpacing: 0.5,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      PostCreationWidget(
                        user: viewModel.user,
                        onSubmit: (content, media) {
                          viewModel.createPost(content, media);
                        },
                        onLoginRequired: () {
                          viewModel.navigateToScreen(AppScreen.auth);
                        },
                      ),
                      const SizedBox(height: 16),
                      ...viewModel.posts.map((post) => Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: GlassCard(
                              backgroundColor: AppColors.midNavy.withOpacity(0.2),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Container(
                                        width: 32,
                                        height: 32,
                                        decoration: BoxDecoration(
                                          color: AppColors.deepNavy,
                                          shape: BoxShape.circle,
                                          border: Border.all(
                                            color: Colors.white.withOpacity(0.1),
                                          ),
                                        ),
                                        child: Center(
                                          child: Text(
                                            post.user.isNotEmpty ? post.user[0].toUpperCase() : '?',
                                            style: const TextStyle(
                                              fontSize: 12,
                                              color: Colors.white,
                                            ),
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              children: [
                                                Text(
                                                  post.user,
                                                  style: const TextStyle(
                                                    fontSize: 14,
                                                    fontWeight: FontWeight.bold,
                                                    color: Colors.white,
                                                  ),
                                                ),
                                                if (post.isReshare) ...[
                                                  const SizedBox(width: 6),
                                                  Icon(
                                                    Icons.repeat,
                                                    size: 14,
                                                    color: AppColors.cyan,
                                                  ),
                                                ],
                                              ],
                                            ),
                                            Text(
                                              post.role,
                                              style: TextStyle(
                                                fontSize: 10,
                                                fontWeight: FontWeight.bold,
                                                letterSpacing: 1.2,
                                                color: AppColors.gold,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      // Edit and Delete buttons (only for post owner)
                                      if (viewModel.user != null && 
                                          !viewModel.user!.isAnonymous && 
                                          post.userId == viewModel.user!.uid) ...[
                                        PopupMenuButton<String>(
                                          icon: Icon(
                                            Icons.more_vert,
                                            color: Colors.white.withOpacity(0.7),
                                            size: 20,
                                          ),
                                          color: AppColors.midNavy,
                                          shape: RoundedRectangleBorder(
                                            borderRadius: BorderRadius.circular(12),
                                            side: BorderSide(color: AppColors.glassBorder),
                                          ),
                                          onSelected: (value) async {
                                            if (value == 'edit') {
                                              final result = await showDialog(
                                                context: context,
                                                builder: (context) => EditPostDialog(
                                                  post: post,
                                                  currentUser: viewModel.user,
                                                ),
                                              );
                                              if (result == true) {
                                                // Post was updated, refresh posts
                                                await viewModel.refreshPosts();
                                              }
                                            } else if (value == 'delete') {
                                              // Show confirmation dialog
                                              final confirm = await showDialog<bool>(
                                                context: context,
                                                builder: (context) => AlertDialog(
                                                  backgroundColor: AppColors.midNavy,
                                                  title: const Text(
                                                    'Delete Post',
                                                    style: TextStyle(color: AppColors.gold),
                                                  ),
                                                  content: const Text(
                                                    'Are you sure you want to delete this post? This action cannot be undone.',
                                                    style: TextStyle(color: Colors.white),
                                                  ),
                                                  actions: [
                                                    TextButton(
                                                      onPressed: () => Navigator.pop(context, false),
                                                      child: const Text(
                                                        'Cancel',
                                                        style: TextStyle(color: Colors.white70),
                                                      ),
                                                    ),
                                                    TextButton(
                                                      onPressed: () => Navigator.pop(context, true),
                                                      child: const Text(
                                                        'Delete',
                                                        style: TextStyle(color: Colors.red),
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                              );
                                              if (confirm == true) {
                                                try {
                                                  await viewModel.deletePost(post.id);
                                                  if (context.mounted) {
                                                    ScaffoldMessenger.of(context).showSnackBar(
                                                      const SnackBar(
                                                        content: Text('Post deleted successfully'),
                                                        backgroundColor: AppColors.cyan,
                                                      ),
                                                    );
                                                  }
                                                } catch (e) {
                                                  if (context.mounted) {
                                                    ScaffoldMessenger.of(context).showSnackBar(
                                                      SnackBar(
                                                        content: Text('Failed to delete post: ${e.toString()}'),
                                                        backgroundColor: Colors.red,
                                                      ),
                                                    );
                                                  }
                                                }
                                              }
                                            }
                                          },
                                          itemBuilder: (context) => [
                                            PopupMenuItem(
                                              value: 'edit',
                                              child: Row(
                                                children: [
                                                  Icon(Icons.edit, color: AppColors.cyan, size: 18),
                                                  const SizedBox(width: 8),
                                                  const Text('Edit', style: TextStyle(color: Colors.white)),
                                                ],
                                              ),
                                            ),
                                            PopupMenuItem(
                                              value: 'delete',
                                              child: Row(
                                                children: [
                                                  Icon(Icons.delete, color: Colors.red, size: 18),
                                                  const SizedBox(width: 8),
                                                  const Text('Delete', style: TextStyle(color: Colors.red)),
                                                ],
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ],
                                  ),
                                  // Reshare thought
                                  if (post.isReshare && post.reshareThought != null && post.reshareThought!.isNotEmpty) ...[
                                    const SizedBox(height: 12),
                                    Text(
                                      post.reshareThought!,
                                      style: TextStyle(
                                        fontSize: 14,
                                        color: Colors.white.withOpacity(0.9),
                                        height: 1.5,
                                      ),
                                    ),
                                  ],
                                  // Original post preview (if reshare)
                                  if (post.isReshare && post.originalPost != null) ...[
                                    const SizedBox(height: 12),
                                    Container(
                                      padding: const EdgeInsets.all(12),
                                      decoration: BoxDecoration(
                                        color: AppColors.deepNavy.withOpacity(0.5),
                                        borderRadius: BorderRadius.circular(12),
                                        border: Border.all(
                                          color: AppColors.glassBorder.withOpacity(0.3),
                                        ),
                                      ),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Container(
                                                width: 24,
                                                height: 24,
                                                decoration: BoxDecoration(
                                                  color: AppColors.gold.withOpacity(0.3),
                                                  shape: BoxShape.circle,
                                                ),
                                                child: Center(
                                                  child: Text(
                                                    post.originalPost!.user.isNotEmpty
                                                        ? post.originalPost!.user[0].toUpperCase()
                                                        : '?',
                                                    style: TextStyle(
                                                      fontSize: 10,
                                                      fontWeight: FontWeight.bold,
                                                      color: AppColors.gold,
                                                    ),
                                                  ),
                                                ),
                                              ),
                                              const SizedBox(width: 8),
                                              Expanded(
                                                child: Column(
                                                  crossAxisAlignment: CrossAxisAlignment.start,
                                                  children: [
                                                    Text(
                                                      post.originalPost!.user,
                                                      style: TextStyle(
                                                        fontSize: 12,
                                                        fontWeight: FontWeight.bold,
                                                        color: Colors.white.withOpacity(0.8),
                                                      ),
                                                    ),
                                                    Text(
                                                      post.originalPost!.role,
                                                      style: TextStyle(
                                                        fontSize: 9,
                                                        color: AppColors.gold.withOpacity(0.7),
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            ],
                                          ),
                                          if (post.originalPost!.content.isNotEmpty) ...[
                                            const SizedBox(height: 8),
                                            Text(
                                              post.originalPost!.content,
                                              style: TextStyle(
                                                fontSize: 12,
                                                color: Colors.white.withOpacity(0.7),
                                                height: 1.4,
                                              ),
                                              maxLines: 2,
                                              overflow: TextOverflow.ellipsis,
                                            ),
                                          ],
                                          // Show media from original post
                                          if (post.originalPost!.media != null && post.originalPost!.media!.isNotEmpty) ...[
                                            const SizedBox(height: 8),
                                            _buildMediaDisplay(post.originalPost!.media!, isCompact: true),
                                          ],
                                        ],
                                      ),
                                    ),
                                  ],
                                  // Regular post content
                                  if (!post.isReshare && post.content.isNotEmpty) ...[
                                    const SizedBox(height: 12),
                                    Text(
                                      post.content,
                                      style: TextStyle(
                                        fontSize: 14,
                                        color: Colors.white.withOpacity(0.8),
                                        height: 1.5,
                                      ),
                                    ),
                                  ],
                                  if (post.media != null && post.media!.isNotEmpty) ...[
                                    const SizedBox(height: 12),
                                    _buildMediaDisplay(post.media!),
                                  ],
                                  const SizedBox(height: 12),
                                  Container(
                                    height: 1,
                                    color: Colors.white.withOpacity(0.05),
                                  ),
                                  const SizedBox(height: 8),
                                  Row(
                                    children: [
                                      // Like button
                                      Expanded(
                                        child: _buildActionButton(
                                          icon: post.isLiked ? Icons.favorite : Icons.favorite_border,
                                          label: '${post.likes}',
                                          isActive: post.isLiked,
                                          onTap: () {
                                            if (viewModel.user != null && !viewModel.user!.isAnonymous) {
                                              viewModel.toggleLike(post.id, viewModel.user!.uid);
                                            } else {
                                              _showLoginRequired(context, viewModel);
                                            }
                                          },
                                        ),
                                      ),
                                      // Comment button
                                      Expanded(
                                        child: _buildActionButton(
                                          icon: Icons.comment_outlined,
                                          label: '${post.commentsCount}',
                                          isActive: false,
                                          onTap: () {
                                            Navigator.push(
                                              context,
                                              MaterialPageRoute(
                                                builder: (context) => CommentsScreen(
                                                  post: post,
                                                  currentUser: viewModel.user,
                                                ),
                                              ),
                                            );
                                          },
                                        ),
                                      ),
                                      // Reshare button
                                      Expanded(
                                        child: _buildActionButton(
                                          icon: Icons.share_outlined,
                                          label: 'Share',
                                          isActive: false,
                                          onTap: () async {
                                            if (viewModel.user == null || viewModel.user!.isAnonymous) {
                                              _showLoginRequired(context, viewModel);
                                              return;
                                            }
                                            
                                            final thought = await showDialog<String>(
                                              context: context,
                                              builder: (context) => ReshareDialog(
                                                post: post,
                                                currentUser: viewModel.user,
                                              ),
                                            );
                                            
                                            // Dialog already handles the reshare internally
                                            // Just show success message if thought was returned
                                            if (thought != null) {
                                              ScaffoldMessenger.of(context).showSnackBar(
                                                SnackBar(
                                                  content: const Text('Post reshared successfully!'),
                                                  backgroundColor: AppColors.cyan,
                                                ),
                                              );
                                            }
                                          },
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          )),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildMediaDisplay(List<PostMedia> media, {bool isCompact = false}) {
    if (media.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (media.length == 1)
          _buildSingleMedia(media[0], isCompact: isCompact)
        else
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: media.map((m) => _buildMediaThumbnail(m, isCompact: isCompact)).toList(),
          ),
      ],
    );
  }

  /// Check if path is a URL
  bool _isUrl(String path) {
    return path.startsWith('http://') || path.startsWith('https://');
  }

  Widget _buildSingleMedia(PostMedia media, {bool isCompact = false}) {
    final height = isCompact ? 120.0 : 200.0;
    
    if (media.type == 'photo') {
      return ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: _isUrl(media.path)
            ? CachedNetworkImage(
                imageUrl: media.path,
                fit: BoxFit.cover,
                width: double.infinity,
                height: height,
                placeholder: (context, url) => Container(
                  height: height,
                  color: AppColors.midNavy,
                  child: Center(
                    child: CircularProgressIndicator(
                      valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                    ),
                  ),
                ),
                errorWidget: (context, url, error) => Container(
                  height: height,
                  decoration: BoxDecoration(
                    color: AppColors.midNavy,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Center(
                    child: Icon(Icons.broken_image, color: Colors.white.withOpacity(0.5)),
                  ),
                ),
              )
            : Image.file(
                File(media.path),
                fit: BoxFit.cover,
                width: double.infinity,
                height: height,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    height: height,
                    decoration: BoxDecoration(
                      color: AppColors.midNavy,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Center(
                      child: Icon(Icons.broken_image, color: Colors.white.withOpacity(0.5)),
                    ),
                  );
                },
              ),
      );
    } else if (media.type == 'video') {
      return VideoPlayerWidget(
        videoPath: media.path,
        isCompact: isCompact,
      );
    } else if (media.type == 'document' && media.name != null && media.name!.toLowerCase().endsWith('.pdf')) {
      // PDF Preview - support both local files and URLs
      return PdfPreviewWidget(
        pdfPath: media.path,
        fileName: media.name,
        isCompact: isCompact,
      );
    } else {
      // LinkedIn/Twitter style document display
      final fileName = media.name ?? 'Document';
      final fileExtension = fileName.split('.').last.toUpperCase();
      final fileIcon = _getFileIcon(media.name);
      final fileIconColor = _getFileIconColor(media.name);
      
      return Builder(
        builder: (context) {
          Future<void> _openDocument() async {
            try {
              final viewModel = Provider.of<AppViewModel>(context, listen: false);
              final isApiUrl = _isUrl(media.path) && media.path.contains(ApiConfig.baseUrl);
              final isRelativePath = !_isUrl(media.path) && (media.path.startsWith('/') || media.path.contains('/uploads/'));
              
              if (isApiUrl || isRelativePath) {
                // Use attachment API to download document, then open it
                String attachmentPath = media.path;
                if (isApiUrl) {
                  try {
                    final uri = Uri.parse(media.path);
                    attachmentPath = uri.path;
                  } catch (e) {
                    final urlMatch = RegExp(r'https?://[^/]+(.+)').firstMatch(media.path);
                    if (urlMatch != null) {
                      attachmentPath = urlMatch.group(1)!;
                    }
                  }
                }
                
                // Show loading indicator
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Downloading document...'),
                      duration: Duration(seconds: 1),
                    ),
                  );
                }
                
                // Get document bytes from attachment API
                final bytes = await viewModel.getAttachment(attachmentPath);
                
                // Save to temporary file
                final tempDir = await getTemporaryDirectory();
                final fileName = media.name ?? 'document';
                final file = File('${tempDir.path}/$fileName');
                await file.writeAsBytes(bytes);
                
                // Open the file
                final result = await OpenFilex.open(file.path);
                if (result.type != ResultType.done) {
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text('Could not open file: ${result.message}'),
                        backgroundColor: Colors.red,
                      ),
                    );
                  }
                }
              } else if (_isUrl(media.path)) {
                // For external URLs, open in browser
                final uri = Uri.parse(media.path);
                if (await canLaunchUrl(uri)) {
                  await launchUrl(uri, mode: LaunchMode.externalApplication);
                } else {
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Could not open document URL'),
                        backgroundColor: Colors.red,
                      ),
                    );
                  }
                }
              } else {
                // Open local file
                final result = await OpenFilex.open(media.path);
                if (result.type != ResultType.done) {
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text('Could not open file: ${result.message}'),
                        backgroundColor: Colors.red,
                      ),
                    );
                  }
                }
              }
            } catch (e) {
              debugPrint('Error opening document: $e');
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Error opening file: $e'),
                    backgroundColor: Colors.red,
                  ),
                );
              }
            }
          }
          
          return GestureDetector(
            onTap: _openDocument,
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.midNavy.withOpacity(0.3),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: AppColors.glassBorder.withOpacity(0.5),
              width: 1.5,
            ),
          ),
          child: Row(
            children: [
              // File icon container
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  color: fileIconColor.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: fileIconColor.withOpacity(0.3),
                    width: 1,
                  ),
                ),
                child: Icon(
                  fileIcon,
                  color: fileIconColor,
                  size: 28,
                ),
              ),
              const SizedBox(width: 16),
              // File info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      fileName,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                        height: 1.3,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        if (media.size != null) ...[
                          Text(
                            _formatFileSize(media.size!),
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.6),
                              fontSize: 13,
                            ),
                          ),
                          Text(
                            ' • ',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.4),
                              fontSize: 13,
                            ),
                          ),
                        ],
                        Text(
                          fileExtension,
                          style: TextStyle(
                            color: Colors.white.withOpacity(0.6),
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              // Open button
              GestureDetector(
                onTap: _openDocument,
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.cyan.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: AppColors.cyan,
                      width: 1.5,
                    ),
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.open_in_new,
                        color: AppColors.cyan,
                        size: 20,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Open',
                        style: TextStyle(
                          color: AppColors.cyan,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      );
        },
      );
    }
  }

  Widget _buildMediaThumbnail(PostMedia media, {bool isCompact = false}) {
    final size = isCompact ? 60.0 : 100.0;
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.glassBorder),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: media.type == 'photo'
            ? _isUrl(media.path)
                ? CachedNetworkImage(
                    imageUrl: media.path,
                    fit: BoxFit.cover,
                    placeholder: (context, url) => Container(
                      color: AppColors.midNavy,
                      child: Center(
                        child: SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                          ),
                        ),
                      ),
                    ),
                    errorWidget: (context, url, error) => Container(
                      color: AppColors.midNavy,
                      child: Icon(Icons.broken_image, color: Colors.white.withOpacity(0.5), size: 20),
                    ),
                  )
                : Image.file(
                    File(media.path),
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) {
                      return Container(
                        color: AppColors.midNavy,
                        child: Icon(Icons.broken_image, color: Colors.white.withOpacity(0.5), size: 20),
                      );
                    },
                  )
            : Container(
                color: AppColors.midNavy,
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      media.type == 'video' ? Icons.play_circle_outline : Icons.insert_drive_file,
                      color: AppColors.gold,
                      size: isCompact ? 18 : 24,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      media.type == 'video' ? 'Video' : 'Doc',
                      style: TextStyle(
                        color: AppColors.gold,
                        fontSize: isCompact ? 8 : 10,
                      ),
                    ),
                  ],
                ),
              ),
      ),
    );
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  Widget _buildActionButton({
    required IconData icon,
    required String label,
    required bool isActive,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 18,
              color: isActive ? AppColors.gold : Colors.white.withOpacity(0.6),
            ),
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                label,
                style: TextStyle(
                  fontSize: 13,
                  color: isActive ? AppColors.gold : Colors.white.withOpacity(0.6),
                  fontWeight: isActive ? FontWeight.w600 : FontWeight.normal,
                ),
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showLoginRequired(BuildContext context, AppViewModel viewModel) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.midNavy,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: AppColors.glassBorder),
        ),
        title: Row(
          children: [
            Icon(Icons.info_outline, color: AppColors.gold, size: 24),
            const SizedBox(width: 8),
            Text(
              'Login Required',
              style: TextStyle(
                color: AppColors.gold,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        content: const Text(
          'Please login to interact with posts.',
          style: TextStyle(color: Colors.white, height: 1.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text(
              'Cancel',
              style: TextStyle(color: Colors.white70),
            ),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              viewModel.navigateToScreen(AppScreen.auth);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.gold,
              foregroundColor: AppColors.deepNavy,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            child: const Text('Login'),
          ),
        ],
      ),
    );
  }

  IconData _getFileIcon(String? fileName) {
    if (fileName == null) return Icons.insert_drive_file;
    final extension = fileName.split('.').last.toLowerCase();
    switch (extension) {
      case 'pdf':
        return Icons.picture_as_pdf;
      case 'doc':
      case 'docx':
        return Icons.description;
      case 'xls':
      case 'xlsx':
        return Icons.table_chart;
      case 'ppt':
      case 'pptx':
        return Icons.slideshow;
      case 'txt':
        return Icons.text_snippet;
      case 'zip':
      case 'rar':
      case '7z':
        return Icons.folder_zip;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Icons.image;
      case 'mp4':
      case 'avi':
      case 'mov':
        return Icons.video_file;
      default:
        return Icons.insert_drive_file;
    }
  }

  Color _getFileIconColor(String? fileName) {
    if (fileName == null) return AppColors.gold;
    final extension = fileName.split('.').last.toLowerCase();
    switch (extension) {
      case 'pdf':
        return Colors.red;
      case 'doc':
      case 'docx':
        return Colors.blue;
      case 'xls':
      case 'xlsx':
        return Colors.green;
      case 'ppt':
      case 'pptx':
        return Colors.orange;
      default:
        return AppColors.gold;
    }
  }
}
