import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { UserModel } from '../models/user.model';
import { asyncHandler, CustomError } from '../middlewares/errorHandler';
import jwt from 'jsonwebtoken';
import { config } from '../config';

/**
 * Authentication Controller
 * Handles OTP login + Profile creation + Admin/Staff login
 */

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * STEP 1: Request OTP
   * POST /api/v1/auth/request-otp
   */
  requestOtp = asyncHandler(async (req: Request, res: Response) => {
    let { contact_value, country_code } = req.body;

    if (!contact_value) {
      throw new CustomError('Contact value is required', 400);
    }

    // Convert number → string
    if (typeof contact_value === 'number') {
      contact_value = String(contact_value);
    }

    if (typeof contact_value !== 'string') {
      throw new CustomError('Contact value must be a string or number', 400);
    }

    // Apply country code if provided
    if (country_code) {
      const cleanCode = String(country_code).replace(/^\+/, '');

      if (!contact_value.startsWith('+') && !contact_value.startsWith(cleanCode)) {
        contact_value = `+${cleanCode}${contact_value}`;
      } else if (contact_value.startsWith(cleanCode) && !contact_value.startsWith('+')) {
        contact_value = `+${contact_value}`;
      }
    }

    const result = await this.authService.requestOtp(contact_value);

    res.status(200).json({
      success: true,
      message: result.message,
      data: { session_id: result.sessionId }
    });
  });

  /**
   * STEP 2: Verify OTP
   * POST /api/v1/auth/verify-otp
   */
  verifyOtp = asyncHandler(async (req: Request, res: Response) => {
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
   * STEP 3: Complete Profile (Only for new users)
   * POST /api/v1/auth/complete-profile
   */
  completeProfile = asyncHandler(async (req: Request, res: Response) => {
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

  /**
   * Admin/Staff Login - UPDATED
   * POST /api/v1/auth/admin-login
   */
  adminLogin = asyncHandler(async (req: Request, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
      throw new CustomError('Username and password are required', 400);
    }

    // UPDATE 1: Select '+phone' to fetch the hidden field
    const user = await UserModel.findOne({ username })
      .select('+password +role +name +username +phone');

    if (!user || (user.role !== 'Admin' && user.role !== 'Staff')) {
      throw new CustomError('Invalid credentials or unauthorized access', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new CustomError('Invalid credentials', 401);
    }

    // UPDATE 2: Decrypt the user data
    // This helper method (defined in user.model.ts) handles decryption
    const decryptedUser = user.getDecryptedData();

    const token = jwt.sign({ id: user._id, role: user.role }, config.jwt.secret, {
      expiresIn: '24h',
    });

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        user: {
          id: decryptedUser.id,
          name: decryptedUser.name,
          username: decryptedUser.username,
          role: decryptedUser.role,
          phone: decryptedUser.phone // UPDATE 3: Send the phone number
        },
        token
      }
    });
  });
}
