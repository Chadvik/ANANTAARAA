import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'package:permission_handler/permission_handler.dart';
import '../core/app_theme.dart';
import '../models/user_model.dart';
import '../models/community_post_model.dart';
import 'glass_card.dart';

class PostCreationWidget extends StatefulWidget {
  final UserModel? user;
  final Function(String content, List<PostMedia> media) onSubmit;
  final VoidCallback? onLoginRequired;

  const PostCreationWidget({
    super.key,
    required this.user,
    required this.onSubmit,
    this.onLoginRequired,
  });

  @override
  State<PostCreationWidget> createState() => _PostCreationWidgetState();
}

class _PostCreationWidgetState extends State<PostCreationWidget> {
  final TextEditingController _textController = TextEditingController();
  final List<PostMedia> _selectedMedia = [];
  bool _isPosting = false;

  @override
  void dispose() {
    _textController.dispose();
    super.dispose();
  }

  Future<bool> _requestPermission(Permission permission) async {
    final status = await permission.status;
    if (status.isGranted) {
      return true;
    }
    if (status.isDenied) {
      final result = await permission.request();
      return result.isGranted;
    }
    if (status.isPermanentlyDenied) {
      await _showPermissionDeniedDialog(permission);
      return false;
    }
    if (status.isLimited) {
      return true; // Limited access is acceptable
    }
    return false;
  }

  Future<void> _showPermissionDeniedDialog(Permission permission) async {
    final permissionName = permission == Permission.camera
        ? 'Camera'
        : permission == Permission.photos || permission == Permission.storage
            ? 'Photos/Storage'
            : permission == Permission.microphone
                ? 'Microphone'
                : 'Storage';
    
    if (!mounted) return;
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.midNavy,
        title: Text(
          'Permission Required',
          style: TextStyle(color: AppColors.gold),
        ),
        content: Text(
          '$permissionName permission is required to select media. Please enable it in app settings.',
          style: const TextStyle(color: Colors.white),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel', style: TextStyle(color: Colors.white70)),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              openAppSettings();
            },
            child: Text('Open Settings', style: TextStyle(color: AppColors.gold)),
          ),
        ],
      ),
    );
  }

  Future<bool> _requestMediaPermission() async {
    if (Platform.isIOS) {
      return await _requestPermission(Permission.photos);
    } else {
      // For Android 13+, try photos first, fallback to storage for older versions
      try {
        final photosStatus = await Permission.photos.status;
        if (photosStatus.isDenied || photosStatus.isGranted || photosStatus.isLimited) {
          return await _requestPermission(Permission.photos);
        }
      } catch (e) {
        // Permission.photos might not be available on older Android versions
      }
      return await _requestPermission(Permission.storage);
    }
  }

  Future<void> _pickImage() async {
    // Check if user is logged in
    if (widget.user == null || widget.user!.isAnonymous) {
      _showLoginRequiredDialog();
      return;
    }

    // Request camera permission for taking photos
    final cameraGranted = await _requestPermission(Permission.camera);
    if (!cameraGranted) return;

    // Request photos permission for selecting from gallery
    final photosGranted = await _requestMediaPermission();
    if (!photosGranted) return;

    if (!mounted) return;

    final ImagePicker picker = ImagePicker();
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      backgroundColor: AppColors.midNavy,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Container(
        padding: const EdgeInsets.symmetric(vertical: 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: Icon(Icons.camera_alt, color: AppColors.gold),
              title: const Text('Take Photo', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context, ImageSource.camera),
            ),
            ListTile(
              leading: Icon(Icons.photo_library, color: AppColors.gold),
              title: const Text('Choose from Gallery', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context, ImageSource.gallery),
            ),
          ],
        ),
      ),
    );

    if (source == null) return;

    try {
      final XFile? image = await picker.pickImage(
        source: source,
        imageQuality: 85,
        maxWidth: 1920,
      );

      if (image != null && mounted) {
        setState(() {
          _selectedMedia.add(PostMedia(
            type: 'photo',
            path: image.path,
            name: image.name,
          ));
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error picking image: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Future<void> _pickVideo() async {
    // Check if user is logged in
    if (widget.user == null || widget.user!.isAnonymous) {
      _showLoginRequiredDialog();
      return;
    }

    // Request camera permission for recording videos
    final cameraGranted = await _requestPermission(Permission.camera);
    if (!cameraGranted) return;

    // Request microphone permission for video recording
    final micGranted = await _requestPermission(Permission.microphone);
    if (!micGranted) return;

    // Request photos permission for selecting from gallery
    final photosGranted = await _requestMediaPermission();
    if (!photosGranted) return;

    if (!mounted) return;

    final ImagePicker picker = ImagePicker();
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      backgroundColor: AppColors.midNavy,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Container(
        padding: const EdgeInsets.symmetric(vertical: 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: Icon(Icons.videocam, color: AppColors.gold),
              title: const Text('Record Video', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context, ImageSource.camera),
            ),
            ListTile(
              leading: Icon(Icons.video_library, color: AppColors.gold),
              title: const Text('Choose from Gallery', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context, ImageSource.gallery),
            ),
          ],
        ),
      ),
    );

    if (source == null) return;

    try {
      final XFile? video = await picker.pickVideo(
        source: source,
        maxDuration: const Duration(minutes: 5),
      );

      if (video != null && mounted) {
        setState(() {
          _selectedMedia.add(PostMedia(
            type: 'video',
            path: video.path,
            name: video.name,
          ));
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error picking video: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Future<void> _pickDocument() async {
    // Check if user is logged in
    if (widget.user == null || widget.user!.isAnonymous) {
      _showLoginRequiredDialog();
      return;
    }

    // Request storage permission (file_picker handles permissions on Android 13+)
    // For older Android versions, we still need storage permission
    if (Platform.isAndroid) {
      final storageGranted = await _requestMediaPermission();
      if (!storageGranted) {
        // Try to proceed anyway as file_picker might handle it
      }
    }

    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        type: FileType.any,
        allowMultiple: false,
        withData: false,
        withReadStream: false,
      );

      if (result != null && result.files.isNotEmpty && mounted) {
        final file = result.files.first;
        if (file.path != null) {
          setState(() {
            _selectedMedia.add(PostMedia(
              type: 'document',
              path: file.path!,
              name: file.name,
              size: file.size,
            ));
          });
        } else if (file.bytes != null) {
          // Handle case where path is null but bytes are available
          // For now, we'll show an error as we need a path for display
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Please select a file from device storage'),
                backgroundColor: Colors.orange,
              ),
            );
          }
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error picking document: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  void _removeMedia(int index) {
    setState(() {
      _selectedMedia.removeAt(index);
    });
  }

  void _showLoginRequiredDialog() {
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
          'Please login to create posts. Guest users can only view content.',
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
              if (widget.onLoginRequired != null) {
                widget.onLoginRequired!();
              }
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

  Future<void> _handlePost() async {
    // Check if user is logged in
    if (widget.user == null || widget.user!.isAnonymous) {
      _showLoginRequiredDialog();
      return;
    }

    final content = _textController.text.trim();
    if (content.isEmpty && _selectedMedia.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please add some content or media to post'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    setState(() {
      _isPosting = true;
    });

    try {
      // Call the onSubmit callback with content and media
      widget.onSubmit(content, List.from(_selectedMedia));

      // Clear the form
      _textController.clear();
      setState(() {
        _selectedMedia.clear();
        _isPosting = false;
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('Post created successfully!'),
            backgroundColor: AppColors.cyan,
          ),
        );
      }
    } catch (e) {
      setState(() {
        _isPosting = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error creating post: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  String _formatFileSize(int? bytes) {
    if (bytes == null) return '';
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  @override
  Widget build(BuildContext context) {
    final isGuest = widget.user == null || widget.user!.isAnonymous;

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: AppColors.gold,
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(
                    (widget.user?.name.isNotEmpty == true) 
                        ? widget.user!.name[0].toUpperCase() 
                        : 'G',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: AppColors.deepNavy,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextField(
                  controller: _textController,
                  enabled: !isGuest,
                  maxLines: null,
                  minLines: 1,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 14,
                  ),
                  decoration: InputDecoration(
                    hintText: isGuest
                        ? 'Login to share your discovery...'
                        : 'Share your discovery...',
                    hintStyle: TextStyle(
                      color: Colors.white.withOpacity(isGuest ? 0.3 : 0.5),
                      fontSize: 14,
                    ),
                    border: InputBorder.none,
                  ),
                ),
              ),
            ],
          ),
          if (_selectedMedia.isNotEmpty) ...[
            const SizedBox(height: 12),
            SizedBox(
              height: 100,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _selectedMedia.length,
                itemBuilder: (context, index) {
                  final media = _selectedMedia[index];
                  return Container(
                    width: 100,
                    height: 100,
                    margin: const EdgeInsets.only(right: 8),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.glassBorder),
                    ),
                    child: Stack(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: media.type == 'photo'
                              ? Image.file(
                                  File(media.path),
                                  fit: BoxFit.cover,
                                  width: 100,
                                  height: 100,
                                )
                              : media.type == 'video'
                                  ? Container(
                                      color: AppColors.midNavy,
                                      child: Column(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          Icon(
                                            Icons.play_circle_outline,
                                            color: AppColors.gold,
                                            size: 32,
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            'Video',
                                            style: TextStyle(
                                              color: AppColors.gold,
                                              fontSize: 10,
                                            ),
                                          ),
                                        ],
                                      ),
                                    )
                                  : Container(
                                      color: AppColors.midNavy,
                                      padding: const EdgeInsets.all(8),
                                      child: Column(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          Icon(
                                            Icons.insert_drive_file,
                                            color: AppColors.gold,
                                            size: 28,
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            media.name ?? 'Document',
                                            style: TextStyle(
                                              color: AppColors.gold,
                                              fontSize: 9,
                                              fontWeight: FontWeight.w500,
                                            ),
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            textAlign: TextAlign.center,
                                          ),
                                          if (media.size != null)
                                            Padding(
                                              padding: const EdgeInsets.only(top: 2),
                                              child: Text(
                                                _formatFileSize(media.size),
                                                style: TextStyle(
                                                  color: Colors.white70,
                                                  fontSize: 7,
                                                ),
                                              ),
                                            ),
                                        ],
                                      ),
                                    ),
                        ),
                        Positioned(
                          top: 4,
                          right: 4,
                          child: GestureDetector(
                            onTap: () => _removeMedia(index),
                            child: Container(
                              padding: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                color: Colors.black54,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.close,
                                size: 16,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
          const SizedBox(height: 12),
          Container(
            height: 1,
            color: Colors.white.withOpacity(0.05),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              if (!isGuest)
                Expanded(
                  child: _buildAddMediaButton(),
                ),
              if (!isGuest) const SizedBox(width: 8),
              if (isGuest)
                Expanded(
                  child: TextButton(
                    onPressed: () {
                      _showLoginRequiredDialog();
                    },
                    style: TextButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
                      minimumSize: const Size(0, 36),
                    ),
                    child: Text(
                      'Login to Post',
                      style: TextStyle(
                        color: AppColors.gold,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                )
              else
                Expanded(
                  flex: 2,
                  child: ElevatedButton(
                    onPressed: _isPosting ? null : _handlePost,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.cyan,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(20),
                      ),
                      minimumSize: const Size(0, 36),
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    ),
                    child: _isPosting
                        ? SizedBox(
                            width: 14,
                            height: 14,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : Row(
                            mainAxisSize: MainAxisSize.min,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.send, size: 14),
                              const SizedBox(width: 4),
                              const Text(
                                'Post',
                                style: TextStyle(fontSize: 12),
                              ),
                            ],
                          ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAddMediaButton() {
    return GestureDetector(
      onTap: () => _showMediaOptionsModal(),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [
              AppColors.gold.withOpacity(0.2),
              AppColors.cyan.withOpacity(0.15),
            ],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.glassBorder,
            width: 1.5,
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            Flexible(
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: AppColors.gold.withOpacity(0.2),
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  Icons.add_circle_outline,
                  size: 14,
                  color: AppColors.gold,
                ),
              ),
            ),
            const SizedBox(width: 4),
            Flexible(
              child: Text(
                'Add Media',
                style: const TextStyle(
                  fontSize: 11,
                  color: Colors.white,
                  fontWeight: FontWeight.w600,
                ),
                overflow: TextOverflow.ellipsis,
                maxLines: 1,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showMediaOptionsModal() {
    if (widget.user == null || widget.user!.isAnonymous) {
      _showLoginRequiredDialog();
      return;
    }

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (context) => _MediaOptionsModal(
        onPhoto: () {
          Navigator.pop(context);
          _pickImage();
        },
        onVideo: () {
          Navigator.pop(context);
          _pickVideo();
        },
        onDocument: () {
          Navigator.pop(context);
          _pickDocument();
        },
      ),
    );
  }
}

class _MediaOptionsModal extends StatelessWidget {
  final VoidCallback onPhoto;
  final VoidCallback onVideo;
  final VoidCallback onDocument;

  const _MediaOptionsModal({
    required this.onPhoto,
    required this.onVideo,
    required this.onDocument,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.midNavy,
        borderRadius: const BorderRadius.vertical(
          top: Radius.circular(28),
        ),
        border: Border.all(
          color: AppColors.glassBorder,
          width: 1.5,
        ),
      ),
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Handle bar
            Container(
              margin: const EdgeInsets.only(top: 12, bottom: 8),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.3),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            // Title
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
              child: Row(
                children: [
                  Icon(
                    Icons.add_photo_alternate_outlined,
                    color: AppColors.gold,
                    size: 24,
                  ),
                  const SizedBox(width: 12),
                  const Text(
                    'Add Media',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 0.5,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            // Options
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Row(
                children: [
                  Expanded(
                    child: _buildMediaOption(
                      icon: Icons.photo,
                      label: 'Photo',
                      description: 'Camera or Gallery',
                      gradient: LinearGradient(
                        colors: [
                          Colors.blue.withOpacity(0.3),
                          Colors.cyan.withOpacity(0.2),
                        ],
                      ),
                      iconColor: Colors.cyan,
                      onTap: onPhoto,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildMediaOption(
                      icon: Icons.videocam,
                      label: 'Video',
                      description: 'Record or Select',
                      gradient: LinearGradient(
                        colors: [
                          Colors.purple.withOpacity(0.3),
                          Colors.pink.withOpacity(0.2),
                        ],
                      ),
                      iconColor: Colors.pink,
                      onTap: onVideo,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildMediaOption(
                      icon: Icons.insert_drive_file,
                      label: 'Document',
                      description: 'PDF, Word, etc.',
                      gradient: LinearGradient(
                        colors: [
                          AppColors.gold.withOpacity(0.3),
                          AppColors.copper.withOpacity(0.2),
                        ],
                      ),
                      iconColor: AppColors.gold,
                      onTap: onDocument,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildMediaOption({
    required IconData icon,
    required String label,
    required String description,
    required Gradient gradient,
    required Color iconColor,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          gradient: gradient,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: AppColors.glassBorder.withOpacity(0.5),
            width: 1.5,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: iconColor.withOpacity(0.2),
                shape: BoxShape.circle,
                border: Border.all(
                  color: iconColor.withOpacity(0.4),
                  width: 1.5,
                ),
              ),
              child: Icon(
                icon,
                color: iconColor,
                size: 28,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              label,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 14,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              description,
              style: TextStyle(
                color: Colors.white.withOpacity(0.7),
                fontSize: 10,
              ),
              textAlign: TextAlign.center,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }
}

