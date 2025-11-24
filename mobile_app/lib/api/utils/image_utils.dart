import 'dart:io';
import 'dart:convert';

class ImageUtils {
  /// Convert image file to base64 string for API upload
  /// Returns data URI format: "data:image/jpeg;base64,..."
  static Future<String?> imageToBase64(String imagePath) async {
    try {
      final file = File(imagePath);
      if (!await file.exists()) {
        return null;
      }

      final bytes = await file.readAsBytes();
      final base64String = base64Encode(bytes);

      // Determine MIME type from file extension
      final extension = imagePath.split('.').last.toLowerCase();
      String mimeType = 'image/jpeg'; // Default

      switch (extension) {
        case 'png':
          mimeType = 'image/png';
          break;
        case 'jpg':
        case 'jpeg':
          mimeType = 'image/jpeg';
          break;
        case 'gif':
          mimeType = 'image/gif';
          break;
        case 'webp':
          mimeType = 'image/webp';
          break;
      }

      return 'data:$mimeType;base64,$base64String';
    } catch (e) {
      return null;
    }
  }

  /// Validate image file size (max 5MB)
  static Future<bool> validateImageSize(String imagePath, {int maxSizeMB = 5}) async {
    try {
      final file = File(imagePath);
      if (!await file.exists()) {
        return false;
      }

      final sizeInBytes = await file.length();
      final sizeInMB = sizeInBytes / (1024 * 1024);

      return sizeInMB <= maxSizeMB;
    } catch (e) {
      return false;
    }
  }
}

