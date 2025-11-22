import { OtpService } from './otp.service';
import { CustomError } from '../middlewares/errorHandler';

/**
 * Authentication Service
 * OTP-based authentication flow
 * This is the "brain" - reusable by both Web and Mobile controllers
 */

export class AuthService {
  private otpService: OtpService;

  constructor() {
    this.otpService = new OtpService();
  }

  /**
   * Request OTP - Step 1
   * Sends OTP to contact (phone or email)
   */
  async requestOtp(contactValue: string): Promise<{ message: string; sessionId: string }> {
    return this.otpService.requestOtp(contactValue);
  }

  /**
   * Verify OTP - Step 2
   * Validates OTP and returns user status
   */
  async verifyOtp(sessionId: string, otpCode: string): Promise<{
    isNewUser: boolean;
    authToken?: string;
    userId?: string;
  }> {
    return this.otpService.verifyOtp(sessionId, otpCode);
  }

  /**
   * Complete Profile - Step 3
   * Creates user account after OTP verification
   */
  async completeProfile(
    sessionId: string,
    name: string,
    username: string,
    profileImage?: string
  ): Promise<{
    authToken: string;
    userId: string;
    profileUrl?: string;
  }> {
    return this.otpService.completeProfile(sessionId, name, username, profileImage);
  }
}

