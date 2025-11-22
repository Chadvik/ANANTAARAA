import { Request, Response, NextFunction } from 'express';
import { ProfileService } from '../services/profile.service';
import { asyncHandler } from '../middlewares/errorHandler';

/**
 * Profile Controller
 * Handles profile management endpoints
 */

export class ProfileController {
  private profileService: ProfileService;

  constructor() {
    this.profileService = new ProfileService();
  }

  /**
   * Upload profile photo
   * POST /api/v1/profile/upload-photo
   */
  uploadPhoto = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const imageFile = req.file || req.body.image_file;

    const result = await this.profileService.uploadPhoto(userId, imageFile);

    res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully',
      data: {
        profile_url: result.profileUrl
      }
    });
  });
}

