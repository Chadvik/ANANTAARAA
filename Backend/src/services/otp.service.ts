import { OtpSessionModel } from '../models/otp-session.model';
import { UserModel } from '../models/user.model';
import { CustomError } from '../middlewares/errorHandler';
import { TwilioService } from './twilio.service';
import { config } from '../config';

/**
 * OTP Service
 * Handles OTP generation, sending, and verification
 * Uses Twilio for SMS and can be extended for email
 */

export class OtpService {
  private twilioService: TwilioService;

  constructor() {
    this.twilioService = new TwilioService();
  }

  /**
   * Generate a 6-digit OTP code
   */
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Send OTP to contact (phone or email)
   * Uses Twilio for SMS, email can be added later
   */
  private async sendOtp(contactValue: string, otpCode: string): Promise<void> {
    // Ensure contactValue is a string
    if (!contactValue || typeof contactValue !== 'string') {
      throw new CustomError('Invalid contact value', 400);
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
    // Accept phone numbers with or without country code
    // Can be: +919201910701, 919201910701, 9201910701, etc.
    const cleanedPhone = contactValue.replace(/[\s-]/g, '');
    const isPhone = /^\+?[1-9]\d{9,14}$/.test(cleanedPhone) || 
                    /^[6-9]\d{9}$/.test(cleanedPhone); // Indian 10-digit format

    if (isPhone) {
      // Send via Twilio SMS
      if (this.twilioService.isConfigured()) {
        try {
          await this.twilioService.sendOtpSms(contactValue, otpCode);
          console.log(`✅ OTP sent via SMS to ${contactValue}`);
        } catch (error: any) {
          console.error(`❌ Failed to send OTP via Twilio:`, error.message);
          throw error; // Re-throw to let the caller handle it
        }
      } else {
        // Fallback to console log if Twilio not configured
        console.warn('⚠️  Twilio not configured. OTP not sent via SMS.');
        console.log(`[OTP Service] OTP for ${contactValue}: ${otpCode}`);
        if (config.nodeEnv === 'production') {
          throw new CustomError('SMS service is not configured', 500);
        }
      }
    } else if (isEmail) {
      // TODO: Integrate with email service (SendGrid, AWS SES, etc.)
      // For now, log it (in production, you should implement email sending)
      console.log(`[OTP Service] OTP for email ${contactValue}: ${otpCode}`);
      if (config.nodeEnv === 'production') {
        console.warn('⚠️  Email OTP sending not implemented. OTP logged to console.');
        // In production, you might want to throw an error or implement email service
      }
    } else {
      throw new CustomError('Invalid contact value', 400);
    }
  }

  /**
   * Request OTP - Step 1
   * Creates a session and sends OTP
   */
  async requestOtp(contactValue: string): Promise<{ message: string; sessionId: string }> {
    // Validate input is a string
    if (!contactValue || typeof contactValue !== 'string') {
      throw new CustomError('Contact value must be a valid string', 400);
    }

    // Trim and validate contact value (phone or email)
    const trimmedContact = contactValue.trim();
    if (!trimmedContact) {
      throw new CustomError('Contact value cannot be empty', 400);
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    // Accept phone numbers with or without country code
    // Can be: +919201910701, 919201910701, 9201910701, etc.
    const cleanedPhone = trimmedContact.replace(/[\s-]/g, '');
    const isPhone = /^\+?[1-9]\d{9,14}$/.test(cleanedPhone) || 
                    /^[6-9]\d{9}$/.test(cleanedPhone); // Indian 10-digit format

    if (!isEmail && !isPhone) {
      throw new CustomError('Invalid contact value. Must be a valid email or phone number.', 400);
    }

    // Generate OTP
    const otpCode = this.generateOtp();

    // Check if user exists
    const existingUser = await UserModel.findOne({
      $or: [
        { email: trimmedContact },
        { phone: trimmedContact }
      ]
    });

    // Generate unique session ID
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create session
    const session = await OtpSessionModel.create({
      sessionId,
      contactValue: trimmedContact,
      otpCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      userId: existingUser ? existingUser._id : undefined
    });

    // Send OTP
    await this.sendOtp(trimmedContact, otpCode);

    return {
      message: `OTP sent to ${trimmedContact}`,
      sessionId: session.sessionId
    };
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
    // Find session
    const session = await OtpSessionModel.findOne({ sessionId });
    if (!session) {
      throw new CustomError('Invalid or expired session', 400);
    }

    // Check if expired
    if (new Date() > session.expiresAt) {
      throw new CustomError('Session expired', 400);
    }

    // Check if already verified
    if (session.verified) {
      throw new CustomError('OTP already verified', 400);
    }

    // Verify OTP
    if (session.otpCode !== otpCode) {
      throw new CustomError('Invalid OTP code', 400);
    }

    // Mark as verified
    session.verified = true;
    await session.save();

    // Check if user exists (from session or by contact)
    let existingUser = null;
    if (session.userId) {
      existingUser = await UserModel.findById(session.userId);
    } else {
      existingUser = await UserModel.findOne({
        $or: [
          { email: session.contactValue },
          { phone: session.contactValue }
        ]
      });
    }

    if (existingUser) {
      // Generate token for existing user
      const { generateToken } = await import('../middlewares/auth');
      const authToken = generateToken({
        id: existingUser._id.toString(),
        email: existingUser.email || '',
        phone: existingUser.phone || ''
      });

      return {
        isNewUser: false,
        authToken,
        userId: existingUser._id.toString()
      };
    }

    return {
      isNewUser: true
    };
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
    // Find and verify session
    const session = await OtpSessionModel.findOne({ sessionId });
    if (!session) {
      throw new CustomError('Invalid or expired session', 400);
    }

    if (!session.verified) {
      throw new CustomError('OTP must be verified first', 400);
    }

    // Check if username is taken
    const existingUsername = await UserModel.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      throw new CustomError('Username already taken', 400);
    }

    // Determine contact type
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(session.contactValue);
    const userData: any = {
      name,
      username: username.toLowerCase(),
      [isEmail ? 'email' : 'phone']: session.contactValue
    };

    // Handle profile image (in production, upload to S3/Cloudinary)
    let profileUrl: string | undefined;
    if (profileImage) {
      // TODO: Upload image to storage service
      // For now, just store the base64 or return a placeholder
      profileUrl = profileImage.startsWith('http') 
        ? profileImage 
        : `/uploads/profiles/${Date.now()}_${username}.jpg`;
    }

    if (profileUrl) {
      userData.profileImage = profileUrl;
    }

    // Create user
    const user = await UserModel.create(userData);

    // Generate token
    const { generateToken } = await import('../middlewares/auth');
    const authToken = generateToken({
      id: user._id.toString(),
      email: user.email || '',
      phone: user.phone || ''
    });

    // Clean up session
    await OtpSessionModel.deleteOne({ sessionId });

    return {
      authToken,
      userId: user._id.toString(),
      profileUrl
    };
  }
}

