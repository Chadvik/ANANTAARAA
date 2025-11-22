import twilio from 'twilio';
import { config } from '../config';
import { CustomError } from '../middlewares/errorHandler';

/**
 * Twilio Service
 * Handles SMS sending via Twilio for OTP authentication
 */

export class TwilioService {
  private client: twilio.Twilio | null = null;

  constructor() {
    // Initialize Twilio client if credentials are provided
    if (config.twilio.accountSid && config.twilio.authToken) {
      this.client = twilio(config.twilio.accountSid, config.twilio.authToken);
    }
  }

  /**
   * Send OTP via SMS using Twilio
   * @param phoneNumber - Phone number in E.164 format (e.g., +1234567890)
   * @param otpCode - 6-digit OTP code
   * @returns Promise<void>
   */
  async sendOtpSms(phoneNumber: string, otpCode: string): Promise<void> {
    if (!this.client) {
      throw new CustomError('Twilio is not configured. Please set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env', 500);
    }

    // Validate phone number format (should be E.164 format)
    const normalizedPhone = this.normalizePhoneNumber(phoneNumber);
    if (!normalizedPhone) {
      throw new CustomError('Invalid phone number format. Please use E.164 format (e.g., +1234567890)', 400);
    }

    // OTP message template
    const message = `Your Anantara verification code is: ${otpCode}. This code will expire in 10 minutes.`;

    try {
      // Determine what to use as "from" - Messaging Service SID or From Number
      const messageOptions: any = {
        to: normalizedPhone,
        body: message
      };

      if (config.twilio.messagingServiceSid) {
        // Use Messaging Service (recommended for production)
        messageOptions.messagingServiceSid = config.twilio.messagingServiceSid;
      } else if (config.twilio.fromNumber) {
        // Use From Number
        messageOptions.from = config.twilio.fromNumber;
      } else {
        throw new CustomError('Either TWILIO_MESSAGING_SERVICE_SID or TWILIO_FROM_NUMBER must be set', 500);
      }

      const result = await this.client.messages.create(messageOptions);

      console.log(`✅ OTP SMS sent successfully to ${normalizedPhone}. SID: ${result.sid}`);

      // Log in development mode
      if (config.nodeEnv === 'development') {
        console.log(`[Twilio] OTP ${otpCode} sent to ${normalizedPhone}`);
      }

    } catch (error: any) {
      console.error('❌ Twilio SMS sending failed:', error);
      
      // Handle specific Twilio errors
      if (error.code === 21211) {
        throw new CustomError('Invalid phone number format', 400);
      } else if (error.code === 21608) {
        throw new CustomError('Phone number is not verified. Please verify it in Twilio console.', 400);
      } else if (error.code === 21614) {
        throw new CustomError('Invalid "from" phone number', 400);
      } else {
        throw new CustomError(`Failed to send SMS: ${error.message}`, 500);
      }
    }
  }

  /**
   * Normalize phone number to E.164 format
   * @param phoneNumber - Phone number in various formats
   * @returns Normalized phone number or null if invalid
   */
  private normalizePhoneNumber(phoneNumber: string): string | null {
    // Remove all whitespace, dashes, parentheses, and special Unicode characters
    // This handles cases like "‪+19063656136" (with invisible characters)
    let cleaned = phoneNumber
      .replace(/[\s\-()]/g, '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width spaces and BOM
      .trim();

    // Remove all non-digit characters except +
    cleaned = cleaned.replace(/[^\d+]/g, '');

    // If it doesn't start with +, try to add country code
    if (!cleaned.startsWith('+')) {
      // If it starts with 0, remove it (common in some countries)
      if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
      }
      
      // Check if it already has a country code prefix (e.g., 919201910701)
      // Indian numbers: if it starts with 91 and has 12 digits total
      if (cleaned.startsWith('91') && cleaned.length === 12 && /^91[6-9]\d{9}$/.test(cleaned)) {
        cleaned = '+' + cleaned; // Add + prefix
      }
      // US/Canada: if it starts with 1 and has 11 digits total
      else if (cleaned.startsWith('1') && cleaned.length === 11 && /^1[2-9]\d{9}$/.test(cleaned)) {
        cleaned = '+' + cleaned; // Add + prefix
      }
      // Detect Indian numbers (10 digits starting with 6-9)
      else if (cleaned.length === 10 && /^[6-9]\d{9}$/.test(cleaned)) {
        cleaned = '+91' + cleaned; // India country code
      }
      // Detect US/Canada numbers (10 digits starting with 2-9)
      else if (cleaned.length === 10 && /^[2-9]\d{9}$/.test(cleaned)) {
        cleaned = '+1' + cleaned; // US/Canada country code
      }
      // For other lengths, require + prefix
      else {
        return null;
      }
    }

    // Validate E.164 format: + followed by 1-15 digits
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    if (!e164Regex.test(cleaned)) {
      return null;
    }

    return cleaned;
  }

  /**
   * Verify if Twilio is properly configured
   */
  isConfigured(): boolean {
    return !!(config.twilio.accountSid && config.twilio.authToken && 
             (config.twilio.messagingServiceSid || config.twilio.fromNumber));
  }
}

