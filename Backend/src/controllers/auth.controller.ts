import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler, CustomError } from '../middlewares/errorHandler';

/**
 * Authentication Controller
 * Handles HTTP requests/responses for OTP-based authentication endpoints
 * This layer only deals with HTTP, business logic is in AuthService
 */

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Request OTP - Step 1
   * POST /api/v1/auth/request-otp
   */
  requestOtp = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    let { contact_value, country_code } = req.body;

    // Validate contact_value is provided
    if (!contact_value) {
      throw new CustomError('Contact value is required', 400);
    }

    // Convert to string if it's a number (phone numbers can be sent as numbers)
    if (typeof contact_value === 'number') {
      contact_value = String(contact_value);
    }

    // Ensure it's a string after conversion
    if (typeof contact_value !== 'string') {
      throw new CustomError('Contact value must be a string or number', 400);
    }

    // Handle country code if provided
    if (country_code) {
      // Remove + if user included it
      const cleanCountryCode = String(country_code).replace(/^\+/, '');
      
      // If contact_value doesn't already start with + or country code, prepend it
      if (!contact_value.startsWith('+') && !contact_value.startsWith(cleanCountryCode)) {
        contact_value = `+${cleanCountryCode}${contact_value}`;
      } else if (contact_value.startsWith(cleanCountryCode) && !contact_value.startsWith('+')) {
        contact_value = `+${contact_value}`;
      }
    }

    const result = await this.authService.requestOtp(contact_value);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        session_id: result.sessionId
      }
    });
  });

  /**
   * Verify OTP - Step 2
   * POST /api/v1/auth/verify-otp
   */
  verifyOtp = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { session_id, otp_code } = req.body;

    const result = await this.authService.verifyOtp(session_id, otp_code);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      data: {
        is_new_user: result.isNewUser,
        ...(result.authToken && { auth_token: result.authToken }),
        ...(result.userId && { user_id: result.userId })
      }
    });
  });

  /**
   * Complete Profile - Step 3
   * POST /api/v1/auth/complete-profile
   */
  completeProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { session_id, name, username, profile_image } = req.body;

    const result = await this.authService.completeProfile(
      session_id,
      name,
      username,
      profile_image
    );

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      data: {
        auth_token: result.authToken,
        user_id: result.userId,
        ...(result.profileUrl && { profile_url: result.profileUrl })
      }
    });
  });
}

